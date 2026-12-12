import { useId, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { INSTANT, SPRING, useSafeReducedMotion } from "../../lib/motion";

export interface HonorItem {
  year: string;
  title: string;
  detail: string;
}

/**
 * Accordion for Academic Honors
 * Directly adapted from Motion Craft Lab `Demo09FaqAccordion` (MIT):
 * - Shared `layoutId` floating rounded surface glides effortlessly between items
 * - Hairline dividers gracefully hide around the active surface
 * - Interruptible grid expansion + chevron rotation
 */
export function HonorsAccordion({ items }: { items: HonorItem[] }) {
  const uid = useId();
  const reduced = useSafeReducedMotion();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIdx((prev) => (prev === idx ? null : idx));
  };

  return (
    <LayoutGroup id={`honors-${uid}`}>
      <div className="honors-accordion">
        {items.map((item, idx) => {
          const isOpen = openIdx === idx;
          const nextIsOpen = idx < items.length - 1 && openIdx === idx + 1;
          const showDivider = idx < items.length - 1 && !isOpen && !nextIsOpen;

          return (
            <div key={item.title} className="honor-acc-item">
              {isOpen && (
                <motion.div
                  layoutId={`honor-surface-${uid}`}
                  transition={reduced ? INSTANT : SPRING.smooth}
                  className="honor-acc-surface"
                  aria-hidden="true"
                />
              )}

              <div className="honor-acc-content">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${uid}-detail-${idx}`}
                  onClick={() => toggle(idx)}
                  className="honor-acc-trigger"
                >
                  <span className="honor-acc-year tnum">{item.year}</span>
                  <span className="honor-acc-title">{item.title}</span>
                  <motion.span
                    className={`honor-acc-chevron ${isOpen ? "is-open" : ""}`}
                    animate={reduced ? undefined : { rotate: isOpen ? 180 : 0 }}
                    transition={reduced ? INSTANT : SPRING.snappy}
                    aria-hidden="true"
                  >
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M4 6L8 10L12 6"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </motion.span>
                </button>

                <div
                  id={`${uid}-detail-${idx}`}
                  className="honor-panel"
                  aria-hidden={!isOpen}
                >
                  <div>
                    <p className="honor-acc-detail">{item.detail}</p>
                  </div>
                </div>
              </div>

              <div
                aria-hidden="true"
                className={`honor-acc-divider ${showDivider ? "is-visible" : ""}`}
              />
            </div>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
