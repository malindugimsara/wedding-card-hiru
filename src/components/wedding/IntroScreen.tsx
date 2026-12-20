import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import introDesktopVideo from "@/assets/intro-desktop.mp4";
import introMobileVideo from "@/assets/intro-mobile.mp4";
import { Sparkles } from "./Decorations";

interface Props {
  onComplete: () => void;
  duration?: number;
}

// Cinematic full-screen responsive intro shown before the wedding entrance door.
export const IntroScreen = ({ onComplete, duration = 4000 }: Props) => {
  const [visible, setVisible] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  const isIOS =
    typeof navigator !== "undefined" &&
    /iPhone|iPad|iPod/i.test(navigator.userAgent);

  const videoSrc = isMobile ? introMobileVideo : introDesktopVideo;

  // Screen size track කිරීම (Desktop 16:9 / Mobile 9:16 auto switch)
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Windows, Apple (iOS Safari), Android හැම එකකම Autoplay 100% වැඩ කරන්න
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.defaultMuted = true;
    video.muted = true;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Autoplay block වුණොත් error එකක් නොපෙන්වා skip කරයි
      });
    }
  }, [videoSrc]);

  // තත්පර 4කට පස්සේ fade-out වෙලා Door screen එකට යන්න
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(t);
  }, [duration]);

  // Sound toggle / unmute handler
  const handleToggleSound = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    const nextMuted = !isMuted;
    video.muted = nextMuted;
    if (!nextMuted) {
      video.volume = 0.85;
      video.play().catch(() => {});
    }
    setIsMuted(nextMuted);
  };

  // Screen එකේ ඕනෑම තැනක් tap කළාම sound ON කරන්න
  const handleScreenTap = () => {
    if (!isMuted) return;
    handleToggleSound();
  };

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          onClick={handleScreenTap}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={
            isIOS
              ? { opacity: 0, transition: { duration: 0.9, ease: "easeInOut" } }
              : {
                  opacity: 0,
                  filter: "blur(12px)",
                  transition: { duration: 1.0, ease: "easeInOut" },
                }
          }
          transition={{ duration: 0.7 }}
          className="fixed inset-0 z-[200] h-[100dvh] w-full flex flex-col items-center justify-end overflow-hidden bg-[#1c1208] cursor-pointer"
        >
          {/* Full-Screen Responsive Intro Video */}
          <video
            key={videoSrc}
            ref={videoRef}
            src={videoSrc}
            autoPlay
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            controlsList="nodownload noplaybackrate nofullscreen"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none transform-gpu"
          />

          {/* පහළ text එක හොඳට පේන්න සියුම් dark-gold gradient එකක් */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(24, 15, 6, 0.65) 0%, rgba(24, 15, 6, 0.15) 28%, transparent 55%)",
            }}
          />

          <Sparkles count={isIOS ? 8 : 14} />

          {/* Top-Right Tap for Sound Button */}
          <motion.button
            type="button"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            onClick={handleToggleSound}
            aria-label={isMuted ? "Enable sound" : "Mute sound"}
            className="absolute top-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#24140a]/75 backdrop-blur-md border border-[#e5c17b]/60 text-[#fdf3dc] text-xs font-display tracking-[0.18em] uppercase shadow-[0_4px_16px_rgba(0,0,0,0.45)] hover:bg-[#2f1a0d]/90 hover:border-[#f6d992] transition-colors cursor-pointer"
          >
            {isMuted ? (
              <>
                <svg
                  className="w-3.5 h-3.5 text-[#e5c17b]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
                <span>Tap for Sound</span>
              </>
            ) : (
              <>
                <svg
                  className="w-3.5 h-3.5 text-[#e5c17b]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
                <span>Sound On</span>
              </>
            )}
          </motion.button>

          {/* Bottom Script Text */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 1 }}
            className="relative z-10 pb-10 sm:pb-12 md:pb-14 px-4 font-script text-3xl sm:text-4xl md:text-5xl text-[#fdf3dc] drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] text-center tracking-wide pointer-events-none"
          >
            A Love Story Begins…
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};