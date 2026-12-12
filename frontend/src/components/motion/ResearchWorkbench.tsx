import figures from "../../data/research-visuals.json";
import { useId, useRef, useState, useEffect } from "react";
import { LayoutGroup, motion } from "motion/react";
import { INSTANT, SPRING, useSafeReducedMotion } from "../../lib/motion";
import { ResearchDiagram3D } from "./ResearchDiagram3D";

export interface ResearchDirectionItem {
  no: string;
  id: string;
  title: string;
  en: string;
  desc: string;
  tags: string[];
  tagline: string;
}

interface ResearchWorkbenchProps {
  directions: ResearchDirectionItem[];
}

export function ResearchWorkbench({ directions }: ResearchWorkbenchProps) {
  const uid = useId();
  const reduced = useSafeReducedMotion();
  const [previous, setPrevious] = useState(0);
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [change, setChange] = useState<"forward" | "back" | "instant" | "initial">("initial");
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const media = matchMedia("(max-width: 960px)");
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const btn = tabRefs.current[active];
    const selector = btn?.parentElement;
    if (!compact || !btn || !selector) return;
    const left = btn.offsetLeft - (selector.clientWidth - btn.offsetWidth) / 2;
    selector.scrollTo({left, behavior: reduced || change === "instant" ? "instant" : "smooth"});
  }, [active, compact, reduced, change]);
  const restoreStep = useRef<number | null>(null);
  useEffect(() => {
    const step = restoreStep.current;
    if (step === null) return;
    restoreStep.current = null;
    const root = tabRefs.current[active]?.closest(".research-workbench");
    root?.querySelectorAll<HTMLButtonElement>(".panel-step-btn")[step]?.focus({ preventScroll:true });
  }, [active]);

  const activate = (idx: number, focus = false) => {
    const next = ((idx % directions.length) + directions.length) % directions.length;
    if (next !== active) {
      const step = document.activeElement?.closest(".panel-step-btn");
      if (step) restoreStep.current = idx > active ? 1 : 0;
      setChange(reduced ? "instant" : idx > active ? "forward" : "back");
      setPrevious(active);
      setActive(next);
    }
    const btn = tabRefs.current[next];
    if (focus && btn) {
      btn.focus({preventScroll:true});
    }
  };

  const swipe = useRef<{ x:number; y:number } | null>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const clearHover = () => window.clearTimeout(hoverTimer.current);
  useEffect(() => clearHover, []);

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      activate(index + 1, true);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      activate(index - 1, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      activate(0, true);
    } else if (e.key === "End") {
      e.preventDefault();
      activate(directions.length - 1, true);
    }
  };

  return (
    <div className="research-workbench" data-research-workbench data-change={change}>
      <div className="research-selector-wrap">
        <div className="research-selector-meta" aria-hidden="true">
          <span>全部 {directions.length}{compact ? " 个研究方向 · 左右滑动或点选" : " 个研究方向 · 悬停预览"}</span>
          <span className="tnum">
            {String(active + 1).padStart(2, "0")} / {String(directions.length).padStart(2, "0")}
          </span>
        </div>
        <LayoutGroup id={`rw-${uid}`}>
          <div
            className="research-selector"
            role="tablist"
            aria-label="探索七个研究方向"
            aria-orientation={compact ? "horizontal" : "vertical"}
          >
            {directions.map((r, i) => {
              const isSelected = active === i;
              return (
                <button
                  key={r.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  id={`research-tab-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected ? "true" : "false"}
                  aria-controls={`research-panel-${i}`}
                  tabIndex={isSelected ? 0 : -1}
                  data-research-tab={i}
                  className={`rw-tab ${isSelected ? "is-active" : ""}`}
                  onPointerEnter={event => {
                    if (event.pointerType !== "mouse" || event.buttons) return;
                    clearHover();
                    hoverTimer.current = window.setTimeout(() => activate(i), 110);
                  }}
                  onPointerLeave={clearHover}
                  onClick={() => { clearHover(); activate(i); }}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                >
                  {isSelected && (
                    <motion.span
                      layoutId={`rw-active-pill-${uid}`}
                      className="rw-tab-surface"
                      transition={reduced || change === "instant" ? INSTANT : SPRING.snappy}
                      aria-hidden="true"
                    />
                  )}
                  <span className="rw-tab-inner">
                    <span aria-hidden="true" className="figure-index"
                      dangerouslySetInnerHTML={{ __html: figures[i] }} />
                    <span className="tab-no tnum">{r.no}</span>
                    <span className="rw-tab-titles">
                      <strong>{r.title}</strong>
                      <small>{r.tagline}</small>
                    </span>
                    <span className="research-tab-arrow" aria-hidden="true">
                      →
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      <div className="research-panels"
        onTouchStart={event => {
          const t = event.touches[0];
          swipe.current = event.touches.length === 1 ? {x:t.clientX, y:t.clientY} : null;
        }}
        onTouchCancel={() => { swipe.current = null; }}
        onTouchEnd={event => {
          const start = swipe.current;
          swipe.current = null;
          if (!start || event.touches.length) return;
          const dx = event.changedTouches[0].clientX - start.x;
          const dy = event.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > Math.max(44, Math.abs(dy)*1.6)) activate(active + (dx < 0 ? 1 : -1));
        }}
      >
        {directions.map((r, i) => {
          const isCurrent = active === i;
          return (
            <article
              key={r.id}
              className="research-panel"
              id={`research-panel-${i}`}
              role="tabpanel"
              aria-labelledby={`research-tab-${i}`}
              hidden={!isCurrent}
              tabIndex={0}
            >
              {isCurrent && (
                <div
                  key={`panel-inner-${i}`}
                  className="research-panel-inner"
                >
                  <div className="research-art">
                    <ResearchDiagram3D index={i} active={isCurrent} instant={change === "instant"} />
                  </div>

                  <div className="research-panel-copy">
                    <div className="research-panel-top">
                      <span lang="en">{r.en}</span>
                      <div className="panel-step-cluster">
                        <span className="tnum">{r.no} / 07</span>
                        <div className="panel-mobile-stepper" aria-label="切换上下研究方向">
                          <button
                            type="button"
                            className="panel-step-btn"
                            aria-label="上一个研究方向"
                            onClick={() => activate(i - 1)}
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            className="panel-step-btn"
                            aria-label="下一个研究方向"
                            onClick={() => activate(i + 1)}
                          >
                            →
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="panel-title-lockup">
                      <span className="panel-num tnum" aria-hidden="true">
                        {r.no.slice(0, -1)}<span className="turn-digit">
                          <span className="turn-old">{directions[previous].no.slice(-1)}</span>
                          <span className="turn-new">{r.no.slice(-1)}</span>
                        </span>
                      </span>
                      <h3>{r.title}</h3>
                    </div>
                    <p className="figure-caption">{r.tagline}</p>
                    <p className="panel-desc">{r.desc}</p>
                    <ul className="tag-list research-panel-tags">
                      {r.tags.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                    <div className="panel-footer-row">
                      <a
                        className="link editorial-link"
                        href={
                          i === 1
                            ? "/research/brain-computer-interface"
                            : `/research#${r.id}`
                        }
                      >
                        {i === 1 ? "进入金牛湖脑机实验室" : "查看该方向研究详情"}{" "}
                        <span className="arrow" aria-hidden="true">
                          ↗
                        </span>
                      </a>
                      {i === 1 && (
                        <span className="panel-badge">课题组下属脑机实验平台</span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
