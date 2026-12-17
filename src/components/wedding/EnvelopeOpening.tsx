import {
  motion,
  animate,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useState, useEffect, useMemo, useRef } from "react";
import { wedding } from "@/lib/wedding";
import { useWedding } from "@/lib/wedding-context";
import { Sparkles, Ornament } from "./Decorations";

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
const START_P = -0.15; // Envelope 100% covered, butterfly just off bottom-left
const END_P = 1.3; // Butterfly + last stardust faded cleanly off top-right
const SWEEP_EASE: [number, number, number, number] = [0.32, 0.02, 0.68, 0.98];

// Flight path එකට 90° ලම්බකව, තවම පසු කර නැති (top-right) envelope කොටස පමණක් තබාගන්නා clip-path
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

// First-screen luxury envelope with diagonal Magic Butterfly reveal transition
export const EnvelopeOpening = ({ open, onComplete }: Props) => {
  const { lang, setLang } = useWedding();
  const [phase, setPhase] = useState<Phase>("idle");
  const [flapBehind, setFlapBehind] = useState(false);

  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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

  // open false -> true වෙනකොට විතරක් state reset කරන්න
  const prevOpenRef = useRef(open);
  useEffect(() => {
    if (open && !prevOpenRef.current) {
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
      if (flapTimerRef.current) clearTimeout(flapTimerRef.current);
      setPhase("idle");
      setFlapBehind(false);
      progress.set(START_P);
    }
    prevOpenRef.current = open;
  }, [open, progress]);

  // Screen size track කිරීම (mobile / desktop diagonal angle හරියටම ගණනය වෙන්න)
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
      if (flapTimerRef.current) clearTimeout(flapTimerRef.current);
    };
  }, []);

  // Butterfly flight animation
  useEffect(() => {
    if (phase !== "flying") return;

    progress.set(START_P);
    const controls = animate(progress, END_P, {
      duration: REVEAL_DURATION,
      ease: SWEEP_EASE,
      onComplete: () => {
        setPhase("done");
        onCompleteRef.current();
      },
    });

    return () => controls.stop();
  }, [phase, progress]);

  const isMobile = viewport.w < 768;
  // Open වුණාම flap එකේ උඩ කෙළවර card එක පිටිපස්සෙන් ලස්සනට පේන්න -115 / -175 කළා
  const letterMoveY = isMobile ? -115 : -175;
  const butterflySize =
    viewport.w >= 768 ? 256 : viewport.w >= 640 ? 208 : 176;
  const veilW = isMobile ? 160 : 256;
  const veilH = Math.ceil(Math.hypot(viewport.w, viewport.h) * 1.6);

  // Flight geometry angles (clockwise from straight UP)
  const butterflyAngle =
    (Math.atan2(viewport.w, viewport.h) * 180) / Math.PI;
  const veilAngle = butterflyAngle - 90;

  // Envelope layer clip-path (reveal edge sits 1.5% behind butterfly's center)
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
    setFlapBehind(false);

    // Flap එක 90° පහු කරන මොහොතේ (0.05s + 0.5s = 550ms) letter එකට පිටිපස්සට දාන්න
    flapTimerRef.current = setTimeout(() => {
      setFlapBehind(true);
    }, 550);

    // Envelope flap + letter animations play වුණාට පස්සෙ butterfly flight එක start කරන්න
    openTimerRef.current = setTimeout(() => {
      setPhase("flying");
    }, 2400);
  };

  if (phase === "done" || (!open && phase === "idle")) {
    return null;
  }

  const opening = phase === "opening" || phase === "flying";

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden pointer-events-none">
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

      {/* LAYER 1: Envelope Screen */}
      <motion.div
        style={{ clipPath: envelopeClipPath }}
        onClick={handleOpen}
        className={`absolute inset-0 z-10 grid place-items-center bg-gradient-radial overflow-hidden ${
          phase === "idle"
            ? "cursor-pointer pointer-events-auto"
            : "pointer-events-none"
        }`}
      >
        <Sparkles count={14} />

        {/* Floral corner accents */}
        <FloralCorner className="absolute top-0 left-0 w-40 md:w-64 text-primary/60" />
        <FloralCorner className="absolute top-0 right-0 w-40 md:w-64 text-primary/60 scale-x-[-1]" />
        <FloralCorner className="absolute bottom-0 left-0 w-40 md:w-64 text-primary/60 scale-y-[-1]" />
        <FloralCorner className="absolute bottom-0 right-0 w-40 md:w-64 text-primary/60 scale-x-[-1] scale-y-[-1]" />

        {/* Language toggle (envelope screen only) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setLang(lang === "en" ? "si" : "en");
          }}
          className="absolute top-5 right-5 px-3 py-1.5 rounded-full border border-primary/50 text-xs font-display tracking-widest hover:bg-primary/10 z-10 backdrop-blur-sm cursor-pointer"
        >
          {lang === "en" ? "සිංහල" : "English"}
        </button>

        <div className="relative flex flex-col items-center px-6 pointer-events-none">
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: opening ? 0 : 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="relative z-50 font-couple text-5xl md:text-6xl text-gold-gradient mb-12 tracking-wide text-center"
          >
            {lang === "en" ? "Two Hearts, One Journey" : "ශ්‍රී සුභ මංගලම්"}
          </motion.p>

          <div className="relative z-10">
            {/* Outer gold halo */}
            <motion.div
              aria-hidden
              className="absolute -inset-8 rounded-[2rem] pointer-events-none"
              animate={{
                boxShadow: [
                  "0 0 40px 0px hsl(42 90% 65% / 0.35)",
                  "0 0 80px 12px hsl(42 90% 70% / 0.55)",
                  "0 0 40px 0px hsl(42 90% 65% / 0.35)",
                ],
              }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
            />

            <div
              className="relative w-[300px] h-[200px] sm:w-[360px] sm:h-[240px] md:w-[460px] md:h-[300px] rounded-md shadow-elegant"
              style={{ background: "var(--gradient-gold)" }}
            >
              {/* Inner gold border frame */}
              <div className="absolute inset-2 rounded border border-primary-foreground/40 pointer-events-none z-[1]" />
              <div className="absolute inset-3 rounded-sm border border-primary-foreground/20 pointer-events-none z-[1]" />

              {/* Decorative corner flourishes (envelope body) */}
              <EnvelopeCorner className="absolute top-1.5 left-1.5 w-10 md:w-14 text-primary-foreground/70 z-[2]" />
              <EnvelopeCorner className="absolute top-1.5 right-1.5 w-10 md:w-14 text-primary-foreground/70 scale-x-[-1] z-[2]" />
              <EnvelopeCorner className="absolute bottom-1.5 left-1.5 w-10 md:w-14 text-primary-foreground/70 scale-y-[-1] z-[2]" />
              <EnvelopeCorner className="absolute bottom-1.5 right-1.5 w-10 md:w-14 text-primary-foreground/70 scale-x-[-1] scale-y-[-1] z-[2]" />

              {/* Subtle damask shimmer overlay */}
              <div
                className="absolute inset-0 opacity-30 mix-blend-overlay pointer-events-none z-[1] rounded-md"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 25% 25%, hsl(45 95% 85% / 0.6) 0%, transparent 35%), radial-gradient(circle at 75% 75%, hsl(45 95% 85% / 0.5) 0%, transparent 35%)",
                }}
              />

              {/* Letter inside */}
              <motion.div
                initial={{ y: 0, opacity: 0 }}
                animate={
                  opening ? { y: letterMoveY, opacity: 1 } : { y: 0, opacity: 0 }
                }
                transition={{ duration: 1.4, delay: 0.9, ease: [0.65, 0, 0.35, 1] }}
                className="absolute inset-3 z-10 bg-card rounded-sm shadow-card flex flex-col items-center justify-center text-center px-4 border border-primary/30"
              >
                <p className="font-display text-[10px] md:text-xs tracking-[0.3em] text-primary-deep mb-2">
                  {lang === "en" ? "WITH JOY" : "ආදරයෙන්"}
                </p>
                <p className="font-couple text-4xl md:text-6xl text-gold-gradient leading-none">
                  {wedding.bride.en} & {wedding.groom.en}
                </p>
                <p className="font-serif italic text-[11px] md:text-sm text-foreground/70 mt-2">
                  {lang === "en"
                    ? "request the honor of your presence"
                    : "ඔබගේ පැමිණීම අපේක්ෂා කරති"}
                </p>
              </motion.div>

              {/* Two-sided 3D Flap (උඩ පියන — front + open inner lining) */}
              <motion.div
                initial={{ rotateX: 0 }}
                animate={opening ? { rotateX: 180 } : { rotateX: 0 }}
                transition={{ duration: 1, delay: 0.05, ease: "easeInOut" }}
                style={{
                  transformOrigin: "top",
                  transformStyle: "preserve-3d",
                  transformPerspective: 1400,
                  zIndex: flapBehind ? 5 : 20,
                }}
                className="absolute inset-x-0 top-0 h-[70%] pointer-events-none"
              >
                {/* Front Face (closed outer gold lid) */}
                <div
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                  className="absolute inset-0"
                >
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="w-full h-full drop-shadow-[0_6px_10px_rgba(78,42,12,0.32)]"
                  >
                    <defs>
                      <linearGradient
                        id="flapOuterGold"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop offset="0%" stopColor="hsl(42 85% 62%)" />
                        <stop offset="55%" stopColor="hsl(35 80% 48%)" />
                        <stop offset="100%" stopColor="hsl(28 75% 32%)" />
                      </linearGradient>
                    </defs>
                    <polygon points="0,0 100,0 50,100" fill="url(#flapOuterGold)" />
                    <polyline
                      points="3,1.5 50,94 97,1.5"
                      fill="none"
                      stroke="hsl(45 95% 88% / 0.55)"
                      strokeWidth="1.2"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                  <div className="absolute left-1/2 top-[26%] -translate-x-1/2 font-script text-primary-foreground/80 text-xs md:text-sm tracking-widest whitespace-nowrap">
                    ✦ &nbsp; ✦ &nbsp; ✦
                  </div>
                </div>

                {/* Back Face (open inner satin-gold lining visible above envelope) */}
                <div
                  style={{
                    transform: "rotateX(180deg)",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                  className="absolute inset-0"
                >
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="w-full h-full drop-shadow-[0_-4px_10px_rgba(120,65,15,0.22)]"
                  >
                    <defs>
                      <linearGradient
                        id="flapInnerGold"
                        x1="0%"
                        y1="100%"
                        x2="0%"
                        y2="0%"
                      >
                        <stop offset="0%" stopColor="#B45309" />
                        <stop offset="40%" stopColor="#D97706" />
                        <stop offset="100%" stopColor="#FDE68A" />
                      </linearGradient>
                    </defs>
                    <polygon points="0,100 100,100 50,0" fill="url(#flapInnerGold)" />
                    <polyline
                      points="3,98.5 50,6 97,98.5"
                      fill="none"
                      stroke="rgba(255, 251, 235, 0.72)"
                      strokeWidth="1.2"
                      vectorEffect="non-scaling-stroke"
                    />
                    <line
                      x1="0"
                      y1="99.5"
                      x2="100"
                      y2="99.5"
                      stroke="rgba(120, 53, 15, 0.35)"
                      strokeWidth="1.5"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                  <div className="absolute left-1/2 top-[28%] -translate-x-1/2 font-script text-amber-950/50 text-xs md:text-sm tracking-widest">
                    ✦
                  </div>
                </div>
              </motion.div>

              {/* Wax seal */}
              <motion.div
                initial={{ scale: 1, opacity: 1 }}
                animate={
                  opening
                    ? { scale: 0, opacity: 0, rotate: 180 }
                    : { scale: 1, opacity: 1 }
                }
                transition={{ duration: 0.5 }}
                className="absolute left-1/2 top-[28%] -translate-x-1/2 w-16 h-16 md:w-20 md:h-20 rounded-full grid place-items-center z-30"
                style={{
                  background:
                    "radial-gradient(circle at 35% 30%, hsl(0 70% 55%), hsl(0 75% 38%) 55%, hsl(0 80% 22%) 100%)",
                  boxShadow:
                    "0 6px 16px hsl(0 70% 15% / 0.55), inset 0 2px 4px hsl(0 90% 80% / 0.5), inset 0 -3px 6px hsl(0 80% 10% / 0.4)",
                }}
              >
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background:
                      "repeating-conic-gradient(from 0deg, hsl(0 70% 35%) 0deg 8deg, transparent 8deg 16deg)",
                    mask: "radial-gradient(circle, transparent 60%, black 62%, black 100%)",
                    WebkitMask:
                      "radial-gradient(circle, transparent 60%, black 62%, black 100%)",
                    opacity: 0.7,
                  }}
                />
                <span className="relative font-script text-primary-foreground text-2xl md:text-3xl drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
                  {wedding.bride.en[0]}&{wedding.groom.en[0]}
                </span>
              </motion.div>
            </div>
          </div>

          <Ornament className="text-primary w-56 mt-8 mb-2 relative z-50 pointer-events-none" />

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: opening ? 0 : 1 }}
            transition={{ delay: 0.5 }}
            className="font-script py-2 px-2 text-3xl md:text-4xl text-gold-gradient text-center relative z-50 pointer-events-none"
          >
            {lang === "en" ? "You're Invited" : "ඔබට ආරාධනා"}
          </motion.p>

          {/* Highlighted Open Invitation Button */}
          {!opening && (
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: [1, 1.05, 1],
              }}
              transition={{
                opacity: { delay: 0.8, duration: 0.5 },
                y: { delay: 0.8, duration: 0.5 },
                scale: {
                  delay: 1.3,
                  repeat: Infinity,
                  duration: 2,
                  ease: "easeInOut",
                },
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleOpen();
              }}
              className="mt-6 inline-flex justify-center items-center gap-3 w-[85vw] max-w-[300px] md:w-auto md:px-10 py-4 rounded-full bg-gold-gradient text-primary-foreground font-display text-[13px] md:text-xs tracking-[0.2em] md:tracking-[0.3em] uppercase shadow-elegant hover:shadow-glow transition-all active:scale-95 shimmer relative z-50 border border-amber-300/40 pointer-events-auto"
            >
              {lang === "en" ? "Open Invitation" : "ආරාධනය විවෘත කරන්න"}
              <span>✦</span>
            </motion.button>
          )}

          {opening && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.6 }}
              className="font-script text-2xl text-primary mt-6 relative z-50 pointer-events-none"
            >
              {lang === "en"
                ? "Welcome to our story…"
                : "අපේ කතාවට සාදරයෙන් පිළිගනිමු…"}
            </motion.p>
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

