import { useState } from "react";
import { RollingNumber } from "./MotionPrimitives";

interface PillarMetric {
  value: number;
  suffix: string;
  label: string;
  detail: string;
}

const PILLARS: PillarMetric[] = [
  {
    value: 70,
    suffix: "+",
    label: "已发表学术论文",
    detail: "一作 / 通讯作者 SCI 论文 31 篇",
  },
  {
    value: 29,
    suffix: "",
    label: "中科院 1 区论文",
    detail: "IEEE Transactions · Elsevier Top",
  },
  {
    value: 7,
    suffix: "",
    label: "交叉学科研究方向",
    detail: "算法理论 → 嵌入式硬件 → 真实场景",
  },
];

/**
 * Uses canonical group-level figures (70+ / 29 / 7 from advisor bio) to complement
 * without repeating the BCI Lab platform figures (16+ patents / 5 lab topics).
 */
export function PhilosophyStage({ images }: { images: string[] }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className="wrap philosophy-stage">
      <div className="philosophy-top">
        <span className="philosophy-kicker">
          <span className="philosophy-rule" aria-hidden="true" />
          <span>研究理念</span>
        </span>
        <span className="philosophy-en-tag" lang="en">
          Research approach
        </span>
      </div>

      <h2 className="intro-statement philosophy-headline">
        从数据中发现规律，<br />
        在真实系统中<span className="ph-accent">验证。</span>
      </h2>

      <div className="intro-body philosophy-body-row">
        <p>
          设备什么时候会出故障？脑电信号怎样转化为控制指令？我们用模式识别、机器学习与优化算法研究这些问题，并在嵌入式设备和无人系统上验证。
        </p>
        <a className="philosophy-link" href="/about">
          <span>了解课题组</span>
          <span className="arrow" aria-hidden="true">↗</span>
        </a>
      </div>

      <div className="philosophy-pillars" aria-label="课题组核心坐标">
        {PILLARS.map((item) => (
          <div key={item.label} className="philosophy-pillar">
            <div className="pillar-value tnum">
              <RollingNumber value={item.value} suffix={item.suffix} />
            </div>
            <strong className="pillar-label">{item.label}</strong>
            <span className="pillar-detail">{item.detail}</span>
          </div>
        ))}
      </div>
      <div className="archive-flow" data-paused={paused}>
        {[0, 1].map(column => (
          <div key={column} className="archive-track" aria-hidden="true">
            {[...images, ...images].filter((_, i) => i % 2 === column).map((src, i) => (
              <img key={i} src={src} alt="" loading="lazy" />
            ))}
          </div>
        ))}
        <button type="button" onClick={() => setPaused(!paused)}
          aria-label={paused ? "继续滚动科研影像" : "暂停滚动科研影像"}>
          {paused ? "▶" : "Ⅱ"}
        </button>
      </div>
    </div>
  );
}
