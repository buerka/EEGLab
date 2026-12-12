import { useState } from "react";
import { motion } from "motion/react";
import { INSTANT, SPRING, useSafeReducedMotion } from "../../lib/motion";

export interface TeamPreviewMember {
  name: string;
  stage: string;
  photo?: string;
}

/**
 * Editorial Team Contact Sheet on Gallery Alabaster Surface
 * - Natural unfiltered portraits (`filter: none` preserved)
 * - V5-02 accessible focus motion: hovered/focused member smoothly elevates with spring
 *   physics and portrait frame emphasis; sibling portrait images subtly soften while ALL
 *   member names and stage labels stay strictly at opacity: 1 (>= 6.5:1 WCAG AA/AAA).
 */
export function TeamGallery({ members }: { members: TeamPreviewMember[] }) {
  const reduced = useSafeReducedMotion();
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);

  return (
    <ul
      className="team-contact-sheet"
      onMouseLeave={() => setFocusedIdx(null)}
    >
      {members.map((m, i) => {
        const isFocused = focusedIdx === i;
        const isSibling = focusedIdx !== null && focusedIdx !== i;
        return (
          <motion.li
            key={m.name}
            className="team-gallery-item"
            onMouseEnter={() => setFocusedIdx(i)}
            onFocus={() => setFocusedIdx(i)}
            onBlur={() => setFocusedIdx(null)}
            animate={
              reduced
                ? undefined
                : {
                    y: isFocused ? -5 : 0,
                  }
            }
            transition={reduced ? INSTANT : SPRING.smooth}
          >
            <a href="/team" className="team-gallery-link">
              <span className={`portrait ${isFocused ? "is-focused" : ""} ${isSibling ? "is-receded" : ""}`}>
                {m.photo && (
                  <img
                    src={m.photo}
                    alt={m.name}
                    width="180"
                    height="225"
                    loading="lazy"
                  />
                )}
              </span>
              <span className="team-member-meta">
                <strong>{m.name}</strong>
                <small>{m.stage}</small>
              </span>
            </a>
          </motion.li>
        );
      })}
    </ul>
  );
}
