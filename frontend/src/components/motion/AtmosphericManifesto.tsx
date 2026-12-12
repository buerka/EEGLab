import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useSafeReducedMotion } from "../../lib/motion";

interface Phrase {
  text: string;
  serifAccent?: boolean;
  br?: boolean;
}

const PHRASES: Phrase[] = [
  { text: "从复杂系统中" },
  { text: "识别规律，", serifAccent: true, br: true },
  { text: "把智能方法" },
  { text: "落到真实场景。", serifAccent: true },
];

function ScrubSegment({
  phrase,
  index,
  total,
  progress,
  reduced,
}: {
  phrase: Phrase;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  const start = 0.06 + (index / total) * 0.56;
  const end = Math.min(0.95, start + 0.3);
  const opacity = useTransform(progress, [start, end], [0.24, 1]);

  return (
    <>
      <motion.span
        className={phrase.serifAccent ? "atmo-phrase-accent" : "atmo-phrase-base"}
        style={reduced ? { opacity: 1 } : { opacity }}
      >
        {phrase.text}
      </motion.span>
      {phrase.br && <br />}
    </>
  );
}

/**
 * V3 Final — Two-Stage Choreographed Gallery Dawn (Zero Seam Above, Zero Seam Below)
 * Stage 1 (`phraseProgress`, start 0.86 -> start 0.12):
 *   While #hero is still visible above, the backdrop stays 100% pure Deep Obsidian (#0B0B0A)
 *   so there is NEVER a horizontal color seam beneath #hero, while the monumental serif
 *   phrases illuminate phrase-by-phrase in luminous cream.
 * Stage 2 (`dawnProgress`, start 0.08 -> end 0.42):
 *   The exact instant #hero clears the navbar, the entire full-bleed room smoothly brightens
 *   from Deep Obsidian (#0B0B0A) -> Warm Alabaster (#F4F1EA) -> Pure Gallery White (#FFFFFF),
 *   handing off invisibly into the pure #FFFFFF Principal Investigator monograph spread.
 */
export function AtmosphericManifesto() {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useSafeReducedMotion();

  // Stage 1: Phrase illumination while entering on seamless Obsidian
  const { scrollYProgress: phraseProgress } = useScroll({
    target: ref,
    offset: ["start 0.86", "start 0.12"],
  });

  // Stage 2: Full-room sunrise after #hero clears the navbar (0.08 * vh ≈ 72px)
  const { scrollYProgress: dawnProgress } = useScroll({
    target: ref,
    offset: ["start 0.08", "end 0.42"],
  });

  const bgColor = useTransform(
    dawnProgress,
    [0, 0.22, 0.45, 0.72, 1],
    ["#0b0b0a", "#1c1a17", "#ede8df", "#ffffff", "#ffffff"],
  );
  const inkColor = useTransform(
    dawnProgress,
    [0, 0.32, 0.44, 1],
    ["#f4f1ea", "#f4f1ea", "#151412", "#151412"],
  );
  const subInkColor = useTransform(
    dawnProgress,
    [0, 0.32, 0.44, 1],
    ["rgba(244,241,234,0.68)", "rgba(244,241,234,0.72)", "#57534c", "#57534c"],
  );
  const ruleColor = useTransform(
    dawnProgress,
    [0, 0.32, 0.44, 1],
    ["rgba(244,241,234,0.14)", "rgba(244,241,234,0.18)", "rgba(21,20,18,0.12)", "rgba(21,20,18,0.1)"],
  );
  const horizonGlowOpacity = useTransform(dawnProgress, [0, 0.38, 0.78], [0, 0.85, 0]);
  const scale = useTransform(phraseProgress, [0, 1], [0.985, 1]);

  return (
    <motion.div
      ref={ref}
      className="atmo-manifesto-shell"
      style={
        reduced
          ? { backgroundColor: "#ffffff", color: "#151412" }
          : { backgroundColor: bgColor, color: inkColor }
      }
    >
      {!reduced && (
        <motion.div
          className="atmo-horizon-glow"
          style={{ opacity: horizonGlowOpacity }}
          aria-hidden="true"
        />
      )}

      <motion.div
        className="wrap atmo-manifesto-inner"
        style={reduced ? undefined : { scale }}
      >
        <div className="atmo-top-row">
          <motion.span
            className="atmo-eyebrow"
            style={reduced ? { color: "#8a8479" } : { color: subInkColor }}
          >
            01 · RESEARCH PHILOSOPHY
          </motion.span>
          <motion.span
            className="atmo-eyebrow-latin"
            lang="en"
            style={reduced ? { color: "#8a8479" } : { color: subInkColor }}
          >
            From Signals to Real-World Systems
          </motion.span>
        </div>

        <h2 className="intro-statement atmo-headline">
          {PHRASES.map((phrase, idx) => (
            <ScrubSegment
              key={phrase.text}
              phrase={phrase}
              index={idx}
              total={PHRASES.length}
              progress={phraseProgress}
              reduced={reduced}
            />
          ))}
        </h2>

        <motion.div
          className="intro-body atmo-subrow"
          style={reduced ? { borderTopColor: "rgba(21,20,18,0.1)" } : { borderTopColor: ruleColor }}
        >
          <motion.p style={reduced ? { color: "#57534c" } : { color: subInkColor }}>
            我们立足模式识别、机器学习与优化算法，在复杂系统诊断与预测、脑机接口与神经解码、嵌入式与无人系统之间，寻找严谨方法与真实工程场景的连接。
          </motion.p>
          <a className="atmo-link" href="/about">
            <span>了解严颖课题组</span>
            <span className="arrow" aria-hidden="true">↗</span>
          </a>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
