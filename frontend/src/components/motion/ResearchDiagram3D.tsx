import { useRef } from "react";
import { motion, useInView, useMotionValue, useSpring, useTransform } from "motion/react";
import { EASE_OUT, INSTANT, SPRING, useSafeReducedMotion } from "../../lib/motion";

/**
 * V5.3 Exact-Geometry 7 Scientific Schematics (V4-09 Verified)
 * Faithfully preserves EVERY node, line, path, tick, and radius from the canonical
 * Yan Ying Research Group source (`reference/original/js/script.js` RESEARCH_VISUALS[0..6]
 * and checked-in `frontend/src/data/research-visuals.json`), rendered inside a calm
 * transparent interactive viewport.
 *
 * Strictly zero fabricated measurements, frequencies, or data units.
 */

interface ResearchDiagram3DProps {
  index: number;
  active?: boolean;
  instant?: boolean;
}

export const SCHEMATIC_META = [
  {
    code: "01 · 系统网络与异常点",
    badge: "网络拓扑 · 异常定位",
    ariaLabel: "复杂系统故障诊断概念示意图：系统节点网络与异常脉冲点",
  },
  {
    code: "02 · 三通道脑电波与神经信号",
    badge: "脑电波形 · 神经解码",
    ariaLabel: "脑机接口概念示意图：三通道脑电波形与神经激活端点",
  },
  {
    code: "03 · 历史实线、预测段与雨丝",
    badge: "历史走势 · 未来预测",
    ariaLabel: "功率负荷与降水预测概念示意图：历史折线、预测段走势与雨丝",
  },
  {
    code: "04 · 信源向外多级扩散拓扑",
    badge: "信源节点 · 传播扩散",
    ariaLabel: "舆情分析概念示意图：中心信源向多级节点传播扩散拓扑",
  },
  {
    code: "05 · 阶梯下降路径与时间刻度",
    badge: "阶梯寻优 · 可行路径",
    ariaLabel: "优化算法概念示意图：时间轴刻度与阶梯寻优可行路径",
  },
  {
    code: "06 · 芯片封装、引脚阵列与核心",
    badge: "芯片封装 · 引脚阵列",
    ariaLabel: "单片机与FPGA概念示意图：芯片外框、内核封装与四周引脚阵列",
  },
  {
    code: "07 · 四旋翼骨架与旋翼环",
    badge: "四旋翼骨架 · 自主控制",
    ariaLabel: "机器人与无人机概念示意图：四旋翼中心骨架与四组旋翼环",
  },
];

