import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { SPRING, useSafeReducedMotion } from "../../lib/motion";

/**
 * V2 Hero Film Stage — Approved 405f7a9 tilted (-3deg) lab promo film elevated with:
 * 1) Pointer-reactive spring 3D tilt + subtle studio-glass specular sheen (Demo06 pattern)
 * 2) Scroll-linked cinema handoff: smoothly un-tilts (-3deg -> -0.6deg) with gentle
 *    parallax and scale settle as the visitor scrolls into the research overview.
 * 3) Preserves all playback, reduced-motion, offscreen pause, and ARIA contracts.
 */
export function HeroFilmStage() {
  const reduced = useSafeReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const cinemaRef = useRef<HTMLDialogElement>(null);
  const playerRef = useRef<HTMLVideoElement>(null);
  const userPausedRef = useRef(false);

  const [paused, setPaused] = useState(true);
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);

  // Scroll-linked subtle spatial dolly: un-tilts (-3deg -> 0deg) with gentle upward handoff
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end start"],
  });
  const scrollTiltZ = useSpring(useTransform(scrollYProgress, [0, 1], [-3, 0]), SPRING.gentle);
  const scrollYShift = useSpring(useTransform(scrollYProgress, [0, 1], [0, -34]), SPRING.gentle);
  const scrollScale = useSpring(useTransform(scrollYProgress, [0, 1], [1, 1.035]), SPRING.gentle);

  // Pointer-driven subtle 3D parallax + optical glass sheen
  const ptrX = useMotionValue(0);
  const ptrY = useMotionValue(0);
  const rotateY = useSpring(useTransform(ptrX, [-1, 1], [-3.8, 3.8]), SPRING.gentle);
  const rotateX = useSpring(useTransform(ptrY, [-1, 1], [2.8, -2.8]), SPRING.gentle);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    ptrX.set(Math.max(-1, Math.min(1, nx)));
    ptrY.set(Math.max(-1, Math.min(1, ny)));

    if (glareRef.current) {
      const gx = ((e.clientX - rect.left) / rect.width) * 100;
      const gy = ((e.clientY - rect.top) / rect.height) * 100;
      glareRef.current.style.setProperty("--gx", `${gx.toFixed(1)}%`);
      glareRef.current.style.setProperty("--gy", `${gy.toFixed(1)}%`);
      glareRef.current.style.setProperty("--g-op", "0.85");
    }
  };

  const handlePointerLeave = () => {
    ptrX.set(0);
    ptrY.set(0);
    if (glareRef.current) {
      glareRef.current.style.setProperty("--g-op", "0.28");
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncState = () => setPaused(video.paused);
    const handlePlaying = () => {
      setLive(true);
      setPaused(false);
    };
    const handleTimeUpdate = () => {
      if (progressRef.current && video.duration && Number.isFinite(video.duration)) {
        const fraction = video.currentTime / video.duration;
        progressRef.current.style.transform = `scaleX(${fraction})`;
      }
    };
    const handleFail = () => {
      setLive(false);
      setFailed(true);
      setPaused(true);
      video.poster = "/videos/promo-hero-poster-v1.webp";
    };
    const handleMotionChange = () => {
      if (motionQuery.matches) {
        video.pause();
        syncState();
      }
    };

    video.addEventListener("playing", handlePlaying);
    video.addEventListener("play", syncState);
    video.addEventListener("pause", syncState);
    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("error", handleFail);

    const sources = Array.from(video.querySelectorAll("source"));
    sources.forEach((s) => s.addEventListener("error", handleFail));
    motionQuery.addEventListener("change", handleMotionChange);

    if (motionQuery.matches) {
      video.pause();
      syncState();
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || cinemaRef.current?.open) {
          video.pause();
        } else if (!motionQuery.matches && !userPausedRef.current && !failed) {
          video.play().catch(syncState);
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(video);

    return () => {
      observer.disconnect();
      video.removeEventListener("playing", handlePlaying);
      video.removeEventListener("play", syncState);
      video.removeEventListener("pause", syncState);
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("error", handleFail);
      sources.forEach((s) => s.removeEventListener("error", handleFail));
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, [failed]);

  const openCinema = () => {
    const preview = videoRef.current;
    const dialog = cinemaRef.current;
    const player = playerRef.current;
    if (!preview || !dialog || !player || dialog.open) return;
    preview.pause();
    dialog.showModal();
    if (player.readyState === 0) {
      player.preload = "auto";
      player.load();
    }
    player.currentTime = preview.currentTime;
    if (!userPausedRef.current && !reduced) player.play().catch(() => setPaused(true));
    if (!reduced) animateCinema(false);
  };

  const animateCinema = (closing: boolean) => {
    const dialog = cinemaRef.current;
    const preview = videoRef.current;
    const player = playerRef.current;
    if (!dialog?.open || !player || !preview) return;
    if (reduced) {
      dialog.close();
      return;
    }
    const from = preview.getBoundingClientRect();
    const to = player.getBoundingClientRect();
    const dx = from.left + from.width / 2 - to.left - to.width / 2;
    const dy = from.top + from.height / 2 - to.top - to.height / 2;
    const animation = dialog.animate([
      { transform: `translate(${dx}px, ${dy}px) rotate(-3deg) scale(${from.width / to.width})` },
      { transform: "none" },
    ], {
      duration: closing ? 280 : 480,
      direction: closing ? "reverse" : "normal",
      easing: closing ? "cubic-bezier(.74,0,.78,.14)" : "cubic-bezier(.22,.86,.26,1)",
    });
    if (closing) animation.onfinish = () => dialog.close();
  };

  const returnToPreview = () => {
    const player = playerRef.current;
    const preview = videoRef.current;
    if (!player || !preview) return;
    const resume = !player.paused;
    player.pause();
    if (player.readyState >= 1) preview.currentTime = player.currentTime;
    userPausedRef.current = !resume;
    if (resume && !reduced) preview.play().catch(() => setPaused(true));
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video || failed) return;
    if (video.paused) {
      userPausedRef.current = false;
      video.play().catch(() => {
        if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
          setFailed(true);
        } else {
          setPaused(video.paused);
        }
      });
    } else {
      userPausedRef.current = true;
      video.pause();
    }
  };

  return (
    <div
      ref={stageRef}
      className="hero-science"
      aria-label="脑机接口实验影像与科研展示"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Perspective cinema container with approved -3deg tilt & scroll-linked settle */}
      <motion.div
        className="science-film-perspective"
        style={reduced ? undefined : { y: scrollYShift, scale: scrollScale }}
      >
        <motion.div
          className={`science-film ${live ? "film-live" : ""}`}
          style={
            reduced
              ? { rotate: -3 }
              : {
                  rotate: scrollTiltZ,
                  rotateX,
                  rotateY,
                  transformPerspective: 1200,
                }
          }
        >
          <div className="film-media-box">
            <video
              ref={videoRef}
              muted
              loop
              playsInline
              preload="metadata"
              poster="/videos/promo-hero-poster-v1.webp"
              data-hero-video
              aria-label="脑机实验室研究展示"
            >
              <source src="/videos/promo-hero-v1.mp4" type="video/mp4" />
            </video>
            <img
              className="film-poster"
              src="/videos/promo-hero-poster-v1.webp"
              alt=""
              aria-hidden="true"
              loading="eager"
            />
            <div className="film-shade" aria-hidden="true" />
            {/* Subtle optical glass sheen reacting to pointer */}
            <div ref={glareRef} className="film-specular" aria-hidden="true" />

            <button type="button" className="film-expand" disabled={failed}
              onClick={openCinema} aria-haspopup="dialog" aria-label="放大观看实验影像">
              <span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M2 6V2H6M10 2H14V6M14 10V14H10M6 14H2V10" />
                </svg>
                放大观看
              </span>
            </button>
            <motion.button
              className="film-pause"
              type="button"
              disabled={failed}
              aria-label={failed ? "实验视频暂不可用" : paused ? "播放实验视频" : "暂停实验视频"}
              aria-pressed={paused}
              data-video-toggle
              onClick={togglePlay}
              whileTap={reduced ? undefined : { scale: 0.92 }}
              transition={SPRING.tactile}
            >
              <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
            </motion.button>

            <span className="film-status" data-video-status role="status" hidden={!failed}>
              实验视频暂不可用，已保留静态影像
            </span>

            <div className="film-progress-track" aria-hidden="true">
              <span ref={progressRef} className="film-progress-fill" data-film-progress />
            </div>
          </div>

          <div className="film-caption">
            <div className="film-caption-copy">
              <div className="film-caption-eyebrow">
                <span className="film-caption-rule" aria-hidden="true" />
                <span>金牛湖脑机实验室 · 实验影像</span>
              </div>
            </div>
            <a
              href="/research/brain-computer-interface"
              className="film-corner-link"
              aria-label="了解脑机实验室"
            >
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </motion.div>
      </motion.div>
      <dialog ref={cinemaRef} className="film-cinema" aria-label="金牛湖脑机实验室实验影像"
        onClose={returnToPreview}
        onCancel={(event) => { event.preventDefault(); animateCinema(true); }}
        onClick={(event) => {
          if (event.target === event.currentTarget) animateCinema(true);
        }}>
        <video ref={playerRef} src="/videos/promo-hero-v1.mp4" preload="none"
          poster="/videos/promo-hero-poster-v1.webp" controls playsInline muted
          aria-label="脑机实验室研究展示" />
        <div className="cinema-caption">
          <span>金牛湖脑机实验室 · 实验影像</span>
          <button type="button" onClick={() => animateCinema(true)}>关闭 <span aria-hidden="true">×</span></button>
        </div>
      </dialog>
    </div>
  );
}
