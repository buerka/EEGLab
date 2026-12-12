import { useId, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { INSTANT, SPRING, useSafeReducedMotion } from "../../lib/motion";

export interface EditorialPaper {
  title: string;
  year: string;
  venue: string;
  direction: string;
  link: string;
  isNew?: boolean;
}

/**
 * Editorial Publication List with shared-element `layoutId` gliding hover rail.
 */
export function EditorialPaperList({ papers }: { papers: EditorialPaper[] }) {
  const uid = useId();
  const reduced = useSafeReducedMotion();
  const [pointed, setPointed] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const hovered = pointed ?? focused;

  return (
    <LayoutGroup id={`papers-${uid}`}>
      <div className="paper-spread">
        <ol
          className="paper-editorial-list"
          onMouseLeave={() => setPointed(null)}
        >
          {papers.map((p, i) => {
            const isHovered = hovered === i;
            return (
              <li
                key={p.title}
                className="paper-ed-item"
                onMouseEnter={() => setPointed(i)}
                onFocus={() => { setPointed(null); setFocused(i); }}
                onBlur={() => setFocused(null)}
              >
                {isHovered && (
                  <motion.div
                    layoutId={`paper-hover-rail-${uid}`}
                    className="paper-hover-bg"
                    transition={reduced ? INSTANT : SPRING.smooth}
                    aria-hidden="true"
                  />
                )}
                <a
                  href={p.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="paper-ed-link"
                >
                  <span className="paper-index tnum">0{i + 1}</span>
                  <span className="paper-body">
                    <span className="paper-venue">
                      {p.isNew && <b className="paper-new">最新</b>}
                      {p.venue} · {p.year}
                    </span>
                    <strong>{p.title}</strong>
                    <span className="paper-direction">{p.direction}</span>
                  </span>
                  <span className="paper-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </LayoutGroup>
  );
}
