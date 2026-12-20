import {
  motion,
  animate,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useState, useEffect, useMemo, useRef } from "react";
import { useWedding } from "@/lib/wedding-context";
import { Sparkles } from "./Decorations";
import openingMobileVideo from "@/assets/operning-mobile.mp4";
import openingDesktopVideo from "@/assets/operning-desktop.mp4";

interface Props {
  open: boolean;
  onComplete: () => void;
}

interface Viewport {
  w: number;
  h: number;
}

type Phase = "idle" | "opening" | "flying" | "done";

const REVEAL_DURATION = 3.5; // Bottom-left -> top-right flight duration (seconds)
const DOOR_OPEN_DELAY_MS = 2200; // දොර ඇරිලා butterfly එක පියාඹන්න පටන් ගන්න වෙලාව (ms)
const START_P = -0.15; // Screen 100% covered, butterfly just off bottom-left
const END_P = 1.3; // Butterfly + last stardust faded cleanly off top-right
const SWEEP_EASE: [number, number, number, number] = [0.32, 0.02, 0.68, 0.98];

// Flight path එකට 90° ලම්බකව, තවම පසු කර නැති (top-right) කොටස පමණක් තබාගන්නා clip-path
function getEnvelopeClipPath(p: number, w: number, h: number): string {
  if (w <= 0 || h <= 0) {
    return "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
  }

  const L = Math.hypot(w, h);
  const ux = w / L;
  const uy = -h / L; // bottom-left (0, h) -> top-right (w, 0)

  const sMin = (-h * h) / L;
  const c = sMin + p * L;

  const rect = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];

  // Keep half-plane where dot(P, u) >= c (not yet passed by butterfly)
  const output: { x: number; y: number }[] = [];
  for (let i = 0; i < rect.length; i++) {
    const curr = rect[i];
    const prev = rect[(i + rect.length - 1) % rect.length];
    const dCurr = curr.x * ux + curr.y * uy - c;
    const dPrev = prev.x * ux + prev.y * uy - c;
    const currIn = dCurr >= 0;
    const prevIn = dPrev >= 0;

    if (currIn !== prevIn) {
      const denom = dPrev - dCurr;
      if (Math.abs(denom) > 1e-6) {
        const t = dPrev / denom;
        output.push({
          x: prev.x + t * (curr.x - prev.x),
          y: prev.y + t * (curr.y - prev.y),
        });
      }
    }
    if (currIn) {
      output.push(curr);
    }
  }

  if (output.length < 3) {
    return "polygon(100% 0%, 100% 0%, 100% 0%)";
  }

  return `polygon(${output
    .map(
      (pt) =>
        `${((pt.x / w) * 100).toFixed(2)}% ${((pt.y / h) * 100).toFixed(2)}%`
    )
    .join(", ")})`;
}

