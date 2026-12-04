"use client";

import * as React from "react";
import Link from "next/link";
import { BLENDY_SLIDES } from "./slides";
import "./blendy.css";

const COVERAGE_SAMPLES: readonly [number, number][] = [
  [0, 0],
  [0.031, 0.006],
  [0.134, 0.012],
  [0.206, 0.023],
  [0.278, 0.047],
  [0.34, 0.07],
  [0.412, 0.105],
  [0.485, 0.158],
  [0.546, 0.246],
  [0.583, 0.55],
  [0.62, 0.825],
  [0.69, 0.9],
  [0.79, 0.94],
  [0.85, 0.956],
  [0.93, 0.975],
  [1, 1],
];

const LAYER_FACTORS = [0.4, 0.3, 0.15, 0.55, 0.75] as const;
const WIPE_DURATION_MS = 970;
const AUTOPLAY_INTERVAL_MS = 2600;
const INTERACTION_PAUSE_MS = 6000;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function easeOutQuad(t: number): number {
  return 1 - (1 - t) * (1 - t);
}

function interpolateCoverage(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  for (let i = 0; i < COVERAGE_SAMPLES.length - 1; i++) {
    const [t0, c0] = COVERAGE_SAMPLES[i];
    const [t1, c1] = COVERAGE_SAMPLES[i + 1];
    if (t >= t0 && t <= t1) {
      const k = (t - t0) / Math.max(1e-6, t1 - t0);
      const smooth = 3 * k * k - 2 * k * k * k;
      return c0 + (c1 - c0) * smooth;
    }
  }
  return 1;
}

function measureInkWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  fontSize: number,
  fontFamily: string,
  trackingEm: number
): number {
  ctx.font = `900 ${fontSize}px ${fontFamily}`;
  if ("letterSpacing" in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      `${trackingEm}em`;
  }
  const metrics = ctx.measureText(text);
  const bboxWidth =
    (metrics.actualBoundingBoxLeft ?? 0) +
    (metrics.actualBoundingBoxRight ?? metrics.width);
  if ("letterSpacing" in ctx) {
    return Math.max(bboxWidth, metrics.width);
  }
  const trackingExtra = Math.max(0, text.length - 1) * trackingEm * fontSize;
  return bboxWidth + trackingExtra;
}

function computeFittedWord(
  ctx: CanvasRenderingContext2D,
  word: string,
  fontFamily: string,
  isMobile: boolean,
  visibleDesignWidth: number
): { fontSize: number; tracking: number; top: number } {
  const MAX_FONT = 445;
  const DEFAULT_TRACKING = 0.005;
  const TIGHT_TRACKING = -0.035;

  let fontSize = MAX_FONT;
  let tracking = DEFAULT_TRACKING;

  if (!isMobile) {
    const wDefault = measureInkWidth(ctx, word, MAX_FONT, fontFamily, DEFAULT_TRACKING);
    if (wDefault > 1330) {
      tracking = TIGHT_TRACKING;
      let lo = 48;
      let hi = MAX_FONT;
      for (let i = 0; i < 18; i++) {
        const mid = (lo + hi) / 2;
        const w = measureInkWidth(ctx, word, mid, fontFamily, tracking);
        if (w <= 1400) lo = mid;
        else hi = mid;
      }
      fontSize = Math.floor(lo);
    }
  } else {
    const targetMax = visibleDesignWidth * 0.92;
    const wDefault = measureInkWidth(ctx, word, MAX_FONT, fontFamily, DEFAULT_TRACKING);
    if (wDefault > targetMax) {
      tracking = TIGHT_TRACKING;
      let lo = 36;
      let hi = MAX_FONT;
      for (let i = 0; i < 18; i++) {
        const mid = (lo + hi) / 2;
        const w = measureInkWidth(ctx, word, mid, fontFamily, tracking);
        if (w <= targetMax) lo = mid;
        else hi = mid;
      }
      fontSize = Math.floor(lo);
    }
  }

  const baseline = 403.5 + (0.698 * fontSize) / 2;
  const top = baseline - 0.85 * fontSize;

  return { fontSize, tracking, top };
}