export function ResearchDiagram3D({ index, active = true, instant = false }: ResearchDiagram3DProps) {
  const reduceMotion = useSafeReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const visible = useInView(stageRef);
  const reduced = instant || reduceMotion || !active || !visible;
  const glowRef = useRef<HTMLDivElement | null>(null);

  const ptrX = useMotionValue(0);
  const ptrY = useMotionValue(0);
  const rotY = useSpring(useTransform(ptrX, [-1, 1], [-7, 7]), SPRING.gentle);
  const rotX = useSpring(useTransform(ptrY, [-1, 1], [5, -5]), SPRING.gentle);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    ptrX.set(Math.max(-1, Math.min(1, nx)));
    ptrY.set(Math.max(-1, Math.min(1, ny)));

    if (glowRef.current) {
      const gx = ((e.clientX - rect.left) / rect.width) * 100;
      const gy = ((e.clientY - rect.top) / rect.height) * 100;
      glowRef.current.style.setProperty("--ox", `${gx.toFixed(1)}%`);
      glowRef.current.style.setProperty("--oy", `${gy.toFixed(1)}%`);
      glowRef.current.style.setProperty("--o-op", "0.95");
    }
  };

  const handlePointerLeave = () => {
    ptrX.set(0);
    ptrY.set(0);
    if (glowRef.current) {
      glowRef.current.style.setProperty("--o-op", "0.4");
    }
  };

  const drawTransition = (delay = 0, duration = 0.7) =>
    reduced
      ? INSTANT
      : {
          pathLength: { duration: Math.min(duration, 0.62), delay: delay * 0.72, ease: EASE_OUT },
          opacity: { duration: 0.16, delay: delay * 0.72, ease: EASE_OUT },
        };

  const dotTransition = (delay = 0) =>
    reduced
      ? INSTANT
      : {
          scale: { ...SPRING.snappy, delay: delay * 0.72 },
          opacity: { duration: 0.15, delay: delay * 0.72 },
        };

  /**
   * Exact coordinate parity with `reference/original/js/script.js` RESEARCH_VISUALS[0..6]
   * and `frontend/src/data/research-visuals.json`.
   */
  const renderSchematic = (dir: number, isShadow = false) => {
    const strokeMain = isShadow ? "rgba(246,245,240,0.12)" : "#494949";
    const strokeDim = isShadow ? "rgba(182,196,190,0.09)" : "#a5a5a5";
    const strokeAccent = isShadow ? "rgba(217,119,87,0.18)" : "#202020";
    const strokeWarm = isShadow ? "rgba(209,219,214,0.14)" : "#797979";

    const drawProps = (delay = 0, dur = 0.68) =>
      isShadow || reduced
        ? { initial: false }
        : {
            initial: { pathLength: 0.04, opacity: 0.2 },
            animate: { pathLength: 1, opacity: 1 },
            transition: drawTransition(delay, dur),
          };

    switch (dir) {
      case 0:
        /* 01 复杂系统故障诊断：exact 6 edges + 4 nodes + (128,120) anomaly (r=6, ring r=12) */
        return (
          <g>
            <motion.line x1="40" y1="48" x2="96" y2="36" stroke={strokeDim} strokeWidth="1.45" {...drawProps(0.02, 0.45)} />
            <motion.line x1="96" y1="36" x2="150" y2="60" stroke={strokeDim} strokeWidth="1.45" {...drawProps(0.06, 0.45)} />
            <motion.line x1="40" y1="48" x2="70" y2="104" stroke={strokeDim} strokeWidth="1.45" {...drawProps(0.08, 0.45)} />
            <motion.line x1="70" y1="104" x2="128" y2="120" stroke={strokeDim} strokeWidth="1.45" {...drawProps(0.12, 0.45)} />
            <motion.line x1="96" y1="36" x2="70" y2="104" stroke={strokeDim} strokeWidth="1.35" {...drawProps(0.15, 0.45)} />
            <motion.line x1="150" y1="60" x2="128" y2="120" stroke={strokeMain} strokeWidth="2.1" {...drawProps(0.18, 0.54)} />
            {!isShadow && (
              <>
                <motion.circle cx="40" cy="48" r="3.5" fill={strokeMain} initial={reduced ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={dotTransition(0.18)} />
                <motion.circle cx="96" cy="36" r="3.5" fill={strokeMain} initial={reduced ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={dotTransition(0.22)} />
                <motion.circle cx="70" cy="104" r="3.5" fill={strokeMain} initial={reduced ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={dotTransition(0.26)} />
                <motion.circle cx="150" cy="60" r="3.5" fill={strokeWarm} initial={reduced ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={dotTransition(0.3)} />
                <g transform="translate(128 120)">
                  <motion.circle
                    cx="0"
                    cy="0"
                    r="12"
                    fill="none"
                    stroke={strokeAccent}
                    strokeWidth="1.15"
                    animate={reduced ? undefined : { scale: [0.82, 1.5, 0.82], opacity: [0.75, 0.08, 0.75] }}
                    transition={reduced ? undefined : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                    style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  />
                  <motion.circle
                    cx="0"
                    cy="0"
                    r="6"
                    fill={strokeAccent}
                    animate={reduced ? undefined : { scale: [1, 1.15, 1] }}
                    transition={reduced ? undefined : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                    style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  />
                </g>
              </>
            )}
          </g>
        );

      case 1:
        /* 02 脑机接口：exact 3 EEG wave paths + (180,90) neural activation node (r=3.5) */
        return (
          <g>
            <motion.path
              d="M20 50 q 12 -22 24 0 t 24 0 q 10 26 22 -8 t 26 6 q 14 -20 26 2 t 22 0"
              stroke={strokeDim}
              strokeWidth="1.4"
              fill="none"
              strokeLinecap="round"
              {...drawProps(0.03, 0.7)}
            />
            <motion.path
              d="M20 90 q 10 -28 22 4 t 24 -10 q 12 30 24 -4 t 24 8 q 12 -18 24 0 t 18 2"
              stroke={strokeMain}
              strokeWidth="2.15"
              fill="none"
              strokeLinecap="round"
              {...drawProps(0.1, 0.76)}
            />
            <motion.path
              d="M20 128 q 14 -16 26 2 t 22 -4 q 12 20 24 -2 t 24 4 q 12 -14 24 2 t 16 0"
              stroke={strokeDim}
              strokeWidth="1.4"
              fill="none"
              strokeLinecap="round"
              {...drawProps(0.16, 0.7)}
            />
            {!isShadow && (
              <g transform="translate(180 90)">
                <motion.circle
                  cx="0"
                  cy="0"
                  r="10"
                  fill="none"
                  stroke={strokeAccent}
                  strokeWidth="1.1"
                  animate={reduced ? undefined : { scale: [0.82, 1.48, 0.82], opacity: [0.7, 0.08, 0.7] }}
                  transition={reduced ? undefined : { duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
                <circle cx="0" cy="0" r="3.5" fill={strokeAccent} />
              </g>
            )}
          </g>
        );

      case 2:
        /* 03 发电功率/电力负荷/降水预测：exact baseline + 3 rain streaks + history + forecast + 3 dots */
        return (
          <g>
            <line x1="22" y1="132" x2="184" y2="132" stroke={strokeDim} strokeWidth="1.2" />
            <motion.g
              animate={reduced || isShadow ? undefined : { y: [0, 3.5, 0], opacity: [0.5, 0.95, 0.5] }}
              transition={reduced ? undefined : { duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <line x1="60" y1="42" x2="55" y2="56" stroke={strokeWarm} strokeWidth="1.4" strokeLinecap="round" />
              <line x1="86" y1="36" x2="81" y2="50" stroke={strokeWarm} strokeWidth="1.4" strokeLinecap="round" />
              <line x1="112" y1="46" x2="107" y2="60" stroke={strokeWarm} strokeWidth="1.4" strokeLinecap="round" />
            </motion.g>
            <motion.path d="M26 106 L 54 94 L 82 102 L 106 80" stroke={strokeDim} strokeWidth="1.75" fill="none" strokeLinejoin="round" {...drawProps(0.04, 0.5)} />
            <motion.path d="M106 80 L 134 88 L 160 58 L 182 66" stroke={strokeMain} strokeWidth="2.15" strokeDasharray="5 3.5" fill="none" strokeLinejoin="round" {...drawProps(0.24, 0.6)} />
            {!isShadow && (
              <>
                <circle cx="54" cy="94" r="3" fill={strokeMain} />
                <circle cx="106" cy="80" r="3.5" fill={strokeWarm} />
                <g transform="translate(182 66)">
                  <motion.circle
                    cx="0"
                    cy="0"
                    r="10"
                    fill="none"
                    stroke={strokeAccent}
                    strokeWidth="1.1"
                    animate={reduced ? undefined : { scale: [0.85, 1.45, 0.85], opacity: [0.65, 0.08, 0.65] }}
                    transition={reduced ? undefined : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                    style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  />
                  <circle cx="0" cy="0" r="4.5" fill={strokeAccent} />
                </g>
              </>
            )}
          </g>
        );

      case 3:
        /* 04 舆情分析：exact 5 diffusion edges + source (68,82,r=6,ring r=13) + 3 mid + 2 leaf nodes */
        return (
          <g>
            <motion.line x1="68" y1="82" x2="128" y2="42" stroke={strokeMain} strokeWidth="2" {...drawProps(0.04, 0.45)} />
            <motion.line x1="68" y1="82" x2="140" y2="76" stroke={strokeDim} strokeWidth="1.5" {...drawProps(0.1, 0.45)} />
            <motion.line x1="68" y1="82" x2="126" y2="122" stroke={strokeDim} strokeWidth="1.5" {...drawProps(0.14, 0.45)} />
            <motion.line x1="128" y1="42" x2="172" y2="56" stroke={strokeDim} strokeWidth="1.4" {...drawProps(0.24, 0.4)} />
            <motion.line x1="126" y1="122" x2="170" y2="110" stroke={strokeDim} strokeWidth="1.4" {...drawProps(0.28, 0.4)} />
            {!isShadow && (
              <>
                <g transform="translate(68 82)">
                  <motion.circle
                    cx="0"
                    cy="0"
                    r="13"
                    fill="none"
                    stroke={strokeAccent}
                    strokeWidth="1.15"
                    animate={reduced ? undefined : { scale: [0.82, 1.5, 0.82], opacity: [0.7, 0.06, 0.7] }}
                    transition={reduced ? undefined : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                    style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  />
                  <circle cx="0" cy="0" r="6" fill={strokeAccent} />
                </g>
                <motion.circle cx="128" cy="42" r="3" fill={strokeMain} initial={reduced ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={dotTransition(0.22)} />
                <motion.circle cx="140" cy="76" r="3" fill={strokeMain} initial={reduced ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={dotTransition(0.26)} />
                <motion.circle cx="126" cy="122" r="3" fill={strokeMain} initial={reduced ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={dotTransition(0.3)} />
                <motion.circle cx="172" cy="56" r="2.8" fill={strokeAccent} initial={reduced ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={dotTransition(0.38)} />
                <motion.circle cx="170" cy="110" r="2.8" fill={strokeAccent} initial={reduced ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={dotTransition(0.42)} />
              </>
            )}
          </g>
        );

      case 4:
        /* 05 优化算法：exact timeline + 4 ticks (32,76,120,164) + stair path + 4 exact nodes */
        return (
          <g>
            <line x1="20" y1="130" x2="184" y2="130" stroke={strokeDim} strokeWidth="1.2" />
            {[32, 76, 120, 164].map((x) => (
              <line key={x} x1={x} y1="126" x2={x} y2="134" stroke={strokeDim} strokeWidth="1.2" />
            ))}
            <motion.path
              d="M28 96 L 64 96 L 64 64 L 112 64 L 112 36 L 172 36"
              stroke={strokeMain}
              strokeWidth="2.15"
              fill="none"
              strokeLinejoin="round"
              {...drawProps(0.05, 0.76)}
            />
            {!isShadow && (
              <>
                <motion.circle cx="28" cy="96" r="3.5" fill={strokeWarm} initial={reduced ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={dotTransition(0.12)} />
                <motion.circle cx="64" cy="64" r="3.5" fill={strokeMain} initial={reduced ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={dotTransition(0.28)} />
                <motion.circle cx="112" cy="36" r="3.5" fill={strokeMain} initial={reduced ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={dotTransition(0.44)} />
                <g transform="translate(172 36)">
                  <motion.circle
                    cx="0"
                    cy="0"
                    r="10"
                    fill="none"
                    stroke={strokeAccent}
                    strokeWidth="1.15"
                    animate={reduced ? undefined : { scale: [0.82, 1.45, 0.82], opacity: [0.68, 0.08, 0.68] }}
                    transition={reduced ? undefined : { duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
                    style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  />
                  <circle cx="0" cy="0" r="4.5" fill={strokeAccent} />
                </g>
              </>
            )}
          </g>
        );

      case 5:
        /* 06 单片机 / FPGA：exact package (68,50,64x60) + die (84,66,32x28) + exact 10 pins + core (100,80,r=3.6) */
        return (
          <g>
            <motion.rect x="68" y="50" width="64" height="60" rx="4" stroke={strokeMain} strokeWidth="2" fill="none" {...drawProps(0.04, 0.62)} />
            <motion.rect x="84" y="66" width="32" height="28" rx="2" stroke={strokeWarm} strokeWidth="1.4" fill="none" {...drawProps(0.16, 0.54)} />
            {[62, 80, 98].map((y) => (
              <g key={y}>
                <line x1="60" y1={y} x2="68" y2={y} stroke={strokeDim} strokeWidth="1.5" strokeLinecap="round" />
                <line x1="132" y1={y} x2="140" y2={y} stroke={strokeDim} strokeWidth="1.5" strokeLinecap="round" />
              </g>
            ))}
            {[86, 114].map((x) => (
              <g key={x}>
                <line x1={x} y1="42" x2={x} y2="50" stroke={strokeDim} strokeWidth="1.5" strokeLinecap="round" />
                <line x1={x} y1="110" x2={x} y2="118" stroke={strokeDim} strokeWidth="1.5" strokeLinecap="round" />
              </g>
            ))}
            {!isShadow && (
              <g transform="translate(100 80)">
                <motion.circle
                  cx="0"
                  cy="0"
                  r="9"
                  fill="none"
                  stroke={strokeAccent}
                  strokeWidth="1.15"
                  animate={reduced ? undefined : { scale: [0.82, 1.45, 0.82], opacity: [0.68, 0.08, 0.68] }}
                  transition={reduced ? undefined : { duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
                <circle cx="0" cy="0" r="3.6" fill={strokeAccent} />
              </g>
            )}
          </g>
        );

      default:
        /* 07 机器人 / 无人机：exact 4 radial arms from (100,80) + 4 rotor rings (r=12) + 4 dots (r=2.6) + center (r=4.6) */
        return (
          <g>
            <motion.line x1="100" y1="80" x2="58" y2="48" stroke={strokeMain} strokeWidth="2.05" {...drawProps(0.04, 0.45)} />
            <motion.line x1="100" y1="80" x2="142" y2="48" stroke={strokeMain} strokeWidth="2.05" {...drawProps(0.08, 0.45)} />
            <motion.line x1="100" y1="80" x2="58" y2="112" stroke={strokeMain} strokeWidth="2.05" {...drawProps(0.12, 0.45)} />
            <motion.line x1="100" y1="80" x2="142" y2="112" stroke={strokeMain} strokeWidth="2.05" {...drawProps(0.16, 0.45)} />
            {[
              [58, 48],
              [142, 48],
              [58, 112],
              [142, 112],
            ].map(([cx, cy], idx) => (
              <g key={`${cx}-${cy}`} transform={`translate(${cx} ${cy})`}>
                <motion.circle
                  cx="0"
                  cy="0"
                  r="12"
                  fill="none"
                  stroke={strokeWarm}
                  strokeWidth="1.35"
                  strokeDasharray="14 5"
                  animate={reduced || isShadow ? undefined : { rotate: idx % 2 === 0 ? 360 : -360 }}
                  transition={reduced ? undefined : { duration: 7.2, repeat: Infinity, ease: "linear" }}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
                {!isShadow && <circle cx="0" cy="0" r="2.6" fill={strokeMain} />}
              </g>
            ))}
            {!isShadow && (
              <g transform="translate(100 80)">
                <motion.circle
                  cx="0"
                  cy="0"
                  r="10"
                  fill="none"
                  stroke={strokeAccent}
                  strokeWidth="1.1"
                  animate={reduced ? undefined : { scale: [0.85, 1.4, 0.85], opacity: [0.65, 0.1, 0.65] }}
                  transition={reduced ? undefined : { duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
                <circle cx="0" cy="0" r="4.6" fill={strokeAccent} />
              </g>
            )}
          </g>
        );
    }
  };

  const inst = SCHEMATIC_META[index % SCHEMATIC_META.length];

  return (
    <div
      ref={stageRef}
      className="optical-instrument-stage"
      data-schematic-index={index % 7}
      data-schematic-source="reference/original/js/script.js"
      data-schematic-kind="conceptual"
      role="img"
      aria-label={inst.ariaLabel}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div ref={glowRef} className="optical-instrument-glow" aria-hidden="true" />

      <div className="optical-instrument-hud" aria-hidden="true">
        <span>{inst.badge}</span>
      </div>

      {/* True CSS 3D preserve-3d layered scene */}
      <div className="optical-3d-viewport" aria-hidden="true">
        <motion.div
          // Unmount looping SVG animations on exit, retaining a static diagram.
          key={reduced ? "static" : "animated"}
          className="optical-3d-rig"
          style={
            reduced
              ? undefined
              : {
                  rotateX: rotX,
                  rotateY: rotY,
                  transformStyle: "preserve-3d",
                }
          }
        >
          {/* Layer Z = -22px : Corner registration marks + projected shadow silhouette */}
          <div className="optical-layer optical-layer-back">
            <svg className="diagram-3d-svg" viewBox="0 0 200 160" fill="none">
              <g opacity="0.24">
                <line x1="12" y1="146" x2="188" y2="146" stroke="rgba(246,245,240,0.42)" strokeWidth="0.7" />
                <line x1="12" y1="18" x2="22" y2="18" stroke="rgba(246,245,240,0.52)" strokeWidth="0.85" />
                <line x1="12" y1="18" x2="12" y2="28" stroke="rgba(246,245,240,0.52)" strokeWidth="0.85" />
                <line x1="188" y1="18" x2="178" y2="18" stroke="rgba(246,245,240,0.52)" strokeWidth="0.85" />
                <line x1="188" y1="18" x2="188" y2="28" stroke="rgba(246,245,240,0.52)" strokeWidth="0.85" />
              </g>
              <g transform="translate(6 8)">{renderSchematic(index % 7, true)}</g>
            </svg>
          </div>

          {/* Layer Z = 0px : Exact-geometry primary vector schematic */}
          <div className="optical-layer optical-layer-mid">
            <svg className="diagram-3d-svg" viewBox="0 0 200 160" fill="none">
              {renderSchematic(index % 7, false)}
            </svg>
          </div>

          {/* Layer Z = +24px : Concise Chinese semantic legend badge */}
          <div className="optical-layer optical-layer-front">
            <span className="optical-float-pill">
              <i className="optical-pill-dot" />
              {inst.badge}
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
