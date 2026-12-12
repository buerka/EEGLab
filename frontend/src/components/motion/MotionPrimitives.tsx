import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { EASE_OUT, INSTANT, SPRING, easeTransition, useSafeReducedMotion } from "../../lib/motion";

/* ── BlurSwap (adapted from motion-craft-lab, MIT) ───────────────────────── */
interface BlurSwapProps {
  contentKey: string | number;
  children: ReactNode;
  className?: string;
  as?: "span" | "div";
  yOffset?: number;
  mode?: "wait" | "popLayout";
}

export function BlurSwap({
  contentKey,
  children,
  className = "",
  as = "span",
  yOffset = 4,
  mode = "wait",
}: BlurSwapProps) {
  const reduced = useSafeReducedMotion();
  const MotionTag = as === "div" ? motion.div : motion.span;

  if (reduced) {
    return as === "div" ? (
      <div className={className}>{children}</div>
    ) : (
      <span className={className}>{children}</span>
    );
  }

  return (
    <AnimatePresence mode={mode} initial={false}>
      <MotionTag
        key={contentKey}
        initial={{ opacity: 0, y: yOffset, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -yOffset, scale: 0.985 }}
        transition={easeTransition(0.16, EASE_OUT)}
        className={className}
        style={{ display: as === "span" ? "inline-flex" : "block", alignItems: "center" }}
      >
        {children}
      </MotionTag>
    </AnimatePresence>
  );
}

/* ── RollingNumber (adapted from motion-craft-lab, MIT) ──────────────────── */
interface RollingNumberProps {
  value: string | number;
  suffix?: string;
  className?: string;
  animateOnView?: boolean;
}

function parseNumeric(val: string | number): number | null {
  if (typeof val === "number") return Number.isFinite(val) ? val : null;
  const cleaned = val.replace(/[^0-9.-]/g, "");
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export function RollingNumber({
  value,
  suffix = "",
  className = "",
  animateOnView = true,
}: RollingNumberProps) {
  const reduced = useSafeReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const targetNum = parseNumeric(value);
  const [displayVal, setDisplayVal] = useState<string>(
    animateOnView && !reduced && targetNum !== null ? "0" : String(value),
  );

  useEffect(() => {
    if (reduced || !animateOnView || targetNum === null) {
      setDisplayVal(String(value));
      return;
    }
    if (!inView) return;
    // Two-step intentional roll (0 -> mid -> target) for crisp mechanical slot physics
    const mid = Math.max(1, Math.round(targetNum * 0.62));
    const t1 = window.setTimeout(() => setDisplayVal(String(mid)), 60);
    const t2 = window.setTimeout(() => setDisplayVal(String(value)), 240);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [inView, value, targetNum, reduced, animateOnView]);

  const chars = Array.from(displayVal);
  const slotRevsRef = useRef<Record<string, { char: string; rev: number }>>({});

  return (
    <span
      ref={ref}
      className={`rolling-num tnum ${className}`}
      aria-label={`${value}${suffix}`}
      style={{ display: "inline-flex", alignItems: "baseline", fontVariantNumeric: "tabular-nums" }}
    >
      {chars.map((char, idx) => {
        const isDigit = char >= "0" && char <= "9";
        const slotKey = `pos-${chars.length - 1 - idx}`;
        if (!isDigit || reduced) {
          return (
            <span key={`${slotKey}-${char}`} aria-hidden="true">
              {char}
            </span>
          );
        }

        const prev = slotRevsRef.current[slotKey];
        let rev = prev?.rev ?? 0;
        if (!prev) {
          slotRevsRef.current[slotKey] = { char, rev: 0 };
        } else if (prev.char !== char) {
          rev = prev.rev + 1;
          slotRevsRef.current[slotKey] = { char, rev };
        }

        return (
          <span
            key={slotKey}
            aria-hidden="true"
            style={{
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
              lineHeight: 1.05,
            }}
          >
            <span style={{ visibility: "hidden", userSelect: "none" }}>{char}</span>
            <AnimatePresence initial={false}>
              <motion.span
                key={`${slotKey}-${char}-${rev}`}
                initial={{ y: "90%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-90%", opacity: 0 }}
                transition={SPRING.snappy}
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {char}
              </motion.span>
            </AnimatePresence>
          </span>
        );
      })}
      {suffix && (
        <span aria-hidden="true" className="rolling-suffix">
          {suffix}
        </span>
      )}
    </span>
  );
}

/* ── CopyEmailButton (adapted from Demo03SdkSnippet, MIT) ────────────────── */
export function CopyEmailButton({ email }: { email: string }) {
  const reduced = useSafeReducedMotion();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).catch(() => {});
    }
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1900);
  };

  return (
    <motion.button
      type="button"
      onClick={handleCopy}
      whileTap={reduced ? undefined : { scale: 0.97 }}
      transition={SPRING.tactile}
      className={`copy-email-btn ${copied ? "is-copied" : ""}`}
      aria-label={copied ? `已复制邮箱 ${email}` : `复制邮箱 ${email}`}
    >
      <span className="copy-email-icon" aria-hidden="true">
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.svg
              key="check"
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              initial={reduced ? false : { scale: 0.75, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reduced ? undefined : { scale: 0.75, opacity: 0 }}
              transition={reduced ? INSTANT : SPRING.snappy}
            >
              <path
                d="M3.2 8.4L6.4 11.6L13 4.8"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.svg>
          ) : (
            <motion.svg
              key="copy"
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              initial={reduced ? false : { scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reduced ? undefined : { scale: 0.85, opacity: 0 }}
              transition={reduced ? INSTANT : easeTransition(0.14)}
            >
              <rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
              <path d="M3 10.5V3.8C3 3.36 3.36 3 3.8 3H10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </motion.svg>
          )}
        </AnimatePresence>
      </span>
      <BlurSwap contentKey={copied ? "copied" : "email"}>
        <span>{copied ? "已复制邮箱" : email}</span>
      </BlurSwap>
    </motion.button>
  );
}
