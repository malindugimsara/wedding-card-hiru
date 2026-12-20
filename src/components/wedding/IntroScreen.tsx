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

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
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
          className="fixed inset-0 z-[200] h-[100dvh] w-full flex flex-col items-center justify-end overflow-hidden bg-[#1c1208]"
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

          {/* Bottom Script Text */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 1 }}
            className="relative z-10 pb-10 sm:pb-12 md:pb-14 px-4 font-script text-3xl sm:text-4xl md:text-5xl text-[#fdf3dc] drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] text-center tracking-wide"
          >
            A Love Story Begins…
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};