// Luxury Wedding Door Video Opening with diagonal Magic Butterfly reveal transition
export const EnvelopeOpening = ({ open, onComplete }: Props) => {
  const { lang, setLang } = useWedding();
  const [phase, setPhase] = useState<Phase>("idle");

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [viewport, setViewport] = useState<Viewport>(() =>
    typeof window !== "undefined"
      ? { w: window.innerWidth, h: window.innerHeight }
      : { w: 1280, h: 720 }
  );
  const viewportRef = useRef<Viewport>(viewport);

  // Single MotionValue එකෙන් butterfly, clip-path, golden veil සහ stardust හතරම sync වෙනවා
  const progress = useMotionValue(START_P);

  const isMobile = viewport.w < 768;
  const videoSrc = isMobile ? openingMobileVideo : openingDesktopVideo;

  // open false -> true වෙනකොට විතරක් state & video reset කරන්න
  const prevOpenRef = useRef(open);
  useEffect(() => {
    if (open && !prevOpenRef.current) {
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
      setPhase("idle");
      progress.set(START_P);
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    }
    prevOpenRef.current = open;
  }, [open, progress]);

  // iOS Safari වල පළවෙනි frame එක (closed door) කළු නොවී පේන්න load කරලා 0.01s එකේ pause කර තබයි
  // (phase === "idle" වෙලාවට විතරක් run වෙන නිසා click කළාම sound එක ආයේ mute වෙන්නේ නැහැ)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || phase !== "idle") return;

    video.defaultMuted = true;
    video.muted = true;

    const handleLoadedData = () => {
      try {
        video.currentTime = 0.01;
        video.pause();
      } catch {
        // ignore seek errors
      }
    };

    video.addEventListener("loadeddata", handleLoadedData);
    return () => video.removeEventListener("loadeddata", handleLoadedData);
  }, [videoSrc, phase]);

  // Screen size track කිරීම (mobile / desktop video + diagonal angle හරියටම ගණනය වෙන්න)
  useEffect(() => {
    const updateSize = () => {
      const next = { w: window.innerWidth, h: window.innerHeight };
      viewportRef.current = next;
      setViewport(next);
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => {
      window.removeEventListener("resize", updateSize);
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
    };
  }, []);

  // Butterfly flight animation
  useEffect(() => {
    if (phase !== "flying") return;

    progress.set(START_P);
    let completedCalled = false;

    const controls = animate(progress, END_P, {
      duration: REVEAL_DURATION,
      ease: SWEEP_EASE,
      onUpdate: (latest) => {
        // Butterfly එක screen එකෙන් පිටවුණු ගමන්ම Navbar & AmbientEffects load කරන්න
        if (!completedCalled && latest >= 1.05) {
          completedCalled = true;
          onCompleteRef.current();
        }
      },
      onComplete: () => {
        if (!completedCalled) {
          completedCalled = true;
          onCompleteRef.current();
        }
        setPhase("done");
      },
    });

    return () => controls.stop();
  }, [phase, progress]);

  const butterflySize =
    viewport.w >= 768 ? 256 : viewport.w >= 640 ? 208 : 176;
  const veilW = isMobile ? 160 : 256;
  const veilH = Math.ceil(Math.hypot(viewport.w, viewport.h) * 1.6);

  // Flight geometry angles (clockwise from straight UP)
  const butterflyAngle =
    (Math.atan2(viewport.w, viewport.h) * 180) / Math.PI;
  const veilAngle = butterflyAngle - 90;

  // Video layer clip-path (reveal edge sits 1.5% behind butterfly's center)
  const envelopeClipPath = useTransform(progress, (p) =>
    getEnvelopeClipPath(p - 0.015, viewportRef.current.w, viewportRef.current.h)
  );

  // Butterfly coordinates
  const butterflyX = useTransform(progress, (p) => {
    const { w, h } = viewportRef.current;
    const L = Math.hypot(w, h) || 1;
    const size = w >= 768 ? 256 : w >= 640 ? 208 : 176;
    const perpX = h / L;
    const sway = Math.sin(p * Math.PI * 3) * (w < 768 ? 16 : 26);
    return p * w + perpX * sway - size / 2;
  });

  const butterflyY = useTransform(progress, (p) => {
    const { w, h } = viewportRef.current;
    const L = Math.hypot(w, h) || 1;
    const size = w >= 768 ? 256 : w >= 640 ? 208 : 176;
    const perpY = w / L;
    const sway = Math.sin(p * Math.PI * 3) * (w < 768 ? 16 : 26);
    return (1 - p) * h + perpY * sway - size / 2;
  });

  const butterflyOpacity = useTransform(
    progress,
    [START_P, -0.05, 1.02, 1.18],
    [0, 1, 1, 0]
  );

  const butterflyScale = useTransform(
    progress,
    [START_P, 0.25, 0.55, 0.85, 1.18],
    [0.88, 1.05, 1.12, 1.08, 0.9]
  );

  // Glowing golden curtain seam sitting right on the diagonal cut edge
  const seamX = useTransform(progress, (p) => {
    const { w } = viewportRef.current;
    const vw = w < 768 ? 160 : 256;
    return (p - 0.015) * w - vw / 2;
  });

  const seamY = useTransform(progress, (p) => {
    const { w, h } = viewportRef.current;
    const vh = Math.ceil(Math.hypot(w, h) * 1.6);
    return (1 - (p - 0.015)) * h - vh / 2;
  });

  const veilOpacity = useTransform(
    progress,
    [START_P, -0.02, 0.08, 0.92, 1.05],
    [0, 0, 0.92, 0.85, 0]
  );

  // Butterfly ගිය පාර දිගේ විසිරෙන magic stardust particles
  const dustParticles = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        triggerP: (i / 33) * 1.0,
        perpOffset: ((i % 7) - 3) * 14 + Math.sin(i * 1.9) * 10,
        driftX: -14 - (i % 5) * 6,
        driftY: 16 + (i % 4) * 8,
        size: i % 3 === 0 ? 12 : i % 2 === 0 ? 8 : 5,
        isStar: i % 3 === 0,
      })),
    []
  );

  const handleOpen = () => {
    if (phase !== "idle") return;
    setPhase("opening");

    // Door opening video එක sound එක්ක play කරන්න (Windows / iOS / Android safe)
    const video = videoRef.current;
    if (video) {
      video.muted = false;
      video.volume = 0.85;
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Sound එක්ක block වුණොත් fallback විදිහට muted play කරන්න
          video.muted = true;
          video.play().catch(() => {});
        });
      }
    }

    // දොර ඇරීගෙන යනකොටම Magic Butterfly flight එක start කරන්න
    openTimerRef.current = setTimeout(() => {
      setPhase("flying");
    }, DOOR_OPEN_DELAY_MS);
  };

  if (phase === "done" || (!open && phase === "idle")) {
    return null;
  }

  const opening = phase === "opening" || phase === "flying";

  return (
    <div className="fixed inset-0 z-[100] h-[100dvh] w-full overflow-hidden pointer-events-none">
      {/* Butterfly Wing Flap CSS Animation */}
      <style>{`
        @keyframes magicWingLeft {
          0%, 100% { transform: scaleX(1) rotate(0deg); }
          50% { transform: scaleX(0.24) rotate(-8deg); }
        }
        @keyframes magicWingRight {
          0%, 100% { transform: scaleX(1) rotate(0deg); }
          50% { transform: scaleX(0.24) rotate(8deg); }
        }
        .wing-flap-left {
          transform-box: view-box;
          transform-origin: 50px 50px;
          animation: magicWingLeft 0.24s ease-in-out infinite;
        }
        .wing-flap-right {
          transform-box: view-box;
          transform-origin: 50px 50px;
          animation: magicWingRight 0.24s ease-in-out infinite;
        }
      `}</style>

      {/* LAYER 1: Full-Screen Door Opening Video Screen */}
      <motion.div
        style={{ clipPath: envelopeClipPath }}
        onClick={handleOpen}
        className={`absolute inset-0 z-10 flex flex-col items-center justify-center overflow-hidden bg-[#f7f1e5] ${
          phase === "idle"
            ? "cursor-pointer pointer-events-auto"
            : "pointer-events-none"
        }`}
      >
        {/* Responsive Video (Mobile: 9:16, Desktop: 16:9) */}
        <video
          key={videoSrc}
          ref={videoRef}
          src={videoSrc}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          controlsList="nodownload noplaybackrate nofullscreen"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none transform-gpu"
        />

        {/* Button එක හොඳට පේන්න පහළින් සියුම් dark-gold gradient එකක් */}
        <div
          className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
            opening ? "opacity-0" : "opacity-100"
          }`}
          style={{
            background:
              "linear-gradient(to top, rgba(28, 18, 8, 0.58) 0%, rgba(28, 18, 8, 0.15) 35%, transparent 65%)",
          }}
        />

        <Sparkles count={12} />

        {/* Language Toggle */}
        {!opening && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setLang(lang === "en" ? "si" : "en");
            }}
            className="absolute top-5 right-5 px-4 py-1.5 rounded-full border border-amber-200/70 bg-black/30 text-amber-50 text-xs font-display tracking-widest hover:bg-black/50 z-30 backdrop-blur-md cursor-pointer pointer-events-auto transition-colors"
          >
            {lang === "en" ? "සිංහල" : "English"}
          </button>
        )}

        {/* Bottom Open the Door Action Area */}
       <div className="relative z-20 flex flex-col items-center px-4 pointer-events-none md:-translate-x-[2.5vw]">
          {!opening && (
            <motion.button
              initial={{ opacity: 0, y: 18 }}
              animate={{
                opacity: 1,
                y: 0,
                boxShadow: [
                  "0 8px 28px rgba(0,0,0,0.55), 0 0 18px rgba(217,170,99,0.28)",
                  "0 8px 32px rgba(0,0,0,0.65), 0 0 30px rgba(245,208,128,0.55)",
                  "0 8px 28px rgba(0,0,0,0.55), 0 0 18px rgba(217,170,99,0.28)",
                ],
              }}
              transition={{
                opacity: { delay: 0.3, duration: 0.6 },
                y: { delay: 0.3, duration: 0.6 },
                boxShadow: {
                  delay: 0.9,
                  repeat: Infinity,
                  duration: 2.6,
                  ease: "easeInOut",
                },
              }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={(e) => {
                e.stopPropagation();
                handleOpen();
              }}
              className="group relative inline-flex items-center justify-center gap-3 px-8 sm:px-10 py-3.5 rounded-full bg-[#24140a]/80 backdrop-blur-md border border-[#e5c17b]/75 text-[#fdf3dc] font-display text-xs sm:text-[13px] tracking-[0.26em] uppercase cursor-pointer pointer-events-auto overflow-hidden transition-colors hover:bg-[#2f1a0d]/90 hover:border-[#f6d992]"
            >
              {/* Inner delicate gold hairline border */}
              <span className="pointer-events-none absolute inset-[3px] rounded-full border border-[#e5c17b]/30" />

              {/* Subtle gold shimmer sweep */}
              <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-[#fde68a]/25 to-transparent" />

              {/* Left Sparkle */}
              <span className="text-[#e5c17b] text-xs">✦</span>

              {/* Button Text */}
              <span className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]">
                {lang === "en" ? "Open the Door" : "ඇතුළට පිවිසෙන්න"}
              </span>

              {/* Right Sparkle */}
              <span className="text-[#e5c17b] text-xs">✦</span>
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* LAYER 2: Glowing Golden Magic Veil */}
      <motion.div
        aria-hidden
        style={{
          width: veilW,
          height: veilH,
          x: seamX,
          y: seamY,
          rotate: veilAngle,
          opacity: veilOpacity,
          transformOrigin: "center center",
          background:
            "linear-gradient(90deg, transparent 0%, rgba(255, 224, 130, 0.28) 28%, rgba(255, 248, 220, 0.88) 50%, rgba(212, 175, 55, 0.36) 72%, transparent 100%)",
          filter: "blur(18px)",
        }}
        className="absolute top-0 left-0 z-20 pointer-events-none will-change-transform"
      />

      {/* LAYER 3: Magic Stardust Trail */}
      <div className="absolute inset-0 z-30 pointer-events-none">
        {dustParticles.map((p) => (
          <DustParticle
            key={p.id}
            progress={progress}
            viewport={viewport}
            {...p}
          />
        ))}
      </div>

      {/* LAYER 4: Larger Golden Magic Butterfly */}
      <motion.div
        aria-hidden
        style={{
          width: butterflySize,
          height: butterflySize,
          x: butterflyX,
          y: butterflyY,
          rotate: butterflyAngle,
          scale: butterflyScale,
          opacity: butterflyOpacity,
          transformOrigin: "center center",
        }}
        className="absolute top-0 left-0 z-40 pointer-events-none will-change-transform"
      >
        <div
          className="absolute -inset-4 rounded-full blur-2xl opacity-85"
          style={{
            background:
              "radial-gradient(circle, rgba(255, 245, 195, 0.95) 0%, rgba(245, 185, 66, 0.5) 45%, transparent 72%)",
          }}
        />
        <MagicButterflySVG className="relative w-full h-full drop-shadow-[0_0_22px_rgba(251,191,36,0.92)]" />
      </motion.div>
    </div>
  );
};

interface DustParticleProps {
  progress: MotionValue<number>;
  viewport: Viewport;
  triggerP: number;
  perpOffset: number;
  driftX: number;
  driftY: number;
  size: number;
  isStar: boolean;
}

const DustParticle = ({
  progress,
  viewport,
  triggerP,
  perpOffset,
  driftX,
  driftY,
  size,
  isStar,
}: DustParticleProps) => {
  const L = Math.hypot(viewport.w, viewport.h) || 1;
  const perpX = viewport.h / L;
  const perpY = viewport.w / L;
  const sway = Math.sin(triggerP * Math.PI * 3) * (viewport.w < 768 ? 16 : 26);

  const left = triggerP * viewport.w + perpX * (perpOffset + sway);
  const top = (1 - triggerP) * viewport.h + perpY * (perpOffset + sway);

  const opacity = useTransform(
    progress,
    [triggerP, triggerP + 0.04, triggerP + 0.16, triggerP + 0.3],
    [0, 1, 0.85, 0]
  );
  const scale = useTransform(
    progress,
    [triggerP, triggerP + 0.06, triggerP + 0.3],
    [0.25, 1.35, 0]
  );
  const x = useTransform(progress, [triggerP, triggerP + 0.3], [0, driftX]);
  const y = useTransform(progress, [triggerP, triggerP + 0.3], [0, driftY]);
  const rotate = useTransform(progress, [triggerP, triggerP + 0.3], [0, 150]);

  return (
    <motion.div
      style={{
        left,
        top,
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
        opacity,
        scale,
        x,
        y,
        rotate,
      }}
      className="absolute will-change-transform"
    >
      {isStar ? (
        <svg
          viewBox="0 0 24 24"
          className="w-full h-full text-amber-200 drop-shadow-[0_0_8px_rgba(251,191,36,0.95)]"
          fill="currentColor"
        >
          <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
        </svg>
      ) : (
        <div
          className="w-full h-full rounded-full"
          style={{
            background:
              "radial-gradient(circle, #fffbe6 0%, #fbbf24 55%, transparent 100%)",
            boxShadow: "0 0 10px 2px rgba(251, 191, 36, 0.75)",
          }}
        />
      )}
    </motion.div>
  );
};

// Custom Luxury Golden Magic Butterfly SVG
const MagicButterflySVG = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none">
    <defs>
      <linearGradient id="butterflyGoldMain" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFBEB" />
        <stop offset="32%" stopColor="#FDE047" />
        <stop offset="68%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#92400E" />
      </linearGradient>
      <linearGradient id="butterflyGoldSoft" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.95" />
        <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#FFF7ED" stopOpacity="0.95" />
      </linearGradient>
    </defs>

    {/* Left Wings */}
    <g className="wing-flap-left">
      <path
        d="M49 46 C36 22, 10 12, 7 30 C4 44, 24 52, 48 50 Z"
        fill="url(#butterflyGoldMain)"
        stroke="#FFFBEB"
        strokeWidth="0.9"
      />
      <path
        d="M48 52 C32 54, 14 66, 20 79 C26 90, 44 76, 49 58 Z"
        fill="url(#butterflyGoldSoft)"
        stroke="#FFFBEB"
        strokeWidth="0.8"
      />
      <path
        d="M46 47 Q29 36 12 31 M45 49 Q30 43 16 42 M46 56 Q33 65 24 75"
        stroke="#FFFBEB"
        strokeOpacity="0.45"
        strokeWidth="0.6"
        strokeLinecap="round"
      />
      <circle cx="21" cy="30" r="3.2" fill="#FFFBEB" opacity="0.88" />
      <circle cx="31" cy="38" r="2" fill="#FFFBEB" opacity="0.72" />
      <circle cx="15" cy="38" r="1.4" fill="#FFFBEB" opacity="0.7" />
      <circle cx="28" cy="69" r="2.4" fill="#FFFBEB" opacity="0.78" />
    </g>

    {/* Right Wings */}
    <g className="wing-flap-right">
      <path
        d="M51 46 C64 22, 90 12, 93 30 C96 44, 76 52, 52 50 Z"
        fill="url(#butterflyGoldMain)"
        stroke="#FFFBEB"
        strokeWidth="0.9"
      />
      <path
        d="M52 52 C68 54, 86 66, 80 79 C74 90, 56 76, 51 58 Z"
        fill="url(#butterflyGoldSoft)"
        stroke="#FFFBEB"
        strokeWidth="0.8"
      />
      <path
        d="M54 47 Q71 36 88 31 M55 49 Q70 43 84 42 M54 56 Q67 65 76 75"
        stroke="#FFFBEB"
        strokeOpacity="0.45"
        strokeWidth="0.6"
        strokeLinecap="round"
      />
      <circle cx="79" cy="30" r="3.2" fill="#FFFBEB" opacity="0.88" />
      <circle cx="69" cy="38" r="2" fill="#FFFBEB" opacity="0.72" />
      <circle cx="85" cy="38" r="1.4" fill="#FFFBEB" opacity="0.7" />
      <circle cx="72" cy="69" r="2.4" fill="#FFFBEB" opacity="0.78" />
    </g>

    {/* Butterfly Body & Antennae */}
    <ellipse cx="50" cy="52" rx="2.4" ry="15" fill="#78350F" />
    <ellipse cx="50" cy="49" rx="1.2" ry="10" fill="#FDE68A" opacity="0.75" />
    <circle cx="50" cy="35" r="2.7" fill="#92400E" />
    <path
      d="M49 34 Q43 24 38 22"
      stroke="#FDE68A"
      strokeWidth="1.05"
      strokeLinecap="round"
    />
    <path
      d="M51 34 Q57 24 62 22"
      stroke="#FDE68A"
      strokeWidth="1.05"
      strokeLinecap="round"
    />
    <circle cx="38" cy="22" r="1.3" fill="#FFFBEB" />
    <circle cx="62" cy="22" r="1.3" fill="#FFFBEB" />
  </svg>
);