import { motion } from "framer-motion";
import { FaGoogle, FaCalendarAlt } from "react-icons/fa";
import { useWedding } from "@/lib/wedding-context";
import { buildGoogleCalendarUrl, downloadICS } from "@/lib/calendar";
import { Ornament } from "./Decorations";
import { LotusDivider } from "./Ornaments";
import heroFloral from "@/assets/hero-floral.webp";

export const SaveTheDate = () => {
  const { lang } = useWedding();
  const isEn = lang === "en";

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
        <div className="absolute top-[10%] left-[-10%] w-[35rem] h-[35rem] border border-[#d4af37]/20 rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[45rem] h-[45rem] border border-[#d4af37]/25 rounded-full" />
      </div>

      <div className="container max-w-4xl relative z-10 px-4 mx-auto">
        {/* Warm Champagne Gold Ambient Glow */}
        <div className="absolute -inset-2 md:-inset-4 bg-gradient-to-r from-[#e5c17b]/25 via-primary/10 to-[#d4af37]/25 rounded-[2.5rem] blur-2xl opacity-75 pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative glass-card bg-[#fffdf8]/90 dark:bg-card/95 backdrop-blur-xl rounded-[2rem] p-8 sm:p-10 md:p-16 text-center border border-[#d4af37]/40 dark:border-amber-900/35 shadow-[0_12px_40px_rgba(133,86,16,0.12)] overflow-hidden"
        >
          {/* Delicate Inner Double Gold Frame */}
          <div className="pointer-events-none absolute inset-3 md:inset-4 rounded-[1.5rem] border border-[#d4af37]/25" />

          {/* Antique Gold Floral Filigree Corners */}
          <GoldFiligreeCorner className="absolute top-2 left-2 w-20 md:w-28 text-[#c59b43]/40 pointer-events-none" />
          <GoldFiligreeCorner className="absolute top-2 right-2 w-20 md:w-28 text-[#c59b43]/40 scale-x-[-1] pointer-events-none" />
          <GoldFiligreeCorner className="absolute bottom-2 left-2 w-20 md:w-28 text-[#c59b43]/40 scale-y-[-1] pointer-events-none" />
          <GoldFiligreeCorner className="absolute bottom-2 right-2 w-20 md:w-28 text-[#c59b43]/40 scale-x-[-1] scale-y-[-1] pointer-events-none" />

          <p
            className={`relative z-10 uppercase text-primary-deep mb-3 ${isEn
                ? "font-display text-xs tracking-[0.4em]"
                : "font-sinhala font-semibold tracking-widest text-sm"
              }`}
          >
            {isEn ? "Don't Miss It" : "අමතක නොකරන්න"}
          </p>

          <h2
            className={`relative z-10 text-gold-gradient mb-2 py-2 px-2 drop-shadow-sm ${isEn
                ? "font-script text-5xl md:text-7xl"
                : "font-sinhala font-bold text-4xl md:text-6xl"
              }`}
          >
            {isEn ? "Save Our Date" : "දිනය මතකයේ රදවා ගන්න"}
          </h2>

          <div className="relative z-10 flex justify-center mt-2 mb-2">
            <LotusDivider width="w-20 sm:w-28" />
          </div>
          <Ornament className="relative z-10 text-primary w-36 md:w-48 mx-auto mb-6 opacity-80" />

          <p
            className={`relative z-10 text-foreground/80 max-w-xl mx-auto mb-10 ${isEn
                ? "font-serif text-base sm:text-lg leading-relaxed"
                : "font-sinhala text-sm sm:text-base leading-relaxed"
              }`}
          >
            {isEn
              ? "Add our wedding to your calendar — we'll even remind you 2 days before, so you have time to find that perfect outfit."
              : "අපගේ විවාහ දිනය ඔබගේ දින දර්ශනයට එක් කරන්න — දින 2කට පෙර අපි ඔබට මතක් කරන්නෙමු."}
          </p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center relative z-10"
          >
            <a
              href={buildGoogleCalendarUrl()}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full bg-gold-gradient text-white border border-amber-200/50 uppercase shadow-[0_8px_22px_rgba(180,130,40,0.3)] hover:shadow-glow transition-all hover:-translate-y-0.5 active:scale-95 shimmer ${isEn
                  ? "font-display text-[10px] md:text-xs tracking-[0.22em]"
                  : "font-sinhala font-bold text-xs md:text-sm tracking-widest"
                }`}
            >
              <FaGoogle className="w-4 h-4" />{" "}
              {isEn ? "Google Calendar" : "Google දින දර්ශනය"}
            </a>

            <button
              onClick={downloadICS}
              className={`inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full border border-[#d4af37]/60 text-primary-deep bg-[#faf3e4]/75 dark:bg-black/20 hover:bg-[#efe3c8] dark:hover:bg-white/10 hover:border-[#d4af37] uppercase transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer ${isEn
                  ? "font-display text-[10px] md:text-xs tracking-[0.22em]"
                  : "font-sinhala font-bold text-xs md:text-sm tracking-widest"
                }`}
            >
              <FaCalendarAlt className="w-4 h-4 text-[#b8862d]" />{" "}
              {isEn ? "Apple / Outlook (.ics)" : "Apple / Outlook"}
            </button>
          </motion.div>

          <p
            className={`relative z-10 mt-8 ${isEn
                ? "font-serif italic text-sm text-muted-foreground"
                : "font-sinhala text-sm text-muted-foreground/80"
              }`}
          >
            {isEn
              ? "Reminder set for 2 days before · Works on iPhone, Android, Outlook"
              : "දින 2කට පෙර මතක්වීමක් · iPhone, Android, Outlook සඳහා සහය දක්වයි"}
          </p>
        </motion.div>
      </div>
    </section>
  );
};

// Delicate Antique Gold Floral Filigree Corner SVG
const GoldFiligreeCorner = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 120 120"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    aria-hidden
  >
    <path d="M8 8 Q 48 12, 68 42 Q 82 64, 112 72" />
    <path d="M8 8 Q 14 48, 42 68" />
    <path d="M18 18 Q 38 22, 48 40" opacity="0.7" />
    <circle cx="24" cy="14" r="2.2" fill="currentColor" />
    <circle cx="52" cy="30" r="1.8" fill="currentColor" />
    <circle cx="80" cy="60" r="2" fill="currentColor" />
  </svg>
);