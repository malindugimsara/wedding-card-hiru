import { useEffect } from "react";
import { motion } from "framer-motion";
import { useWedding } from "@/lib/wedding-context";
import { wedding } from "@/lib/wedding";
import { Ornament, Sparkles } from "./Decorations";
import heroFloral from "@/assets/hero-floral.webp";
import ringImg from "@/assets/ring.webp";
import { LotusDivider } from "./Ornaments";

interface Props {
  onOpenInvitation: () => void;
  opened: boolean;
}

export const Hero = ({ onOpenInvitation, opened }: Props) => {
  const { lang } = useWedding();
  const isEn = lang === "en";
  const isIOS =
    typeof navigator !== "undefined" &&
    /iPhone|iPad|iPod/i.test(navigator.userAgent);
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reduceMotion = isIOS || prefersReducedMotion;
  const sparklesCount = reduceMotion ? 10 : 19;

  useEffect(() => {
    if (!opened) return;

    let resetTimer: ReturnType<typeof setTimeout>;
    let userScrolled = false;

    const handleUserScroll = () => {
      if (window.scrollY > 20) {
        userScrolled = true;
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(resetTimer);
      }
    };

    const triggerScrollHint = () => {
      // User දැනටමත් පහළට scroll කරලා නම් hint එක run කරන්න එපා
      if (userScrolled || window.scrollY > 20) return;

      window.scrollBy({
        top: 150,
        behavior: reduceMotion ? "auto" : "smooth",
      });

      resetTimer = setTimeout(() => {
        if (!userScrolled) {
          window.scrollTo({
            top: 0,
            behavior: reduceMotion ? "auto" : "smooth",
          });
        }
      }, 800);
    };

    const timer1 = setTimeout(triggerScrollHint, 5500);
    const timer2 = setTimeout(triggerScrollHint, 10500);

    window.addEventListener("scroll", handleUserScroll, { passive: true });

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(resetTimer);
      window.removeEventListener("scroll", handleUserScroll);
    };
  }, [reduceMotion, opened]);

  return (
    <section
      id="home"
      className="relative min-h-[100dvh] flex flex-col items-center justify-center overflow-hidden bg-gradient-soft"
    >
      {/* Background floral (iOS OPTIMIZED) */}
      <div className="absolute inset-0 bg-transparent">
        <img
          src={heroFloral}
          alt=""
          loading="eager"
          className="w-full h-full object-cover opacity-55 dark:opacity-20"
          width={1536}
          height={1920}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/35 to-background/90" />
      </div>

      <Sparkles count={sparklesCount} />

      {/* Main Content Container (Desktop single-screen fit) */}
      {/* Main Content Container (Desktop single-screen fit) */}
      <motion.div
        initial={{ opacity: 1, scale: 1 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative container z-[50] text-center px-4 flex flex-col items-center justify-center pt-20 md:pt-24 pb-6"
      >
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0.01 : 0.8 }}
          className={`relative z-10 font-front uppercase text-primary-deep mb-3 ${
            isEn
              ? "font-display text-xs md:text-sm tracking-[0.3em]"
              : "font-sinhala text-sm md:text-base tracking-widest font-semibold"
          }`}
        >
          {isEn ? "You are warmly invited" : "සුහද ආරාධනයයි...."}
        </motion.p>

        {/* Top Ornament */}
        <LotusDivider width="w-16 sm:w-24" />
        <Ornament className="relative z-10 text-primary/70 w-28 md:w-40 mx-auto mb-2" />

        {/* Couple Names: Mobile stacked, Desktop side-by-side */}
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-center gap-0 md:gap-6 my-1 ">
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: reduceMotion ? 0.01 : 1,
              delay: reduceMotion ? 0 : 0.2,
            }}
            className={`leading-[1.2] py-1 px-2 text-gold-gradient drop-shadow-sm ${
              isEn
                ? "font-couple leading-[1.2] py-1 text-6xl sm:text-7xl md:text-8xl lg:text-[6.5rem]"
                : "font-sinhala font-bold leading-[1.5] pt-2 pb-4 text-4xl sm:text-5xl md:text-6xl"
            }`}
          >
            {isEn ? wedding.bride.en : wedding.bride.si}
          </motion.h1>

          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="font-display text-2xl sm:text-3xl md:text-5xl my-0.5 md:my-0 text-primary tracking-widest drop-shadow-sm"
          >
            {isEn ? "&" : "සහ" }
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: reduceMotion ? 0.01 : 1,
              delay: reduceMotion ? 0 : 0.35,
            }}
            className={`leading-[1.2] py-1 px-2 text-gold-gradient drop-shadow-sm ${
              isEn
                ? "font-couple leading-[1.2] py-1 text-6xl sm:text-7xl md:text-8xl lg:text-[6.5rem]"
                : "font-sinhala font-bold leading-[1.5] pt-2 pb-4 text-4xl sm:text-5xl md:text-6xl"
            }`}
          >
            {isEn ? wedding.groom.en : wedding.groom.si}
          </motion.h1>
        </div>

        {/* Wedding Date Badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: reduceMotion ? 0 : 0.55,
            duration: reduceMotion ? 0.01 : 0.7,
          }}
          className="relative z-10 flex items-center justify-center gap-3 md:gap-4 mt-2 mb-3"
        >
          <span className="h-[1px] w-10 sm:w-16 bg-gradient-to-r from-transparent to-primary/60" />
          <span
            className={`text-primary-deep uppercase font-medium ${
              isEn
                ? "font-display text-xs sm:text-sm md:text-base tracking-[0.25em]"
                : "font-sinhala text-sm md:text-base tracking-widest"
            }`}
          >
            {isEn ? "04 • March • 2027" : "2027 මාර්තු 04"}
          </span>
          <span className="h-[1px] w-10 sm:w-16 bg-gradient-to-l from-transparent to-primary/60" />
        </motion.div>

        {/* Swan Image (Balanced size for single-screen fit) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 10 }}
          animate={
            reduceMotion
              ? { opacity: 1, scale: 1, y: 0 }
              : {
                  opacity: 1,
                  scale: 1,
                  y: [0, -5, 0],
                }
          }
          transition={
            reduceMotion
              ? { duration: 0.01 }
              : {
                  opacity: { duration: 1, delay: 0.65 },
                  scale: { duration: 1, delay: 0.65 },
                  y: {
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 1.5,
                  },
                }
          }
          className="relative z-10 my-1 md:-my-2 transform-gpu will-change-transform [backface-visibility:hidden]"        >
          <img
            src={ringImg}
            alt="ring with Lotus"
            className="w-40 sm:w-48 md:w-56 lg:w-80 object-contain drop-shadow-xl mx-auto"
          />
        </motion.div>

        {/* ROMANTIC QUOTE */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: reduceMotion ? 0 : 0.9,
            duration: reduceMotion ? 0.01 : 0.5,
          }}
          className="relative z-10 mt-1 mb-3 px-4 max-w-xl mx-auto"
        >
          <p
            className={`text-foreground/80 italic ${
              isEn
                ? "font-serif text-base sm:text-lg md:text-xl leading-relaxed"
                : "font-sinhala text-sm sm:text-base md:text-lg leading-loose"
            }`}
          >
            {isEn
              ? '"Two lives, two hearts, joined together in friendship, united forever in love."'
              : '"මිතුදමින් බැඳුණු දෙහදක් සෙනෙහසේ කිරුළු පලඳා යුග දිවියට පිය නගන මොහොත ..."'}
          </p>
        </motion.div>

        {/* Swipe/Scroll Hint Button */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: reduceMotion ? 0 : 1.3,
            duration: reduceMotion ? 0.01 : 0.9,
          }}
          onClick={() =>
            window.scrollTo({
              top: window.innerHeight,
              behavior: reduceMotion ? "auto" : "smooth",
            })
          }
          className="relative mt-4 md:mt-5 cursor-pointer z-20"
        >
          <div className="flex flex-col items-center px-7 py-2.5 rounded-[2rem] bg-white/45 backdrop-blur-md border border-primary/25 shadow-[0_4px_20px_rgba(212,175,55,0.15)] active:scale-95 transition-transform whitespace-nowrap touch-manipulation dark:bg-[#120d09] ">
            <motion.div
              animate={
                reduceMotion ? { opacity: 1 } : { opacity: [0.6, 1, 0.6] }
              }
              transition={
                reduceMotion
                  ? { duration: 0.01 }
                  : { duration: 2, repeat: Infinity, ease: "easeInOut" }
              }
              className={`text-primary font-semibold uppercase mb-0.5 transform-gpu ${
                isEn
                  ? "font-display text-[11px] md:text-xs tracking-[0.2em]"
                  : "font-sinhala text-xs tracking-widest"
              }`}
            >
              {isEn ? "Swipe to Explore" : "පහළට යන්න"}
            </motion.div>

            {/* Double Animated Chevrons */}
            <div className="flex flex-col items-center -space-y-3.5 mt-0.5">
              <motion.div
                animate={
                  reduceMotion
                    ? { y: 0, opacity: 1 }
                    : { y: [0, 5, 0], opacity: [0.2, 1, 0.2] }
                }
                transition={
                  reduceMotion
                    ? { duration: 0.01 }
                    : {
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 0,
                      }
                }
                className="transform-gpu will-change-transform"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-primary drop-shadow-[0_2px_4px_rgba(217,119,6,0.3)]"
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </motion.div>
              <motion.div
                animate={
                  reduceMotion
                    ? { y: 0, opacity: 1 }
                    : { y: [0, 5, 0], opacity: [0.2, 1, 0.2] }
                }
                transition={
                  reduceMotion
                    ? { duration: 0.01 }
                    : {
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 0.2,
                      }
                }
                className="transform-gpu will-change-transform"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-primary drop-shadow-[0_2px_4px_rgba(217,119,6,0.3)]"
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};