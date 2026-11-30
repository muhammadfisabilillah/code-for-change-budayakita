"use client";

import * as React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

export type MascotState = "idle" | "wave" | "thinking" | "speaking";

const STORAGE_KEY = "budayakita-mascot-motion";

/** Module-level so every mascot instance shares one pause preference. */
let pausedGlobally = false;
const subscribers = new Set<() => void>();

function publish() {
  for (const listener of subscribers) listener();
}

function useMascotMotion() {
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    const listener = () => setPaused(pausedGlobally);
    subscribers.add(listener);
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "paused") {
        pausedGlobally = true;
        listener();
      }
    } catch {
      // Ignore storage access errors.
    }
    return () => {
      subscribers.delete(listener);
    };
  }, []);

  const toggle = React.useCallback(() => {
    pausedGlobally = !pausedGlobally;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        pausedGlobally ? "paused" : "playing",
      );
    } catch {
      // Ignore storage access errors.
    }
    publish();
  }, []);

  return { paused, toggle };
}

export interface MascotProps {
  state?: MascotState;
  size?: number;
  className?: string;
  /** Show the WCAG 2.2.2 pause control next to the decorative artwork. */
  showPauseToggle?: boolean;
}

/**
 * "Kita" — an original, inclusive atlas companion drawn entirely with SVG
 * primitives. The artwork is decorative and hidden from assistive tech; the
 * optional pause button is a sibling outside the aria-hidden subtree.
 */
