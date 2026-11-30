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
      const lift = state === "thinking" ? -2.5 : 0;
      pupilX.set(clamp(dx) * 3);
      pupilY.set(clamp(dy) * 3 + lift);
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
          <motion.g
            data-part="body"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
            animate={
              still
                ? undefined
                : { scale: [1, 1.035, 1] }
            }
            transition={{ duration: 4, repeat: still ? 0 : Infinity, ease: "easeInOut" }}
          >
            {/* Body — an inclusive globe, neutral geometric headband. */}
            <circle
              cx="50"
              cy="54"
              r="32"
              fill="hsl(var(--accent))"
              stroke="hsl(var(--accent-foreground))"
              strokeWidth="2.5"
            />
            <path
              d="M25 47 Q50 58 75 47"
              fill="none"
              stroke="hsl(var(--accent-foreground))"
              strokeWidth="1.5"
              opacity="0.55"
            />
            <path
              d="M50 23 Q38 42 50 85 Q62 42 50 23"
              fill="none"
              stroke="hsl(var(--accent-foreground))"
              strokeWidth="1.5"
              opacity="0.55"
            />
          </motion.g>

          <g data-part="headband">
            <path
              d="M24 43 Q50 31 76 43 L75 49 Q50 37 25 49 Z"
              fill="hsl(var(--accent-foreground))"
            />
            <path d="M40 38 l5 6 l5 -6 M56 38 l5 6 l5 -6" fill="none" stroke="hsl(var(--accent))" strokeWidth="1.8" />
          </g>

          <motion.g data-part="eyes" style={{ x: smoothX, y: smoothY }}>
            <ellipse cx="39" cy="55" rx="6" ry="8" fill="hsl(var(--background))" stroke="hsl(var(--accent-foreground))" strokeWidth="1.2" />
            <ellipse cx="61" cy="55" rx="6" ry="8" fill="hsl(var(--background))" stroke="hsl(var(--accent-foreground))" strokeWidth="1.2" />
            <circle cx="40" cy="56" r="2.4" fill="hsl(var(--accent))" />
            <circle cx="62" cy="56" r="2.4" fill="hsl(var(--accent))" />
          </motion.g>

          <motion.g data-part="eyelids" style={{ transformBox: "fill-box", transformOrigin: "center" }} animate={{ scaleY: blinking && !still ? 1 : 0 }} transition={{ duration: 0.11 }}>
            <ellipse cx="39" cy="55" rx="7" ry="9" fill="hsl(var(--background))" stroke="hsl(var(--accent-foreground))" strokeWidth="1.4" />
            <ellipse cx="61" cy="55" rx="7" ry="9" fill="hsl(var(--background))" stroke="hsl(var(--accent-foreground))" strokeWidth="1.4" />
          </motion.g>

          <motion.path
            data-part="mouth"
            d="M42 71 Q50 77 58 71"
            fill="none"
            stroke="hsl(var(--accent-foreground))"
            strokeWidth="2.8"
            strokeLinecap="round"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
            animate={
              state === "speaking" && !still
                ? { scaleY: [1, 0.45, 1, 0.7, 1] }
                : { scaleY: 1 }
            }
            transition={{
              duration: 0.45,
              repeat: state === "speaking" && !still ? Infinity : 0,
            }}
          />

          <motion.g
            data-part="hands"
            style={{ transformBox: "fill-box", transformOrigin: "bottom center" }}
            animate={
              state === "wave" && !still
                ? { rotate: [0, -28, 18, -28, 0] }
                : { rotate: 0 }
            }
            transition={{ duration: 0.8, repeat: state === "wave" && !still ? 1 : 0 }}
          >
            <circle cx="84" cy="62" r="7" fill="hsl(var(--accent))" stroke="hsl(var(--accent-foreground))" strokeWidth="2.5" />
            <circle cx="16" cy="62" r="7" fill="hsl(var(--accent))" stroke="hsl(var(--accent-foreground))" strokeWidth="2.5" />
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