export function BlendySlider() {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const slideRefs = React.useRef<(HTMLElement | null)[]>([]);
  const layerRefs = React.useRef<(HTMLDivElement | null)[][]>(
    BLENDY_SLIDES.map(() => [null, null, null, null, null])
  );
  const wordRefs = React.useRef<(HTMLHeadingElement | null)[]>([]);
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const tabsContainerRef = React.useRef<HTMLDivElement>(null);
  const underlineRef = React.useRef<HTMLSpanElement>(null);
  const uiRef = React.useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isMobile, setIsMobile] = React.useState(false);

  const activeIndexRef = React.useRef(0);
  const isTransitioningRef = React.useRef(false);
  const lastInteractionRef = React.useRef(0);
  const frameWidthPxRef = React.useRef(1440);
  const reducedMotionRef = React.useRef(false);
  const rafRef = React.useRef<number | null>(null);
  const dragStartRef = React.useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const updateUnderline = React.useCallback((index: number) => {
    const tab = tabRefs.current[index];
    const container = tabsContainerRef.current;
    const line = underlineRef.current;
    if (!tab || !container || !line) return;
    const tabRect = tab.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const left = tabRect.left - containerRect.left;
    line.style.width = `${tabRect.width}px`;
    line.style.transform = `translate3d(${left}px, 0, 0)`;
  }, []);

  const applyScaleAndMeasure = React.useCallback(() => {
    const root = rootRef.current;
    if (!root) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const shortLandscape = vw > vh && vh <= 500;
    const mobile = (vw <= 820 || vh > vw) && !shortLandscape;

    const u = mobile
      ? Math.max(0.2, Math.min(vw / 640, (vh - 200) / 620))
      : Math.max(0.2, Math.min(vw / 1440, vh / 900));

    frameWidthPxRef.current = 1440 * u;
    root.style.setProperty("--u", `${u}px`);
    root.style.setProperty("--frame-offset-y", mobile ? "8px" : "0px");
    setIsMobile(mobile);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const visibleDesignWidth = vw / u;

    if (ctx) {
      BLENDY_SLIDES.forEach((slide, i) => {
        const el = wordRefs.current[i];
        if (!el) return;
        const family = getComputedStyle(el).fontFamily || "sans-serif";
        const { fontSize, tracking, top } = computeFittedWord(
          ctx,
          slide.word,
          family,
          mobile,
          visibleDesignWidth
        );
        el.style.fontSize = `calc(${fontSize} * var(--u))`;
        el.style.letterSpacing = `${tracking}em`;
        el.style.top = `calc(${top} * var(--u))`;
      });
    }

    requestAnimationFrame(() => updateUnderline(activeIndexRef.current));
  }, [updateUnderline]);

  const goToSlide = React.useCallback(
    (targetIdx: number, explicitDirection?: 1 | -1) => {
      if (isTransitioningRef.current) return;
      const currentIdx = activeIndexRef.current;
      if (targetIdx === currentIdx) return;

      const direction: 1 | -1 =
        explicitDirection ?? (targetIdx > currentIdx ? 1 : -1);

      const outgoing = slideRefs.current[currentIdx];
      const incoming = slideRefs.current[targetIdx];
      if (!outgoing || !incoming) return;

      const outLayers = layerRefs.current[currentIdx];
      const inLayers = layerRefs.current[targetIdx];

      if (reducedMotionRef.current) {
        outgoing.dataset.state = "hidden";
        outgoing.style.clipPath = "";
        incoming.dataset.state = "active";
        incoming.style.clipPath = "";
        outLayers.forEach((l) => {
          if (l) l.style.transform = "";
        });
        inLayers.forEach((l) => {
          if (l) l.style.transform = "";
        });
        activeIndexRef.current = targetIdx;
        setActiveIndex(targetIdx);
        requestAnimationFrame(() => updateUnderline(targetIdx));
        return;
      }

      isTransitioningRef.current = true;
      outgoing.dataset.state = "outgoing";
      incoming.dataset.state = "incoming";
      incoming.style.clipPath = "";

      const frameW = frameWidthPxRef.current;
      const startTime = performance.now();

      const step = (now: number) => {
        const t = clamp((now - startTime) / WIPE_DURATION_MS, 0, 1);
        const c = interpolateCoverage(t);

        outgoing.style.clipPath =
          direction === 1
            ? `inset(0 ${(c * 100).toFixed(3)}% 0 0)`
            : `inset(0 0 0 ${(c * 100).toFixed(3)}%)`;

        const outShift = -direction * c * 0.14 * frameW;
        outLayers.forEach((layer) => {
          if (layer) {
            layer.style.transform = `translate3d(${outShift.toFixed(2)}px, 0, 0)`;
          }
        });

        const k = easeOutQuad(clamp((t - 0.5) / 0.42, 0, 1));
        inLayers.forEach((layer, idx) => {
          if (!layer) return;
          const factor = LAYER_FACTORS[idx];
          const inShift = direction * (1 - k) * factor * frameW;
          layer.style.transform = `translate3d(${inShift.toFixed(2)}px, 0, 0)`;
        });

        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
          return;
        }

        outgoing.style.clipPath = "";
        outgoing.dataset.state = "hidden";
        incoming.style.clipPath = "";
        incoming.dataset.state = "active";

        outLayers.forEach((layer) => {
          if (layer) layer.style.transform = "";
        });
        inLayers.forEach((layer) => {
          if (layer) layer.style.transform = "";
        });

        isTransitioningRef.current = false;
        rafRef.current = null;
        activeIndexRef.current = targetIdx;
        setActiveIndex(targetIdx);
        requestAnimationFrame(() => updateUnderline(targetIdx));
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [updateUnderline]
  );

  const navigateStep = React.useCallback(
    (dir: 1 | -1) => {
      lastInteractionRef.current = Date.now();
      const next =
        (activeIndexRef.current + dir + BLENDY_SLIDES.length) %
        BLENDY_SLIDES.length;
      goToSlide(next, dir);
    },
    [goToSlide]
  );

  const navigateToTab = React.useCallback(
    (idx: number) => {
      lastInteractionRef.current = Date.now();
      if (idx === activeIndexRef.current) return;
      const dir: 1 | -1 = idx > activeIndexRef.current ? 1 : -1;
      goToSlide(idx, dir);
    },
    [goToSlide]
  );

  // Initial mount, font-ready word fitting, opening sequence, resize, keyboard, and autoplay
  React.useEffect(() => {
    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let cancelled = false;
    applyScaleAndMeasure();

    const failsafeTimer = window.setTimeout(() => {
      if (!cancelled && uiRef.current) {
        uiRef.current.setAttribute("data-revealed", "true");
      }
    }, 3000);

    const runOpening = async () => {
      try {
        await document.fonts.ready;
      } catch {
        // Ignore font readiness rejections
      }
      if (cancelled) return;

      applyScaleAndMeasure();

      if (reducedMotionRef.current) {
        if (uiRef.current) uiRef.current.setAttribute("data-revealed", "true");
        return;
      }

      const frameW = frameWidthPxRef.current;
      const slide0Layers = layerRefs.current[0];

      slide0Layers.forEach((layer, idx) => {
        if (!layer) return;
        const startX = LAYER_FACTORS[idx] * frameW;
        layer.animate(
          [
            { transform: `translate3d(${startX.toFixed(1)}px, 0, 0)` },
            { transform: "translate3d(0px, 0, 0)" },
          ],
          {
            duration: 900,
            easing: "cubic-bezier(0.22, 0.8, 0.3, 1)",
            fill: "both",
          }
        );
      });

      requestAnimationFrame(() => {
        if (!cancelled && uiRef.current) {
          uiRef.current.setAttribute("data-revealed", "true");
        }
      });
    };

    runOpening();

    const handleResize = () => applyScaleAndMeasure();
    window.addEventListener("resize", handleResize, { passive: true });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        navigateStep(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        navigateStep(-1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    const autoplayTimer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (isTransitioningRef.current) return;
      if (Date.now() - lastInteractionRef.current < INTERACTION_PAUSE_MS) return;
      const next = (activeIndexRef.current + 1) % BLENDY_SLIDES.length;
      goToSlide(next, 1);
    }, AUTOPLAY_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(failsafeTimer);
      window.clearInterval(autoplayTimer);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [applyScaleAndMeasure, goToSlide, navigateStep]);

  React.useEffect(() => {
    updateUnderline(activeIndex);
  }, [activeIndex, isMobile, updateUnderline]);

  // Pointer swipe / drag support
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest("a, button")) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY, active: true };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current.active) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragStartRef.current.active = false;

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) navigateStep(1);
      else navigateStep(-1);
    }
  };

  const handlePointerCancel = () => {
    dragStartRef.current.active = false;
  };

  return (
    <div
      ref={rootRef}
      className="blendy-root"
      data-mobile={isMobile ? "true" : "false"}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      role="region"
      aria-roledescription="carousel"
      aria-label="RepoLens AI product showcase"
    >
      {/* Four Stacked Full-Viewport Slides */}
      {BLENDY_SLIDES.map((slide, sIdx) => (
        <section
          key={slide.id}
          ref={(el) => {
            slideRefs.current[sIdx] = el;
          }}
          className="blendy-slide"
          data-state={sIdx === 0 ? "active" : "hidden"}
          style={{ backgroundColor: slide.bgColor }}
          aria-hidden={activeIndex !== sIdx}
        >
          <div className="blendy-frame">
            {/* Layer 1: Oversized Word */}
            <div
              ref={(el) => {
                layerRefs.current[sIdx][0] = el;
              }}
              className="blendy-layer blendy-layer--word"
            >
              <h1
                ref={(el) => {
                  wordRefs.current[sIdx] = el;
                }}
                className="blendy-word"
              >
                {slide.word}
              </h1>
            </div>

            {/* Layer 2: Elliptical Floor Shadows */}
            <div
              ref={(el) => {
                layerRefs.current[sIdx][1] = el;
              }}
              className="blendy-layer blendy-layer--shadows"
              aria-hidden="true"
            >
              {slide.shadows.map((sh, shIdx) => (
                <div
                  key={shIdx}
                  className="blendy-shadow"
                  style={{
                    left: `calc(${sh.x} * var(--u))`,
                    top: `calc(${sh.y} * var(--u))`,
                    width: `calc(${sh.width} * var(--u))`,
                    height: `calc(${sh.height} * var(--u))`,
                  }}
                />
              ))}
            </div>

            {/* Layer 3: Central Dominant Visual (Still during idle) */}
            <div
              ref={(el) => {
                layerRefs.current[sIdx][2] = el;
              }}
              className="blendy-layer blendy-layer--central"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.central.src}
                alt={slide.central.alt}
                className="blendy-central-img"
                style={{
                  top: `calc(${slide.central.top} * var(--u))`,
                  width: `calc(${slide.central.width} * var(--u))`,
                }}
                draggable={false}
              />
            </div>

            {/* Layer 4: Five Sharp Floating Foreground Elements */}
            <div
              ref={(el) => {
                layerRefs.current[sIdx][3] = el;
              }}
              className="blendy-layer blendy-layer--floating"
            >
              {slide.floating.map((item) => (
                <div
                  key={item.id}
                  className="blendy-anchor"
                  style={{
                    left: `calc(${item.x} * var(--u))`,
                    top: `calc(${item.y} * var(--u))`,
                    width: `calc(${item.width} * var(--u))`,
                  }}
                >
                  <div
                    className="blendy-bob"
                    style={
                      {
                        "--bob-dur": `${item.durationSec}s`,
                        "--bob-delay": `${item.delaySec}s`,
                        "--rot-base": `${item.baseRotation}deg`,
                        "--rot-a": `${item.baseRotation - 3}deg`,
                        "--rot-b": `${item.baseRotation + 3}deg`,
                      } as React.CSSProperties
                    }
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.src} alt={item.alt} draggable={false} />
                  </div>
                </div>
              ))}
            </div>

            {/* Layer 5: Two Blurred Corner Elements */}
            <div
              ref={(el) => {
                layerRefs.current[sIdx][4] = el;
              }}
              className="blendy-layer blendy-layer--corners"
              aria-hidden="true"
            >
              {slide.corners.map((item) => (
                <div
                  key={item.id}
                  className="blendy-anchor"
                  style={{
                    left: `calc(${item.x} * var(--u))`,
                    top: `calc(${item.y} * var(--u))`,
                    width: `calc(${item.width} * var(--u))`,
                  }}
                >
                  <div
                    className="blendy-bob blendy-corner-blur"
                    style={
                      {
                        "--bob-dur": `${item.durationSec}s`,
                        "--bob-delay": `${item.delaySec}s`,
                        "--rot-base": `${item.baseRotation}deg`,
                        "--rot-a": `${item.baseRotation - 3}deg`,
                        "--rot-b": `${item.baseRotation + 3}deg`,
                      } as React.CSSProperties
                    }
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.src} alt="" draggable={false} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Concise Slide Copy */}
          <p className="blendy-caption">{slide.caption}</p>
        </section>
      ))}

      {/* Fixed Navigation & Bottom Controls Layer Above All Slides */}
      <div ref={uiRef} className="blendy-ui" data-revealed="false">
        <header className="blendy-header">
          <Link
            href="/"
            className="blendy-logo blendy-ui-reveal"
            style={{ transitionDelay: "250ms" }}
          >
            <svg
              viewBox="0 0 32 32"
              fill="none"
              className="blendy-logo-mark"
              aria-hidden="true"
            >
              <rect
                x="2.5"
                y="2.5"
                width="27"
                height="27"
                rx="7"
                stroke="currentColor"
                strokeWidth="2.2"
              />
              <circle
                cx="16"
                cy="16"
                r="5.5"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle cx="16" cy="16" r="2" fill="currentColor" />
            </svg>
            <span>RepoLens AI</span>
          </Link>

          <div
            ref={tabsContainerRef}
            className="blendy-tabs-wrap blendy-ui-reveal"
            style={{ transitionDelay: "330ms" }}
          >
            <nav className="blendy-tabs" aria-label="Showcase slides">
              {BLENDY_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  className="blendy-tab"
                  aria-current={activeIndex === idx ? "true" : undefined}
                  onClick={() => navigateToTab(idx)}
                >
                  {slide.tabLabel}
                </button>
              ))}
            </nav>
            <span
              ref={underlineRef}
              className="blendy-tab-underline"
              aria-hidden="true"
            />
          </div>

          <div
            className="blendy-right-nav blendy-ui-reveal"
            style={{ transitionDelay: "410ms" }}
          >
            <Link href="/report" className="blendy-right-link">
              Workspace
            </Link>
            <Link href="/report#recent" className="blendy-right-link">
              Reports
            </Link>
          </div>
        </header>

        <button
          type="button"
          onClick={() => navigateStep(-1)}
          className="blendy-arrow blendy-arrow--prev blendy-ui-reveal"
          style={{ transitionDelay: "490ms" }}
          aria-label="Previous slide"
        >
          <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path
              d="M17.5 6.5L10 14l7.5 7.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <Link
          href="/report"
          className="blendy-cta blendy-ui-reveal"
          style={{ transitionDelay: "570ms" }}
        >
          Analyze Repository
        </Link>

        <button
          type="button"
          onClick={() => navigateStep(1)}
          className="blendy-arrow blendy-arrow--next blendy-ui-reveal"
          style={{ transitionDelay: "650ms" }}
          aria-label="Next slide"
        >
          <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path
              d="M10.5 6.5L18 14l-7.5 7.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