export function Mascot({
  state = "idle",
  size = 64,
  className,
  showPauseToggle = false,
}: MascotProps) {
  const { language } = useLanguage();
  const { paused, toggle } = useMascotMotion();
  const prefersReduced = Boolean(useReducedMotion());
  const still = paused || prefersReduced;

  const svgRef = React.useRef<SVGSVGElement>(null);
  const [finePointer, setFinePointer] = React.useState(false);
  const [blinking, setBlinking] = React.useState(false);
  const pupilX = useMotionValue(0);
  const pupilY = useMotionValue(0);
  const smoothX = useSpring(pupilX, { stiffness: 180, damping: 22 });
  const smoothY = useSpring(pupilY, { stiffness: 180, damping: 22 });

  React.useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  React.useEffect(() => {
    if (still) {
      setBlinking(false);
      pupilX.set(0);
      pupilY.set(0);
      return;
    }

    let outer: ReturnType<typeof setTimeout>;
    let inner: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      outer = setTimeout(() => {
        setBlinking(true);
        inner = setTimeout(() => {
          setBlinking(false);
          schedule();
        }, 130);
      }, 3000 + Math.random() * 3000);
    };
    schedule();

    return () => {
      clearTimeout(outer);
      if (inner) clearTimeout(inner);
    };
  }, [still, pupilX, pupilY]);

  React.useEffect(() => {
    if (still || !finePointer) return;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return;
      const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      const clamp = (value: number) => Math.max(-1, Math.min(1, value));
      if (state === "thinking") {
        pupilX.set(2.5);
        pupilY.set(-2.5);
        return;
      }
      pupilX.set(clamp(dx) * 3);
      pupilY.set(clamp(dy) * 3);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [still, finePointer, state, pupilX, pupilY]);

  const pauseLabel = paused
    ? language === "id"
      ? "Lanjutkan animasi maskot"
      : "Resume mascot animation"
    : language === "id"
      ? "Jeda animasi maskot"
      : "Pause mascot animation";

  return (
    <span
      className={cn("relative inline-flex shrink-0 align-middle", className)}
      style={{ width: size, height: size }}
    >
      <span aria-hidden="true" className="block size-full">
        <motion.svg
          ref={svgRef}
          viewBox="0 0 100 100"
          className="size-full overflow-visible drop-shadow-md"
          role="presentation"
          animate={
            still
              ? undefined
              : {
                  y: state === "thinking" ? -2 : [0, -1.5, 0],
                  rotate: state === "thinking" ? -5 : 0,
                }
          }
          transition={{ duration: 4, repeat: still ? 0 : Infinity, ease: "easeInOut" }}
        >
          {/* Soft halo keeps the mascot distinct from any page theme. */}
          <circle
            cx="50"
            cy="54"
            r="39"
            fill="hsl(var(--accent))"
            opacity="0.15"
          />
          {/* Grounding shadow. */}
          <ellipse
            cx="50"
            cy="90"
            rx="24"
            ry="4"
            fill="hsl(var(--foreground))"
            opacity="0.15"
          />

          <motion.g
            data-part="body"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
            animate={still ? undefined : { scale: [1, 1.035, 1] }}
            transition={{ duration: 4, repeat: still ? 0 : Infinity, ease: "easeInOut" }}
          >
            <circle
              cx="50"
              cy="52"
              r="30"
              fill="hsl(var(--accent))"
              stroke="hsl(var(--accent-foreground))"
              strokeWidth="3"
            />
            <path d="M23 55 Q50 66 77 55" fill="none" stroke="hsl(var(--accent-foreground))" strokeWidth="1.5" opacity="0.45" />
            <path d="M50 24 Q39 43 50 80 Q61 43 50 24" fill="none" stroke="hsl(var(--accent-foreground))" strokeWidth="1.5" opacity="0.45" />
          </motion.g>

          {/* Face plate — makes the expression legible at small sizes. */}
          <ellipse
            data-part="face"
            cx="50"
            cy="51"
            rx="23"
            ry="20"
            fill="hsl(var(--background))"
            stroke="hsl(var(--accent-foreground))"
            strokeWidth="1.5"
          />

          <g data-part="headband">
            <path d="M27 35 Q50 22 73 35 L72 40 Q50 27 28 40 Z" fill="hsl(var(--accent-foreground))" />
            <path d="M36 34 l4 5 l4 -5 M56 34 l4 5 l4 -5" fill="none" stroke="hsl(var(--accent))" strokeWidth="2" />
            {/* Neutral compass star — our signature mark. */}
            <path d="M50 24 L52 29 L57 31 L52 33 L50 38 L48 33 L43 31 L48 29 Z" fill="hsl(var(--accent))" />
          </g>

          <motion.g
            data-part="eyebrows"
            animate={still ? { y: 0 } : { y: state === "wave" ? -2 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <path d="M33 43 Q40 39 47 43" fill="none" stroke="hsl(var(--foreground))" strokeWidth="2" strokeLinecap="round" />
            <path d="M53 43 Q60 39 67 43" fill="none" stroke="hsl(var(--foreground))" strokeWidth="2" strokeLinecap="round" />
          </motion.g>

          <motion.g data-part="eyes" style={{ x: smoothX, y: smoothY }}>
            <ellipse cx="40" cy="51" rx="5" ry="7" fill="hsl(var(--foreground))" />
            <ellipse cx="60" cy="51" rx="5" ry="7" fill="hsl(var(--foreground))" />
            <circle cx="41.5" cy="49" r="1.6" fill="hsl(var(--background))" />
            <circle cx="61.5" cy="49" r="1.6" fill="hsl(var(--background))" />
          </motion.g>

          <motion.g
            data-part="eyelids"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
            animate={{ scaleY: blinking && !still ? 1 : 0 }}
            transition={{ duration: 0.11 }}
          >
            <ellipse cx="40" cy="51" rx="6" ry="8" fill="hsl(var(--background))" stroke="hsl(var(--accent-foreground))" strokeWidth="1.5" />
            <ellipse cx="60" cy="51" rx="6" ry="8" fill="hsl(var(--background))" stroke="hsl(var(--accent-foreground))" strokeWidth="1.5" />
          </motion.g>

          <circle cx="31" cy="59" r="3" fill="hsl(var(--accent))" opacity="0.5" />
          <circle cx="69" cy="59" r="3" fill="hsl(var(--accent))" opacity="0.5" />

          {state === "thinking" && !still ? (
            <ellipse data-part="mouth" cx="50" cy="66" rx="3" ry="3.5" fill="hsl(var(--accent))" />
          ) : (
            <motion.path
              data-part="mouth"
              d="M42 63 Q50 70 58 63"
              fill="none"
              stroke="hsl(var(--accent))"
              strokeWidth="3"
              strokeLinecap="round"
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              animate={state === "speaking" && !still ? { scaleY: [1, 0.45, 1, 0.7, 1] } : { scaleY: 1 }}
              transition={{ duration: 0.45, repeat: state === "speaking" && !still ? Infinity : 0 }}
            />
          )}

          {/* Belly panel separates the head from the body. */}
          <ellipse
            data-part="belly"
            cx="50"
            cy="74"
            rx="16"
            ry="8"
            fill="hsl(var(--background))"
            stroke="hsl(var(--accent-foreground))"
            strokeWidth="1.5"
          />

          <motion.g
            data-part="hands"
            style={{ transformBox: "fill-box", transformOrigin: "bottom center" }}
            animate={state === "wave" && !still ? { rotate: [0, -28, 18, -28, 0] } : { rotate: 0 }}
            transition={{ duration: 0.8, repeat: state === "wave" && !still ? 1 : 0 }}
          >
            <circle cx="82" cy="64" r="7" fill="hsl(var(--accent))" stroke="hsl(var(--accent-foreground))" strokeWidth="2.5" />
            <circle cx="18" cy="64" r="7" fill="hsl(var(--accent))" stroke="hsl(var(--accent-foreground))" strokeWidth="2.5" />
          </motion.g>
        </motion.svg>
      </span>

      {showPauseToggle ? (
        <button
          type="button"
          onClick={toggle}
          aria-pressed={paused}
          aria-label={pauseLabel}
          title={pauseLabel}
          className="absolute -bottom-1 -right-1 z-10 grid size-6 place-items-center rounded-full border border-accent-foreground bg-accent text-accent-foreground shadow-sm transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
        >
          {paused ? (
            <Play aria-hidden="true" className="size-3" />
          ) : (
            <Pause aria-hidden="true" className="size-3" />
          )}
        </button>
      ) : null}
    </span>
  );
}
