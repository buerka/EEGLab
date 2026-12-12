import { useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useSafeReducedMotion } from "../../lib/motion";

export interface GalleryWallItem {
  src: string;
  label: string;
  tag: string;
}

interface ParallaxGalleryWallProps {
  rowA: GalleryWallItem[];
  rowB?: GalleryWallItem[];
}

/**
 * Scroll-Velocity Coupled Dual-Row Filmstrip (V4-14 Provenance Enriched)
 * Displays verified labels & categories from `gallery.toml` while preserving
 * smooth opposing parallax, hover pause, and WCAG 2.2.2 pause toggle.
 */
export function ParallaxGalleryWall({ rowA, rowB = [] }: ParallaxGalleryWallProps) {
  const reduced = useSafeReducedMotion();
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start end", "end start"],
  });

  const shiftA = useSpring(useTransform(scrollYProgress, [0, 1], [32, -88]), {
    stiffness: 180,
    damping: 30,
  });
  const shiftB = useSpring(useTransform(scrollYProgress, [0, 1], [-88, 32]), {
    stiffness: 180,
    damping: 30,
  });

  const loopA = reduced ? rowA : [...rowA, ...rowA];
  const loopB = reduced ? rowB : [...rowB, ...rowB];

  return (
    <div ref={wrapRef} className="parallax-wall-container">
      <div
        className={`image-wall is-live ${!reduced ? "is-looping" : ""} ${paused ? "is-paused" : ""}`}
        aria-label="科研现场、实验装置、合作协议与获奖图录"
      >
        <div className="wall-row">
          <motion.div
            className="wall-parallax-layer"
            style={reduced || paused ? undefined : { x: shiftA }}
          >
            <div className="wall-track">
              {loopA.map((item, i) => (
                <figure
                  key={`a-${i}`}
                  className="wall-frame"
                  title={item.tag ? `${item.tag} · ${item.label}` : item.label}
                  aria-hidden={i >= rowA.length ? "true" : undefined}
                >
                  <img
                    src={item.src}
                    alt={i >= rowA.length ? "" : item.label}
                    loading="lazy"
                    decoding="async"
                    height="224"
                  />
                  {item.tag && <figcaption className="wall-frame-tag">{item.tag}</figcaption>}
                </figure>
              ))}
            </div>
          </motion.div>
        </div>

        {rowB.length > 0 && <div className="wall-row reverse">
          <motion.div
            className="wall-parallax-layer"
            style={reduced || paused ? undefined : { x: shiftB }}
          >
            <div className="wall-track">
              {loopB.map((item, i) => (
                <figure
                  key={`b-${i}`}
                  className="wall-frame"
                  title={item.tag ? `${item.tag} · ${item.label}` : item.label}
                  aria-hidden={i >= rowB.length ? "true" : undefined}
                >
                  <img
                    src={item.src}
                    alt={i >= rowB.length ? "" : item.label}
                    loading="lazy"
                    decoding="async"
                    height="224"
                  />
                  {item.tag && <figcaption className="wall-frame-tag">{item.tag}</figcaption>}
                </figure>
              ))}
            </div>
          </motion.div>
        </div>}
      </div>

      <div className="wrap wall-controls">
        <p className="wall-controls-note">
          影像来自课题组与金牛湖脑机实验室公开归档。
        </p>
        {!reduced && (
          <button
            type="button"
            className="wall-toggle"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? "继续影像滚动" : "暂停影像滚动"}
          </button>
        )}
      </div>
    </div>
  );
}
