(function (global) {
  // ---- 可調參數 ----
  const IDLE_BUCKET_MS = 1000; // 判定閒置與累加的時間粒度
  const SCROLL_THROTTLE_MS = 80; // 捲動節流
  const SMALL_MOUSE_DELTA = 2; // 視為微抖的距離(px)
  const MOUSE_SAMPLE_MS = 100; // 滑鼠取樣頻率

  // ---- 工具函式 ----
  const now = () => performance.now();
  const variance = (xs) => {
    if (xs.length <= 1) return 0;
    const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
    const v =
      xs.reduce((a, b) => a + (b - mean) * (b - mean), 0) / (xs.length - 1);
    return v;
  };
  const stddev = (xs) => Math.sqrt(variance(xs));

  const Collector = {
    // 狀態
    _started: false,
    _lastActivityTs: 0,
    _inactivityAccMs: 0,
    _idleTimer: null,

    _scrollSpeeds: [],
    _scrollLastY: null,
    _scrollLastTs: 0,
    _scrollDir: 0,
    _scrollFlips: 0,
    _scrollScheduled: false,

    _tabSwitches: 0,
    _lastVisibility: document.visibilityState,

    _mouseLast: null,
    _mouseTemp: null,
    _mouseSampler: null,
    _mouseJitterAcc: 0,

    _keyTs: [],

    // 事件參考
    _onAnyActivity: null,
    _onScroll: null,
    _onVis: null,
    _onKey: null,

    start() {
      if (this._started) return;
      this._started = true;

      // 1) 活動刷新
      this._lastActivityTs = now();
      const markActive = () => {
        this._lastActivityTs = now();
      };
      this._onAnyActivity = markActive;
      window.addEventListener("mousemove", markActive, { passive: true });
      window.addEventListener("mousedown", markActive, { passive: true });
      window.addEventListener("wheel", markActive, { passive: true });
      window.addEventListener("scroll", markActive, { passive: true });
      window.addEventListener("touchstart", markActive, { passive: true });
      window.addEventListener("touchmove", markActive, { passive: true });
      window.addEventListener("keydown", markActive, { passive: true });

      // 2) inactivity_ms（每 1s 判定一次）
      this._idleTimer = setInterval(() => {
        const gap = now() - this._lastActivityTs;
        if (gap >= IDLE_BUCKET_MS) {
          this._inactivityAccMs += IDLE_BUCKET_MS;
          this._lastActivityTs += IDLE_BUCKET_MS;
        }
      }, IDLE_BUCKET_MS);

      // 3) scroll_var + scroll_direction_flips（節流）
      this._onScroll = () => {
        if (this._scrollScheduled) return;
        this._scrollScheduled = true;
        setTimeout(() => {
          const y = window.scrollY || document.documentElement.scrollTop || 0;
          const t = now();
          if (this._scrollLastY !== null) {
            const dy = y - this._scrollLastY;
            const dt = t - this._scrollLastTs || 1;
            const speed = dy / dt; // px/ms
            this._scrollSpeeds.push(speed);

            const dir = Math.sign(dy);
            if (dir !== 0) {
              if (this._scrollDir !== 0 && dir !== this._scrollDir)
                this._scrollFlips += 1;
              this._scrollDir = dir;
            }
          }
          this._scrollLastY = y;
          this._scrollLastTs = t;
          this._scrollScheduled = false;
        }, SCROLL_THROTTLE_MS);
      };
      window.addEventListener("scroll", this._onScroll, { passive: true });

      // 4) tab_switches（只算離開）
      this._onVis = () => {
        const cur = document.visibilityState; // 'visible' | 'hidden'
        if (this._lastVisibility === "visible" && cur === "hidden") {
          this._tabSwitches += 1; // 只在離開時+1
        }
        this._lastVisibility = cur;
      };
      document.addEventListener("visibilitychange", this._onVis, {
        passive: true,
      });

      // 5) mouse_jitter（每 100ms 取樣一次滑鼠位置）
      window.addEventListener(
        "mousemove",
        (e) => {
          this._mouseTemp = { x: e.clientX, y: e.clientY };
        },
        { passive: true }
      );
      this._mouseSampler = setInterval(() => {
        if (this._mouseTemp) {
          if (this._mouseLast) {
            const dx = this._mouseTemp.x - this._mouseLast.x;
            const dy = this._mouseTemp.y - this._mouseLast.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0 && dist <= SMALL_MOUSE_DELTA)
              this._mouseJitterAcc += dist;
          }
          this._mouseLast = { ...this._mouseTemp };
        }
      }, MOUSE_SAMPLE_MS);

      // 6) key_iei_std（按鍵間隔標準差）
      this._onKey = () => {
        this._keyTs.push(now());
        if (this._keyTs.length > 512)
          this._keyTs.splice(0, this._keyTs.length - 256);
      };
      window.addEventListener("keydown", this._onKey, { passive: true });
    },

    stop() {
      if (!this._started) return;
      this._started = false;

      clearInterval(this._idleTimer);
      clearInterval(this._mouseSampler);

      window.removeEventListener("mousemove", this._onAnyActivity);
      window.removeEventListener("mousedown", this._onAnyActivity);
      window.removeEventListener("wheel", this._onAnyActivity);
      window.removeEventListener("scroll", this._onAnyActivity);
      window.removeEventListener("touchstart", this._onAnyActivity);
      window.removeEventListener("touchmove", this._onAnyActivity);
      window.removeEventListener("keydown", this._onAnyActivity);

      window.removeEventListener("scroll", this._onScroll);
      document.removeEventListener("visibilitychange", this._onVis);
      window.removeEventListener("keydown", this._onKey);
    },

    getFeatures() {
      // inactivity_ms
      const inactivity_ms = this._inactivityAccMs;

      // scroll_var（速度變異度）
      const scroll_var = variance(this._scrollSpeeds);

      // scroll_direction_flips
      const scroll_direction_flips = this._scrollFlips;

      // tab_switches
      const tab_switches = this._tabSwitches;

      // mouse_jitter（微小位移累加）
      const mouse_jitter = this._mouseJitterAcc;

      // key_iei_std（按鍵間隔標準差）
      let key_iei_std = 0;
      if (this._keyTs.length >= 3) {
        const gaps = [];
        for (let i = 1; i < this._keyTs.length; i++) {
          gaps.push(this._keyTs[i] - this._keyTs[i - 1]);
        }
        key_iei_std = stddev(gaps);
      }

      return {
        inactivity_ms,
        scroll_var,
        scroll_direction_flips,
        tab_switches,
        mouse_jitter,
        key_iei_std,
      };
    },
  };

  global.EngagementLite = Collector;
})(window);
