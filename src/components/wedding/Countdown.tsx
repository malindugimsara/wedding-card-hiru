import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { wedding } from "@/lib/wedding";
import { useWedding } from "@/lib/wedding-context";
import { Ornament } from "./Decorations";
import { LotusDivider } from "./Ornaments";
import heroFloral from "@/assets/hero-floral.webp";
import coupleArt from "@/assets/cute-couple.webp";

// කාලය ගණනය කරන ශ්‍රිතය (Calculate time difference)
const calc = (target: Date) => {
  const diff = Math.max(0, target.getTime() - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
};

export const Countdown = () => {
  const { lang } = useWedding();
  const isEn = lang === "en";

  const [t, setT] = useState(() => calc(wedding.date));

  useEffect(() => {
    const id = setInterval(() => setT(calc(wedding.date)), 1000);
    return () => clearInterval(id);
  }, []);

  const labels = isEn
    ? {
      d: "Days",
      h: "Hours",
      m: "Minutes",
      s: "Seconds",
      title: "Counting Down to Forever",
    }
    : {
      d: "දින",
      h: "පැය",
      m: "මිනිත්තු",
      s: "තත්පර",
      title: "සදාකාලික ආදරයක ඇරඹුමට...",
    };

  const items = [
    { v: t.days, l: labels.d },
    { v: t.hours, l: labels.h },
    { v: t.minutes, l: labels.m },
    { v: t.seconds, l: labels.s },
  ];

  const dateStr = isEn ? wedding.ceremony.date : wedding.ceremony.dateSi;

  return (
    <section className="relative py-16 lg:py-24 bg-[#faf6ee] dark:bg-[#120d09] overflow-hidden font-sans">
      {/* Subtle Phalaenopsis Orchids & White Roses Background (Cached from Hero) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        <img
          src={heroFloral}
          alt=""
          loading="lazy"
          className="w-full h-full object-cover opacity-30 dark:opacity-15 scale-105"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/55 to-background" />
      </div>

      {/* Subtle Gold Halo Circles */}
      <div className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-15 z-0">
        <div className="absolute top-[-10%] left-[-5%] w-[36rem] h-[36rem] border border-[#d4af37]/20 rounded-full" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[28rem] h-[28rem] border border-[#d4af37]/25 rounded-full" />
      </div>

      {/* Cute Couple Art Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 flex items-center justify-center isolate">
        <div className="relative w-[260px] md:w-[400px] opacity-35 dark:opacity-30 translate-y-10">
          <motion.img
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            src={coupleArt}
            alt="Bride and Groom Background"
            loading="lazy"
            className="w-full h-full object-contain transform-gpu will-change-transform"
          />
        </div>
      </div>

      <div className="container text-center relative z-10 px-4 mx-auto">
        <LotusDivider width="w-20 sm:w-28" />
        <Ornament className="text-primary w-32 md:w-40 mx-auto mb-5 opacity-80" />

        <h2
          className={`text-gold-gradient mb-2 py-2 px-2 drop-shadow-sm ${isEn
              ? "font-script text-4xl md:text-6xl"
              : "font-sinhala font-bold text-3xl md:text-5xl"
            }`}
        >
          {labels.title}
        </h2>

        {/* Highlighted Wedding Date with Gold Dividers */}
        <div className="flex items-center justify-center gap-3 md:gap-4 mb-12 md:mb-14">
          <span className="h-[1px] w-8 sm:w-14 bg-gradient-to-r from-transparent to-[#d4af37]/65" />
          <p
            className={`text-primary-deep uppercase font-medium ${isEn
                ? "font-display tracking-[0.22em] text-xs md:text-sm"
                : "font-sinhala font-semibold tracking-widest text-sm md:text-base"
              }`}
          >
            {dateStr}
          </p>
          <span className="h-[1px] w-8 sm:w-14 bg-gradient-to-l from-transparent to-[#d4af37]/65" />
        </div>

        {/* Countdown Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-4xl mx-auto">
          {items.map((it, i) => (
            <motion.div
              key={it.l}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: i * 0.08, duration: 0.6 }}
              className="relative glass-card bg-[#fffdf8]/85 dark:bg-card/85 backdrop-blur-md rounded-[1.75rem] p-6 md:p-8 flex flex-col items-center justify-center border border-[#d4af37]/35 dark:border-amber-900/35 shadow-[0_8px_28px_rgba(133,86,16,0.10)] overflow-hidden group hover:border-[#d4af37]/70 hover:-translate-y-1.5 hover:shadow-[0_14px_34px_rgba(180,130,40,0.18)] transition-all duration-500 transform-gpu cursor-default"
            >
              {/* Delicate Inner Hairline Gold Border */}
              <div className="pointer-events-none absolute inset-2 rounded-[1.35rem] border border-[#d4af37]/20" />

              {/* Subtle Hover Shimmer */}
              <div className="pointer-events-none absolute inset-0 rounded-[1.75rem] bg-gold-gradient opacity-0 group-hover:opacity-[0.07] transition-opacity duration-500" />

              {/* Antique Gold Filigree Corners */}
              <GoldFiligreeCorner className="absolute top-2.5 left-2.5 w-7 md:w-8 text-[#c59b43]/45 pointer-events-none" />
              <GoldFiligreeCorner className="absolute bottom-2.5 right-2.5 w-7 md:w-8 text-[#c59b43]/45 scale-x-[-1] scale-y-[-1] pointer-events-none" />

              {/* Number (No heavy per-second mount animation for 2GB RAM smoothness) */}
              <div className="relative z-10 font-display text-4xl sm:text-5xl md:text-6xl text-gold-gradient font-semibold tabular-nums drop-shadow-sm">
                {String(it.v).padStart(2, "0")}
              </div>

              {/* Tiny Gold Separator */}
              <div className="w-8 h-[1px] bg-gradient-to-r from-transparent via-[#d4af37]/55 to-transparent my-2" />

              {/* Label */}
              <div
                className={`relative z-10 text-primary-deep/90 uppercase ${isEn
                    ? "font-display text-[10px] md:text-xs tracking-[0.28em]"
                    : "font-sinhala font-bold text-xs md:text-sm tracking-widest"
                  }`}
              >
                {it.l}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Delicate Antique Gold Filigree Corner SVG (Matching InvitationCard)
const GoldFiligreeCorner = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 80 80"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    aria-hidden
  >
    <path d="M6 6 Q 32 10, 46 30 Q 56 44, 74 50" />
    <path d="M6 6 Q 10 32, 30 46" />
    <circle cx="18" cy="11" r="2" fill="currentColor" />
    <circle cx="38" cy="24" r="1.6" fill="currentColor" />
  </svg>
);