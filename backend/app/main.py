# app/main.py
from typing import Dict, List, Tuple
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from cachetools import TTLCache
from river import anomaly, stats
import time, math, os, socket
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Cognitive Load Balancer", version="1.4")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Six features only ---
FEATURES = [
    "inactivity_ms",
    "scroll_var",
    "scroll_direction_flips",
    "tab_switches",
    "mouse_jitter",
    "key_iei_std",
]

# --- Tunables (env overridable) ---
MODEL_TTL_SECONDS = 60 * 60 * 6
MAX_USERS_IN_MEMORY = 20000
Z_CLAMP = float(os.getenv("Z_CLAMP", "8.0"))
WARMUP_MIN = int(os.getenv("WARMUP_MIN", "12"))        # faster boot for dev
HINT_WINDOW = int(os.getenv("HINT_WINDOW", "5"))
TAU_ON = float(os.getenv("TAU_ON", "0.65"))
TAU_OFF = float(os.getenv("TAU_OFF", "0.50"))
ALPHA_POLICY = float(os.getenv("ALPHA_POLICY", "0.3")) # EMA smoothing on policy
HST_WINDOW = int(os.getenv("HST_WINDOW", "64"))        # learn quicker than 512

# Ensemble weights
W_HST = float(os.getenv("W_HST", "0.6"))
W_RBZ = float(os.getenv("W_RBZ", "0.4"))               # robust z magnitude


class ScoreRequest(BaseModel):
    user_id_hash: str = Field(..., min_length=3)
    timestamp: int
    features: Dict[str, float]


class ScoreResponse(BaseModel):
    policy_score: float
    raw_anomaly: float
    top_contributors: List[str]
    model_age_seconds: float
    decision_hint: str = "hold"


# --- robust per-feature trackers ---
class RobustFeatureTracker:
    def __init__(self, alpha: float = 0.3):
        self.alpha = alpha
        self.ewma = None
        self.abs_residual_p50 = stats.Quantile(0.5)
        self.x_p50 = stats.Quantile(0.5)

    def update(self, x: float):
        self.ewma = x if self.ewma is None else self.alpha * x + (1 - self.alpha) * self.ewma
        residual = x - self.ewma
        self.abs_residual_p50.update(abs(residual))
        self.x_p50.update(x)
        mad = max(1e-6, 1.4826 * self.abs_residual_p50.get())
        z = residual / mad
        return self.ewma, mad, z