const FloralCorner = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 200 200"
    className={className}
    aria-hidden
    fill="none"
    stroke="currentColor"
    strokeWidth="0.8"
  >
    <path d="M10 10 Q 60 30 90 80 Q 120 130 180 150" />
    <path d="M20 40 Q 50 60 70 110" />
    <circle cx="40" cy="20" r="3" fill="currentColor" />
    <circle cx="80" cy="60" r="2.5" fill="currentColor" />
    <circle cx="130" cy="120" r="3" fill="currentColor" />
    <path d="M55 55 q -8 -8 0 -16 q 8 8 0 16 z" fill="currentColor" opacity="0.4" />
    <path
      d="M110 100 q -10 -10 0 -20 q 10 10 0 20 z"
      fill="currentColor"
      opacity="0.4"
    />
  </svg>
);

const EnvelopeCorner = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 60 60"
    className={className}
    aria-hidden
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
  >
    <path d="M4 4 Q 20 8 28 22 Q 36 36 56 40" />
    <path d="M4 4 Q 14 18 18 32" />
    <circle cx="10" cy="10" r="1.5" fill="currentColor" />
    <circle cx="22" cy="20" r="1.2" fill="currentColor" />
    <path d="M30 14 q -4 -4 0 -8 q 4 4 0 8 z" fill="currentColor" opacity="0.6" />
  </svg>
);