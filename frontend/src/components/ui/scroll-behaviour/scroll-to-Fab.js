"use client";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

export default function ScrollToNextFab({
  sectionIds,
  selector = "[data-section]",
  position = "center",
  hideOnLast = true,
  loop = false, // back to top after last
  defaultLock = 120, // default lock height (px)
  containerSelector, // pass container selector
  label = "Scroll to next section",
  debug = false,
}) {
  const [hasNext, setHasNext] = useState(true);

  const parsePx = (px) => {
    const n = parseFloat(
      String(px || "")
        .replace("px", "")
        .trim()
    );
    return Number.isFinite(n) ? n : null;
  };

  const readCSSLock = () => {
    try {
      const v = getComputedStyle(document.documentElement).getPropertyValue(
        "--lock"
      );
      const n = parsePx(v);
      return Number.isFinite(n) ? n : defaultLock;
    } catch {
      return defaultLock;
    }
  };

  const getLock = (el) => {
    const fromAttr = Number(el?.dataset?.lock ?? "");
    return Number.isFinite(fromAttr) ? fromAttr : readCSSLock();
  };

  const getScroller = () => {
    if (containerSelector) {
      const c = document.querySelector(containerSelector);
      if (c) return c;
    }
    return (
      document.scrollingElement || document.documentElement || document.body
    );
  };

  const getAbsoluteTop = (el, scroller) => {
    const rect = el.getBoundingClientRect();
    // scroll container
    if (
      scroller &&
      typeof scroller.scrollTop === "number" &&
      scroller !== document.scrollingElement &&
      scroller !== document.documentElement &&
      scroller !== document.body
    ) {
      const sRect = scroller.getBoundingClientRect();
      return rect.top - sRect.top + scroller.scrollTop;
    }
    // scroll window
    return rect.top + (window.scrollY || 0);
  };

  // get all sections and sort by position
  const getSectionsSorted = () => {
    let nodes = [];
    if (Array.isArray(sectionIds) && sectionIds.length) {
      nodes = sectionIds
        .map((id) => document.getElementById(id))
        .filter(Boolean);
    } else {
      nodes = Array.from(document.querySelectorAll(selector));
    }
    const scroller = getScroller();
    const list = nodes.map((el) => {
      const lock = getLock(el);
      const pos = getAbsoluteTop(el, scroller) - lock;
      return { el, lock, pos };
    });
    list.sort((a, b) => a.pos - b.pos);
    return list;
  };

  const findCurrentIndex = (sections, y, eps = 6) => {
    let idx = -1;
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].pos <= y + eps) idx = i;
      else break;
    }
    return idx;
  };

  const findNextElement = () => {
    const scroller = getScroller();
    const y = scroller.scrollTop ?? window.scrollY ?? 0;
    const sections = getSectionsSorted();
    if (sections.length === 0) return null;

    const cur = findCurrentIndex(sections, y, 6);
    const next = sections[cur + 1];
    if (next) return next.el;
    return loop ? sections[0].el : null;
  };

  const recomputeHasNext = () => setHasNext(!!findNextElement());

  const handleClick = () => {
    const target = findNextElement();
    if (debug) console.log("[FAB] next:", target?.id);
    if (!target) return;

    const scroller = getScroller();
    const lock = getLock(target);
    const top = getAbsoluteTop(target, scroller) - lock;

    if (
      scroller === document.scrollingElement ||
      scroller === document.documentElement ||
      scroller === document.body
    ) {
      window.scrollTo({ top, behavior: "smooth" });
    } else {
      scroller.scrollTo({ top, behavior: "smooth" });
    }

    // scroll dont end immediately after click due to smooth behavior,

    requestAnimationFrame(recomputeHasNext);
    setTimeout(recomputeHasNext, 350);
  };

  useEffect(() => {
    const scroller = getScroller();
    const onScroll = () => recomputeHasNext();
    const onResize = () => recomputeHasNext();

    recomputeHasNext();

    // monitor scroll and resize
    window.addEventListener("scroll", onScroll, { passive: true });
    // if scroller is not window
    if (
      scroller &&
      scroller !== document.scrollingElement &&
      scroller !== document.documentElement &&
      scroller !== document.body
    ) {
      scroller.addEventListener("scroll", onScroll, { passive: true });
    }
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (
        scroller &&
        scroller !== document.scrollingElement &&
        scroller !== document.documentElement &&
        scroller !== document.body
      ) {
        scroller.removeEventListener("scroll", onScroll);
      }
      window.removeEventListener("resize", onResize);
    };
  }, [JSON.stringify(sectionIds), selector, containerSelector, loop]);

  const posClass =
    position === "center"
      ? "left-1/2 -translate-x-1/2 bottom-8"
      : "right-6 bottom-6";

  const hideClass =
    hideOnLast && !hasNext ? "opacity-0 pointer-events-none" : "opacity-100";

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={handleClick}
      className={`fixed ${posClass} z-50 transition-opacity duration-300 ${hideClass}
        group h-14 w-14 rounded-full bg-white shadow-lg
        ring-1 ring-black/5 hover:shadow-xl
        flex items-center justify-center
        focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500`}
    >
      <span
        className="absolute inset-0 rounded-full bg-orange-500/10 scale-100 opacity-0
                   group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
        aria-hidden
      />
      <ChevronDown className="h-6 w-6 text-orange-600 transition-transform duration-300 group-hover:translate-y-0.5" />
    </button>
  );
}
