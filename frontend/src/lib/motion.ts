import { useEffect, useState } from "react";
import { type Transition } from "motion/react";

// Keep the SSR snapshot on first render, then follow live OS changes.
export function useSafeReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return reduced;
}

/**
 * Unified Motion Tokens — Yan Ying Research Group
 * Calibrated from Emil Kowalski's animation standards and Motion Craft Lab (MIT).
 * GPU-composited properties only (transform, opacity, clip-path) with spring physics
 * for interruptible UI and strong ease-out curves for entrances/exits.
 */

export const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];
export const EASE_IN_OUT: [number, number, number, number] = [0.77, 0, 0.175, 1];
export const EASE_DRAWER: [number, number, number, number] = [0.32, 0.72, 0, 1];

export const SPRING = {
  /** Fast, crisp controls: tabs, digits, badges, small toggles */
  snappy: { type: "spring", stiffness: 500, damping: 36, mass: 0.72 } as Transition,
  /** Gliding shared-element surfaces (`layoutId`), accordion rows */
  smooth: { type: "spring", stiffness: 360, damping: 32, mass: 0.9 } as Transition,
  /** Spatial pointer parallax and tilted film stage */
  gentle: { type: "spring", stiffness: 220, damping: 28, mass: 0.95 } as Transition,
  /** Tactile micro-feedback for clicks and subtle confirmations */
  tactile: { type: "spring", stiffness: 460, damping: 30, mass: 0.75 } as Transition,
} as const;

export function easeTransition(
  duration = 0.22,
  curve: [number, number, number, number] = EASE_OUT,
): Transition {
  return { duration, ease: curve };
}

export const INSTANT: Transition = { duration: 0 };
