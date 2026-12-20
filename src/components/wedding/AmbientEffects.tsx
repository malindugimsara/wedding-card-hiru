import { useMemo } from "react";

export const AmbientEffects = () => {
  const { pearlCount, butterflyCount, reduceMotion } = useMemo(() => {
    if (typeof window === "undefined") {
      return { pearlCount: 8, butterflyCount: 3, reduceMotion: false };
    }

    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const isMobile = window.innerWidth < 768;
    const deviceMem = (navigator as Navigator & { deviceMemory?: number })
      .deviceMemory;
    const isLowRam = (deviceMem !== undefined && deviceMem <= 2) || isMobile;

    return {
      pearlCount: prefersReduced ? 0 : isLowRam ? 6 : 12,
      butterflyCount: prefersReduced ? 0 : isLowRam ? 2 : 4,
      reduceMotion: prefersReduced,
    };
  }, []);

  const pearls = useMemo(
    () =>
      Array.from({ length: pearlCount }, (_, i) => ({
        id: i,
        left: `${(i * (100 / Math.max(pearlCount, 1)) + (i % 3) * 4) % 96}%`,
        size: 6 + (i % 3) * 3,
        duration: 11 + (i % 4) * 3,
        delay: -(i * 2.3),
      })),
    [pearlCount]
  );

  const butterflies = useMemo(
    () =>
      Array.from({ length: butterflyCount }, (_, i) => ({
        id: i,
        top: `${18 + i * 22}%`,
        size: 18 + (i % 2) * 6,
        duration: 16 + i * 4,
        delay: -(i * 4.5),
        reverse: i % 2 === 1,
      })),
    [butterflyCount]
  );

  if (reduceMotion) return null;

  return (
    <div
      aria-hidden
      style={{ animation: "ambientFadeIn 1.4s ease-out forwards" }}
      className="fixed inset-0 z-[40] pointer-events-none overflow-hidden contain-strict opacity-0"
    >
      <style>{`
        @keyframes ambientFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes pearlFall {
          0% {
            transform: translate3d(0, -10vh, 0);
            opacity: 0;
          }
          10% { opacity: 0.85; }
          90% { opacity: 0.75; }
          100% {
            transform: translate3d(20px, 110vh, 0);
            opacity: 0;
          }
        }
        @keyframes tinyFlyLR {
          0% {
            transform: translate3d(-10vw, 0, 0) rotate(12deg);
            opacity: 0;
          }
          10% { opacity: 0.9; }
          50% {
            transform: translate3d(50vw, -40px, 0) rotate(6deg);
          }
          90% { opacity: 0.9; }
          100% {
            transform: translate3d(110vw, 20px, 0) rotate(14deg);
            opacity: 0;
          }
        }
        @keyframes tinyFlyRL {
          0% {
            transform: translate3d(110vw, 0, 0) scaleX(-1) rotate(12deg);
            opacity: 0;
          }
          10% { opacity: 0.9; }
          50% {
            transform: translate3d(50vw, 35px, 0) scaleX(-1) rotate(6deg);
          }
          90% { opacity: 0.9; }
          100% {
            transform: translate3d(-10vw, -20px, 0) scaleX(-1) rotate(14deg);
            opacity: 0;
          }
        }
        @keyframes tinyWingFlap {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(0.45); }
        }
      `}</style>

      {/* Falling Antique Gold & Rose Gold Pearls */}
      {pearls.map((p) => {
        const isRoseGold = p.id % 3 === 0;
        return (
          <span
            key={`pearl-${p.id}`}
            style={{
              left: p.left,
              width: p.size + 1,
              height: p.size + 1,
              background: isRoseGold
                ? "radial-gradient(circle at 30% 28%, #fff1ec 0%, #d8968a 48%, #aa7d76ff 100%)"
                : "radial-gradient(circle at 30% 28%, #fff9e6 0%, #d4a03e 48%, #855610 100%)",
              boxShadow: isRoseGold
                ? "0 2px 6px rgba(143, 79, 69, 0.35)"
                : "0 2px 6px rgba(133, 86, 16, 0.38)",
              animation: `pearlFall ${p.duration}s linear ${p.delay}s infinite`,
              willChange: "transform",
            }}
            className="absolute top-0 rounded-full"
          />
        );
      })}

      {/* Tiny Flying Butterflies */}
      {butterflies.map((b) => (
        <div
          key={`bf-${b.id}`}
          style={{
            top: b.top,
            width: b.size,
            height: b.size,
            animation: `${b.reverse ? "tinyFlyRL" : "tinyFlyLR"} ${
              b.duration
            }s linear ${b.delay}s infinite`,
            willChange: "transform",
          }}
          className="absolute left-0"
        >
          <svg
            viewBox="0 0 32 32"
            className="w-full h-full"
            style={{ animation: "tinyWingFlap 0.28s ease-in-out infinite" }}
          >
            <path
              d="M16 15 C11 6, 3 5, 3 12 C3 17, 10 19, 15 17 Z"
              fill="#f3d082"
              opacity="0.9"
            />
            <path
              d="M16 15 C21 6, 29 5, 29 12 C29 17, 22 19, 17 17 Z"
              fill="#f3d082"
              opacity="0.9"
            />
            <path
              d="M15 18 C10 19, 6 24, 9 27 C12 29, 15 24, 16 19 Z"
              fill="#fff3d1"
              opacity="0.85"
            />
            <path
              d="M17 18 C22 19, 26 24, 23 27 C20 29, 17 24, 16 19 Z"
              fill="#fff3d1"
              opacity="0.85"
            />
            <ellipse cx="16" cy="17" rx="1.1" ry="5" fill="#925e18" />
          </svg>
        </div>
      ))}
    </div>
  );
};