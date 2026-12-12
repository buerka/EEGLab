import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useSafeReducedMotion } from "../../lib/motion";

interface Segment {
  text: string;
  accent?: boolean;
  br?: boolean;
}

const SEGMENTS: Segment[] = [
  { text: "从复杂系统中" },
  { text: "识别规律，", accent: true, br: true },
  { text: "把智能方法" },
  { text: "落到真实场景。", accent: true },
];

function ScrubPhrase({
  segment,
  index,
  total,
  progress,
  reduced,
}: {
  segment: Segment;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reduced: boolean | null;
}) {
  const start = (index / total) * 0.72;
  const end = Math.min(1, start + 0.34);
  const opacity = useTransform(progress, [start, end], [0.18, 1]);

  return (
    <>
      <motion.span
        className={segment.accent ? "manifesto-em" : "manifesto-base"}
        style={reduced ? { opacity: 1 } : { opacity }}
      >
        {segment.text}
      </motion.span>
      {segment.br && <br />}
    </>
  );
}

/**
 * Apple-keynote scroll-scrubbed typographic manifesto.
 * Phrase luminance maps directly to scroll progress (forward & reverse).
 * Under prefers-reduced-motion: reduce, all text stays at full opacity 1.
 */
export function ScrollManifesto() {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.88", "center 0.42"],
  });

  return (
    <div ref={ref} className="manifesto-wrap">
      <p className="manifesto-eyebrow">RESEARCH PHILOSOPHY · 研究理念</p>
      <h2 className="intro-statement manifesto-headline">
        {SEGMENTS.map((seg, i) => (
          <ScrubPhrase
            key={seg.text}
            segment={seg}
            index={i}
            total={SEGMENTS.length}
            progress={scrollYProgress}
            reduced={reduced}
          />
        ))}
      </h2>
      <div className="intro-body manifesto-subrow">
        <p>
          我们立足模式识别、机器学习与优化算法，在复杂系统诊断与预测、脑机接口与神经解码、嵌入式与无人系统之间，寻找严谨方法与真实工程场景的连接。
        </p>
        <a className="link editorial-link" href="/about">
          了解严颖课题组 <span className="arrow" aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
  );
}
