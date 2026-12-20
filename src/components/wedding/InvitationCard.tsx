import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaMapMarkerAlt } from "react-icons/fa";
import { wedding } from "@/lib/wedding";
import { useWedding } from "@/lib/wedding-context";
import { Ornament, Sparkles } from "./Decorations";
import ringImg from "@/assets/ring.webp";
import { LotusDivider } from "./Ornaments";
import heroFloral from "@/assets/hero-floral.webp";

export const InvitationCard = () => {
  const { lang } = useWedding();
  const isEn = lang === "en";

  // State for Name and Title
  const [guestName, setGuestName] = useState("");
  const [guestTitle, setGuestTitle] = useState(
    "Mr. & Mrs. / Mrs. / Mr. / Miss. / Family"
  );

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);

    const name = searchParams.get("name");
    if (name) {
      setGuestName(name);
    }

    const title = searchParams.get("title");
    if (title) {
      setGuestTitle(title);
    }
  }, []);

  return (
    <section className="relative py-14 lg:py-24 bg-[#faf6ee] dark:bg-[#120d09] overflow-hidden font-sans">
      {/* Subtle Phalaenopsis Orchids & White Roses Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={heroFloral}
          alt=""
          loading="lazy"
          className="w-full h-full object-cover opacity-35 dark:opacity-15 scale-105"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/45 to-background" />
      </div>
        <div className="container max-w-3xl relative px-4 mx-auto">
        {/* Warm Champagne Gold & Ivory Ambient Glow */}
        <div className="absolute -inset-2 md:-inset-4 bg-gradient-to-r from-[#e5c17b]/25 via-primary/10 to-[#d4af37]/25 rounded-[2.5rem] blur-2xl opacity-75 pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative glass-card bg-[#fffdf8]/90 dark:bg-card/95 backdrop-blur-xl rounded-[2rem] p-7 sm:p-10 md:p-16 text-center overflow-hidden border border-[#d4af37]/40 dark:border-amber-900/35 shadow-[0_12px_40px_rgba(133,86,16,0.12)]"
        >
          {/* Delicate Inner Double Gold Frame */}
          <div className="pointer-events-none absolute inset-3 md:inset-4 rounded-[1.5rem] border border-[#d4af37]/25" />

          <Sparkles count={8} />

          {/* Antique Gold Floral Filigree Corners */}
          <GoldFiligreeCorner className="absolute top-2 left-2 w-24 md:w-36 text-[#c59b43]/40 pointer-events-none" />
          <GoldFiligreeCorner className="absolute top-2 right-2 w-24 md:w-36 text-[#c59b43]/40 scale-x-[-1] pointer-events-none" />
          <GoldFiligreeCorner className="absolute bottom-2 left-2 w-24 md:w-36 text-[#c59b43]/40 scale-y-[-1] pointer-events-none" />
          <GoldFiligreeCorner className="absolute bottom-2 right-2 w-24 md:w-36 text-[#c59b43]/40 scale-x-[-1] scale-y-[-1] pointer-events-none" />

          <h3
            className={`py-2 font-script text-3xl md:text-5xl text-gold-gradient mb-2 relative z-10 drop-shadow-sm ${
              !isEn ? "font-sinhala font-semibold" : ""
            }`}
          >
            {isEn ? wedding.invitationHeader.en : wedding.invitationHeader.si}
          </h3>

          <LotusDivider className="mt-3" width="w-20 sm:w-28" />

          {/* Dynamic Guest Name & Title Section */}
          {guestName && (
            <div className="relative z-10 my-8 flex flex-col items-center justify-center animate-fade-in bg-[#faf3e4]/75 dark:bg-black/20 p-6 rounded-2xl border border-[#d4af37]/30 dark:border-white/10 max-w-sm mx-auto shadow-sm">
              <p
                className={`text-foreground/80 text-xs md:text-sm uppercase tracking-widest mb-1 ${
                  !isEn ? "font-sinhala" : "font-display"
                }`}
              >
                {isEn
                  ? "Request the honour of your presence"
                  : "ඔබගේ ගෞරවනීය පැමිණීම අපේක්ෂා කරමු"}
              </p>

              <p
                className={`text-foreground/70 text-[10px] md:text-xs uppercase tracking-wider mb-3 ${
                  !isEn ? "font-sinhala" : "font-display"
                }`}
              >
                {guestTitle}
              </p>

              <h2
                className={`text-2xl md:text-3xl font-semibold text-primary-deep border-b-[2px] border-dotted border-[#d4af37]/55 pb-2 mb-4 px-8 min-w-[200px] inline-block text-center ${
                  !isEn ? "font-sinhala" : "font-serif"
                }`}
              >
                {guestName}
              </h2>

              <p
                className={`text-foreground/80 text-xs md:text-sm uppercase tracking-widest mt-1 ${
                  !isEn ? "font-sinhala" : "font-display"
                }`}
              >
                {isEn
                  ? "To celebrate the marriage of"
                  : "විවාහ මංගල්‍යය සැමරීම සඳහා"}
              </p>
            </div>
          )}

          <Ornament className="text-primary w-32 md:w-40 mx-auto my-8 relative z-10 opacity-80" />

          <p
            className={`text-foreground/85 text-sm md:text-base mb-2 leading-relaxed relative z-10 max-w-lg mx-auto ${
              !isEn ? "font-sinhala" : "font-serif italic"
            }`}
          >
            {isEn ? wedding.brideParents.en : wedding.brideParents.si}
          </p>

          <h2
            className={`px-2 py-3 text-5xl md:text-7xl text-gold-gradient leading-[1.2] my-1 relative z-10 drop-shadow-sm ${
              !isEn ? "font-sinhala font-bold" : "font-couple"
            }`}
          >
            {isEn ? wedding.bride.en : wedding.bride.si}
          </h2>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative z-10 flex justify-center my-4"
          >
            <img
              src={ringImg}
              alt="Wedding Rings"
              className="w-32 md:w-48 object-contain drop-shadow-md"
            />
          </motion.div>

          <p
            className={`text-foreground/85 text-sm md:text-base my-4 leading-relaxed relative z-10 max-w-lg mx-auto ${
              !isEn ? "font-sinhala" : "font-serif italic"
            }`}
          >
            {isEn ? wedding.groomParents.en : wedding.groomParents.si}
          </p>

          <h2
            className={`px-2 py-3 text-5xl md:text-7xl text-gold-gradient leading-[1.2] my-1 relative z-10 drop-shadow-sm ${
              !isEn ? "font-sinhala font-bold" : "font-couple"
            }`}
          >
            {isEn ? wedding.groom.en : wedding.groom.si}
          </h2>

          <p
            className={`text-foreground/90 font-medium text-sm md:text-base mt-6 relative z-10 max-w-lg mx-auto ${
              !isEn ? "font-sinhala" : "font-serif italic"
            }`}
          >
            {isEn ? wedding.invitationWording.en : wedding.invitationWording.si}
          </p>

          <Ornament className="text-primary w-40 md:w-48 mx-auto my-6 relative z-10 opacity-80" />

          {/* Highlighted Wedding Date */}
          <div className="relative z-10 flex items-center justify-center gap-3 md:gap-4 my-2">
            <span className="h-[1px] w-8 sm:w-14 bg-gradient-to-r from-transparent to-[#d4af37]/70" />
            <div
              className={`text-lg md:text-2xl text-primary-deep font-bold ${
                !isEn ? "font-sinhala" : "font-display tracking-[0.2em]"
              }`}
            >
              {isEn ? wedding.ceremony.date : wedding.ceremony.dateSi}
            </div>
            <span className="h-[1px] w-8 sm:w-14 bg-gradient-to-l from-transparent to-[#d4af37]/70" />
          </div>

          {/* Details Grid - Warm Ivory & Antique Gold */}
          <div className="grid sm:grid-cols-2 gap-6 sm:gap-4 mt-8 text-foreground/90 max-w-md mx-auto relative z-10 bg-[#faf3e4]/75 dark:bg-black/20 p-6 rounded-[1.5rem] border border-[#d4af37]/30 dark:border-white/10 shadow-sm sm:divide-x sm:divide-[#d4af37]/25">
            <div className={`sm:pr-2 ${!isEn ? "font-sinhala" : "font-serif"}`}>
              <div
                className={`text-[10px] md:text-xs text-primary uppercase mb-1 ${
                  !isEn
                    ? "font-bold tracking-widest"
                    : "font-display tracking-[0.2em]"
                }`}
              >
                {isEn ? "Venue" : "ස්ථානය"}
              </div>
              <div className="text-base md:text-lg font-semibold">
                {isEn ? wedding.ceremony.venue : wedding.ceremony.venueSi}
              </div>
              <div className="text-xs md:text-sm mt-1 text-foreground/70">
                {isEn ? wedding.ceremony.address : wedding.ceremony.addressSi}
              </div>
            </div>

            <div className={`sm:pl-4 ${!isEn ? "font-sinhala" : "font-serif"}`}>
              <div
                className={`text-[10px] md:text-xs text-primary uppercase mb-1 ${
                  !isEn
                    ? "font-bold tracking-widest"
                    : "font-display tracking-[0.2em]"
                }`}
              >
                {isEn ? "Time" : "වේලාව"}
              </div>
              <div className="text-base md:text-lg font-semibold">
                {isEn ? wedding.ceremony.time : wedding.ceremony.timeSi}
              </div>
              <div className="text-xs md:text-sm mt-1 text-foreground/70">
                {isEn ? wedding.reception.time : wedding.reception.timeSi}
              </div>
            </div>
          </div>

          {/* Luxury Gold Location Button */}
          <a
            href={wedding.ceremony.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className={`relative z-10 mt-8 inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-gold-gradient text-white border border-amber-200/50 shadow-[0_8px_22px_rgba(180,130,40,0.3)] hover:shadow-glow transition-all hover:-translate-y-0.5 active:scale-95 w-full md:w-auto ${
              !isEn
                ? "font-sinhala font-bold text-sm tracking-widest"
                : "font-display text-[10px] md:text-xs tracking-[0.22em] uppercase"
            }`}
          >
            <FaMapMarkerAlt className="w-3.5 h-3.5" />
            {isEn ? "View Hotel Location" : "හෝටල් ස්ථානය බලන්න"}
          </a>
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
    <path
      d="M36 36 q -5 -5 0 -10 q 5 5 0 10 z"
      fill="currentColor"
      opacity="0.55"
    />
  </svg>
);