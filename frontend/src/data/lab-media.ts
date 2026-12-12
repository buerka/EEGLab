/**
 * Canonical provenance manifest for all 5 BCI Lab topics x 2 image variants (10 files).
 * Shared by homepage `LabTopicsShowcase.tsx` and inner `/research/[slug]` `DevicePlate.astro`
 * so the exact same asset never carries conflicting labels across pages (V4-11).
 *
 * Verified by direct pixel inspection of `frontend/public/images/research/*.webp`:
 * - `*-diagram.webp` (3:2): 3D-style hardware/system composition rendering (NOT a field photo)
 * - `*.webp` (1:1): line-drawn conceptual schematic diagram (NOT a field photo)
 * All 10 files originate from `buerka/EEGLab` (`upstream/main` `public/images/research/`).
 * Verified field/apparatus photographs live in `/achievements#gallery` (`gallery.toml`).
 */

export type LabPlateMode = "composition" | "concept";

export interface LabPlateVariant {
  mode: LabPlateMode;
  src: string;
  label: string;
  en: string;
  caption: string;
}

export const LAB_PLATE_MODES: { mode: LabPlateMode; label: string }[] = [
  { mode: "concept", label: "原理流程" },
  { mode: "composition", label: "系统构成" },
];

const TOPIC_DESCRIPTIONS: Record<string, { composition: string; concept: string }> = {
  diagnosis: {
    composition: "脑电帽、采集主机与分析终端系统构成",
    concept: "从脑电采集到波形监测与疾病辅助分析",
  },
  arm: {
    composition: "脑电采集设备与多关节机械臂闭环连接",
    concept: "解码脑电信号，驱动机械臂运动",
  },
  drone: {
    composition: "脑电采集设备、地面端与四旋翼飞行轨迹",
    concept: "通过运动想象信号控制无人机航迹",
  },
  hand: {
    composition: "脑电采集主机与仿生多指灵巧手协同抓握",
    concept: "将抓握意图映射为多指动作",
  },
  glove: {
    composition: "脑电采集主机与气动软体康复手套驱动",
    concept: "用脑电信号触发手套辅助训练",
  },
};

export function getLabPlateVariants(slug: string, title: string): LabPlateVariant[] {
  const desc = TOPIC_DESCRIPTIONS[slug] ?? {
    composition: `${title}系统构成`,
    concept: `${title}原理流程`,
  };
  return [
    {
      mode: "concept",
      src: `/images/research/${slug}.webp`,
      label: "原理流程",
      en: "CONCEPT DIAGRAM",
      caption: desc.concept,
    },
    {
      mode: "composition",
      src: `/images/research/${slug}-diagram.webp`,
      label: "系统构成",
      en: "SYSTEM RENDERING",
      caption: desc.composition,
    },
  ];
}
