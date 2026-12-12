import { HeroFilmStage } from "./HeroFilmStage";
import { useState } from "react";
import {
  getLabPlateVariants,
  LAB_PLATE_MODES,
  type LabPlateMode,
} from "../../data/lab-media";
import { RollingNumber } from "./MotionPrimitives";

export interface LabTopicItem {
  slug: string;
  num: string;
  title: string;
  titleEn: string;
  subtitle: string;
  desc: string;
  tags: string[];
}

interface LabTopicsShowcaseProps {
  topics: LabTopicItem[];
}

export function LabFigures({ figures }: {
  figures: { value: number; suffix: string; label: string }[];
}) {
  return (
    <div className="lab-telemetry-wrap">
      <div className="lab-telemetry-strip">
        {figures.map((fig) => (
          <div key={fig.label} className="lab-telemetry-cell">
            <span className="lab-telemetry-val">
              <RollingNumber value={fig.value} suffix={fig.suffix} />
            </span>
            <span className="lab-telemetry-label">{fig.label}</span>
          </div>
        ))}
      </div>
      <p className="lab-metrics-note">
        据课题组公开履历与平台记录，论文目录另计。
      </p>
    </div>
  );
}

/**
 * V5.3 Jinniuhu BCI Laboratory Platform Showcase (V4-11 & V4-12 Verified)
 * - Consumes canonical shared `lab-media.ts` manifest matching `DevicePlate.astro`
 * - Distinguishes `系统构成示意` (3D rendering) vs `原理流程示意` (concept line diagram)
 *   transparently — NEVER mislabels schematic illustrations as field photographs
 * - Renders BOTH states with `object-fit: contain` so complete apparatus & schematics stay uncropped
 */
export function LabTopicsShowcase({ topics }: LabTopicsShowcaseProps) {
  const [previous, setPrevious] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const [viewMode, setViewMode] = useState<LabPlateMode>(LAB_PLATE_MODES[0].mode);

  const current = topics[activeIdx] ?? topics[0];
  const variants = getLabPlateVariants(current.slug, current.title);
  const activePlate = variants.find((v) => v.mode === viewMode) ?? variants[0];

  return (
    <div className="lab-showcase">
      {/* Controls Row */}
      <div className="lab-showcase-bar">
        <div className="lab-topic-pills" role="group" aria-label="五个脑机实验专题">
          {topics.map((topic, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={topic.slug}
                type="button"
                aria-pressed={isSelected}
                className={`lab-topic-pill ${isSelected ? "is-active" : ""}`}
                onClick={() => {
                  if (idx === activeIdx) return;
                  setPrevious(activeIdx);
                  setActiveIdx(idx);
                }}
              >
                {isSelected && (
                  <span
                    className="lab-topic-pill-bg"
                    aria-hidden="true"
                  />
                )}
                <span className="lab-topic-pill-text">
                  <span className="tnum">{topic.num}</span> {topic.title}
                </span>
              </button>
            );
          })}
        </div>

        <div className="lab-mode-switch" role="group" aria-label="图版类型切换">
          {LAB_PLATE_MODES.map(({ mode, label }) => {
            const isSelected = viewMode === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={isSelected}
                data-lab-mode={mode}
                className={`lab-mode-btn ${isSelected ? "is-active" : ""}`}
                onClick={() => setViewMode(mode)}
              >
                {isSelected && (
                  <span
                    className="lab-mode-pill"
                    aria-hidden="true"
                  />
                )}
                <span className="lab-mode-label">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mounted Specimen Plate + Copy Deck */}
      <div className="lab-stage-grid">
        <HeroFilmStage />
        <div className="lab-stage-media">
          <div className="lab-media-viewport" data-plate-mode={activePlate.mode}>
            {topics.flatMap((topic) =>
              getLabPlateVariants(topic.slug, topic.title).map((plate) => (
                <div
                  key={`${topic.slug}-${plate.mode}`}
                  className={`lab-media-frame is-${plate.mode}`}
                  aria-hidden={topic.slug !== current.slug || plate.mode !== activePlate.mode}
                >
                  <img
                    src={plate.src}
                    alt={`${topic.title} · ${plate.label}`}
                    width="620"
                    height="420"
                    loading="lazy"
                  />
                </div>
              )),
            )}
          </div>
          <div className="lab-media-caption">
            <span className="tnum">图版 {current.num} / 05 · {activePlate.label}</span>
          </div>
          <p className="lab-media-provenance">{activePlate.caption}</p>
        </div>

        <div className="lab-stage-info">
          <div key={current.slug} className="lab-stage-copy" data-change={previous === activeIdx ? "initial" : previous < activeIdx ? "forward" : "back"}>
            <span className="lab-ghost-index tnum" aria-hidden="true">{current.num}</span>
            <p className="lab-stage-num tnum">脑机接口专题 {current.num.slice(0, -1)}<span className="turn-digit">
                <span className="turn-old" aria-hidden="true">{topics[previous].num.slice(-1)}</span>
                <span className="turn-new">{current.num.slice(-1)}</span>
              </span> / 05</p>
            <h3>{current.title}</h3>
            <p className="lab-stage-sub">{current.subtitle}</p>
            <p className="lab-stage-desc">{current.desc}</p>
            <div className="lab-stage-actions">
              <a className="btn" href={`/research/${current.slug}${viewMode === "composition" ? "?view=composition" : ""}`}>
                查看专题详情 <span className="arrow" aria-hidden="true">→</span>
              </a>
              <a className="link editorial-link" href="/research/brain-computer-interface">
                实验室总览 <span className="arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