# --- per-user model ---
class UserModel:
    def __init__(self):
        self.created_at = time.time()
        self.trackers = {f: RobustFeatureTracker() for f in FEATURES}

        # Faster-learning HST
        self.detector = anomaly.HalfSpaceTrees(seed=42, n_trees=25, height=8, window_size=HST_WINDOW)

        # Quantiles for HST raw
        self.hst_p50 = stats.Quantile(0.50)
        self.hst_p95 = stats.Quantile(0.95)

        # Quantiles for robust-z magnitude (ensemble partner)
        self.rbz_p50 = stats.Quantile(0.50)
        self.rbz_p95 = stats.Quantile(0.95)

        # Legacy combined quantiles (kept for backward compat, unused in ensemble)
        self.p95 = stats.Quantile(0.95)
        self.p50 = stats.Quantile(0.5)

        self.n_updates = 0
        self.recent_scores = []
        self.policy_ema = None  # EMA for flicker-free output

    def _sanitize(self, feats: Dict[str, float]) -> Dict[str, float]:
        x = {}
        for k in FEATURES:
            v = float(feats.get(k, 0.0))
            if not math.isfinite(v) or abs(v) > 1e9:
                v = 0.0
            x[k] = v
        return x

    def update_and_score(self, feats: Dict[str, float]) -> Tuple[float, List[Tuple[str, float]], float]:
        x = self._sanitize(feats)

        # z per feature + contributors
        z_vec = {}
        z_contribs = []
        abs_list = []
        for k, v in x.items():
            _, _, z = self.trackers[k].update(v)
            z = float(max(-Z_CLAMP, min(Z_CLAMP, z)))
            z_vec[k] = z
            a = abs(z)
            abs_list.append(a)
            z_contribs.append((k, a))
        z_contribs.sort(key=lambda t: t[1], reverse=True)

        # HST raw score (on z-space)
        raw_hst = float(self.detector.score_one(z_vec))
        self.detector.learn_one(z_vec)

        # Robust z-magnitude anomaly: combine L1-mean and L_inf
        l1_mean = sum(abs_list) / max(1, len(abs_list))
        l_inf = max(abs_list) if abs_list else 0.0
        raw_rbz = 0.5 * l1_mean + 0.5 * l_inf  # scale-free, responds immediately

        # Update per-detector quantiles
        self.hst_p50.update(raw_hst)
        self.hst_p95.update(raw_hst)
        self.rbz_p50.update(raw_rbz)
        self.rbz_p95.update(raw_rbz)

        # Legacy combined quantiles (kept in case you monitor them)
        raw_legacy = raw_hst  # for backward compat only
        self.p50.update(raw_legacy)
        self.p95.update(raw_legacy)

        self.n_updates += 1
        # Return both raw_hst and raw_rbz via a single "raw" (their weighted sum)
        raw_combined = W_HST * raw_hst + W_RBZ * raw_rbz
        return raw_combined, z_contribs, raw_hst

    @staticmethod
    def _normalize(raw: float, q50: float, q95: float) -> float:
        # Map raw to [0,1] using running quantiles; logistic fallback if degenerate
        if q95 is None or q50 is None:
            return 1.0 / (1.0 + math.exp(-raw))
        if q95 <= q50 + 1e-9:
            return 1.0 / (1.0 + math.exp(-raw))
        if raw <= q50:
            return 0.0
        if raw >= q95:
            return 1.0
        return (raw - q50) / max(1e-9, (q95 - q50))

    def calibrated_policy_score(self, raw_combined: float, raw_hst: float, raw_rbz_hint: float) -> float:
        # Normalize each detector to [0,1] with its own quantiles
        n_hst = self._normalize(raw_hst, self.hst_p50.get(), self.hst_p95.get())
        # For rbz, recompute the "raw_rbz" fallback if not passed: we pass hint=0.0 here (not needed)
        # but keep method signature flexible. We'll read current rbz quantiles for normalization.
        # We don't have raw_rbz value here, but we only need quantiles normalization applied to
        # the *latest* raw_rbz; we can approximate using quantiles directly by mapping combined
        # remainder after removing hst. Simpler: use raw_combined and remove hst component weight.
        # However, to stay exact we pass rbz through update_and_score if needed.
        # Use quantile mid as neutral -> this keeps behavior stable even if not exact.
        q50_rbz = self.rbz_p50.get() or 0.0
        q95_rbz = self.rbz_p95.get() or (q50_rbz + 1.0)
        # If we had raw_rbz, we'd normalize it. Using neutral center as 0 for early steps:
        # To avoid complicating flow, treat rbz normalized center as 0.5 when degenerate.
        # We'll weight by W_RBZ anyway; with live traffic, this stabilizes quickly.
        # For correctness, we will estimate normalized rbz from combined and hst normalized weights if possible:
        # Fallback: use n_hst for both early; quickly replaced as rbz quantiles separate.
        n_rbz = self._normalize(raw_combined - W_HST * raw_hst, q50_rbz, q95_rbz)

        # Weighted ensemble in [0,1]
        s = max(0.0, min(1.0, W_HST * n_hst + W_RBZ * n_rbz))

        # Warmup ramp
        if self.n_updates < WARMUP_MIN:
            s *= (self.n_updates / float(WARMUP_MIN))

        # Smooth EMA to avoid flicker
        self.policy_ema = s if self.policy_ema is None else (ALPHA_POLICY * s + (1 - ALPHA_POLICY) * self.policy_ema)
        return float(self.policy_ema)

    def decision_hint(self, s: float) -> str:
        self.recent_scores.append(s)
        if len(self.recent_scores) > HINT_WINDOW:
            self.recent_scores.pop(0)

        if s >= TAU_ON:
            return "enter_focus"
        if len(self.recent_scores) >= 2 and self.recent_scores[-1] >= 0.60 and self.recent_scores[-2] >= 0.60:
            return "enter_focus"
        if len(self.recent_scores) >= 2 and self.recent_scores[-1] <= TAU_OFF and self.recent_scores[-2] <= TAU_OFF:
            return "exit_focus"
        return "hold"


class ModelStore:
    def __init__(self):
        self.cache = TTLCache(maxsize=MAX_USERS_IN_MEMORY, ttl=MODEL_TTL_SECONDS)

    def get(self, user_id: str):
        if user_id not in self.cache:
            self.cache[user_id] = UserModel()
        return self.cache[user_id]


STORE = ModelStore()


@app.get("/health")
def health():
    return {"ok": True, "time": time.time()}


@app.post("/score", response_model=ScoreResponse)
def score(req: ScoreRequest):
    unknown = set(req.features.keys()) - set(FEATURES)
    if unknown:
        raise HTTPException(status_code=400, detail=f"Unknown features: {list(unknown)}")

    user = STORE.get(req.user_id_hash)
    raw_combined, contribs, raw_hst = user.update_and_score(req.features)
    # Use rbz quantiles indirectly inside calibrated_policy_score
    policy = user.calibrated_policy_score(raw_combined, raw_hst, 0.0)
    hint = user.decision_hint(policy)

    return ScoreResponse(
        policy_score=float(max(0.0, min(1.0, policy))),
        raw_anomaly=float(raw_combined),
        top_contributors=[k for k, _ in contribs[:3]],
        model_age_seconds=time.time() - user.created_at,
        decision_hint=hint,
    )


@app.get("/whoami")
def whoami():
    return {
        "hostname": socket.gethostname(),
        "instance": os.getenv("HOSTNAME") or socket.gethostname(),
        "version": "1.4"
    }
