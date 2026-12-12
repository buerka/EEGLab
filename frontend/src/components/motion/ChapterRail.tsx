import { goToSection } from "../../lib/home-wheel";
import { useEffect, useId, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { INSTANT, SPRING, useSafeReducedMotion } from "../../lib/motion";

export interface ChapterItem {
  id: string;
  label: string;
  dark?: boolean;
}

export function ChapterRail({ chapters }: { chapters: ChapterItem[] }) {
  const uid = useId();
  const reduced = useSafeReducedMotion();
  const [activeId, setActiveId] = useState(chapters[0]?.id ?? "hero");

  useEffect(() => {
    const sections = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!sections.length) return;

    let rafId: number | null = null;

    const updateActive = () => {
      rafId = null;
      const pivot = window.innerHeight * 0.38;
      let current = sections[0].id;
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= pivot) {
          current = sec.id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateActive);
      }
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [chapters]);

  const activeChapter = chapters.find((c) => c.id === activeId);
  const isOnDark = Boolean(activeChapter?.dark);

  const scrollToChapter = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    goToSection(el, Boolean(reduced));
  };

  return (
    <nav
      id="section-nav"
      aria-label="首页章节导航"
      className={`chapter-rail ${isOnDark ? "is-on-dark" : "is-on-light"}`}
    >
      <LayoutGroup id={`rail-${uid}`}>
        {chapters.map((ch) => {
          const isActive = ch.id === activeId;
          return (
            <button
              key={ch.id}
              type="button"
              className={`sn-dot ${isActive ? "active" : ""}`}
              data-target={ch.id}
              aria-current={isActive ? "location" : undefined}
              onClick={() => scrollToChapter(ch.id)}
            >
              <span className="sn-label">{ch.label}</span>
              <span className="sn-track" aria-hidden="true">
                {isActive && (
                  <motion.span
                    layoutId={`sn-indicator-${uid}`}
                    className="sn-indicator"
                    transition={reduced ? INSTANT : SPRING.snappy}
                  />
                )}
              </span>
            </button>
          );
        })}
      </LayoutGroup>
    </nav>
  );
}
