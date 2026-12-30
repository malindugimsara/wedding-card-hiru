import { FaWhatsapp, FaFacebookF, FaHeart } from "react-icons/fa";
import { motion } from "framer-motion";
import { wedding } from "@/lib/wedding";
import { useWedding } from "@/lib/wedding-context";
import { Ornament } from "./Decorations";
import heroFloral from "@/assets/hero-floral.webp";
import orchidCorner from "@/assets/orchid-corner.webp";

export const Footer = () => {
  const { lang } = useWedding();
  const isEn = lang === "en";
  const nameGradientClass = `text-gold-gradient inline-block px-2 ${
    isEn ? "leading-[1.3] py-2" : "leading-[1.5] pt-2 pb-4"
  }`;

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  const waMsgEn = `You're invited to ${wedding.bride.en} & ${wedding.groom.en}'s wedding! ${shareUrl}`;
  const waMsgSi = `${wedding.bride.si} සහ ${wedding.groom.si} ගේ මංගල්‍යයට ඔබට ආදරයෙන් ආරාධනා කරමු! ${shareUrl}`;
  const waMsg = encodeURIComponent(isEn ? waMsgEn : waMsgSi);

  return (
    <footer className="relative py-16 lg:py-24 bg-[#faf6ee] dark:bg-[#120d09] overflow-hidden font-sans">
      {/* Subtle Phalaenopsis Orchids & White Roses Background (Cached from Hero) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        <img
          src={heroFloral}
          alt=""
          loading="lazy"
          className="w-full h-full object-cover opacity-30 dark:opacity-15 scale-105"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/60 to-background/95" />
      </div>

      {/* Subtle Gold Arch Line */}
      <div className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-15 z-0 flex justify-center items-end">
        <div className="w-[40rem] h-[20rem] border-t border-[#d4af37]/30 rounded-t-full translate-y-1/2" />
      </div>

     {/* Bottom-Left & Bottom-Right Orchid Corners */}
      <img
        src={orchidCorner}
        alt=""
        loading="lazy"
        className="pointer-events-none absolute bottom-0 left-0 w-36 sm:w-48 md:w-64 opacity-85 z-0 select-none"
      />
      <img
        src={orchidCorner}
        alt=""
        loading="lazy"
        className="pointer-events-none absolute bottom-0 right-0 w-36 sm:w-48 md:w-64 opacity-85 scale-x-[-1] z-0 select-none"
      />
      <div className="container text-center relative z-10 mx-auto px-4">
        <Ornament className="text-primary w-36 md:w-44 mx-auto mb-6 opacity-80" />

        {/* Sweet Closing Message */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-6 transform-gpu"
        >
          <p
            className={`text-foreground/75 italic ${
              isEn ? "font-serif text-base sm:text-lg" : "font-sinhala text-base"
            }`}
          >
            {isEn
              ? "Your presence is a great blessing to us."
              : "ඔබගේ පැමිණීම අපට මහත් ආශිර්වාදයකි."}
          </p>
        </motion.div>

        {/* Couple Names */}
        <h3
          className={`py-2 px-2 drop-shadow-sm flex flex-col md:flex-row items-center justify-center gap-1 md:gap-4 ${
            isEn
              ? "font-script text-5xl md:text-6xl"
              : "font-sinhala font-bold text-4xl md:text-5xl"
          }`}
        >
          <span className={nameGradientClass}>
            {isEn ? wedding.bride.en : wedding.bride.si}
          </span>

          <motion.span
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            className="inline-block font-script text-primary/80 text-4xl md:text-5xl transform-gpu"
          >
            {isEn ? "&" : "සහ"}
          </motion.span>

          <span className={nameGradientClass}>
            {isEn ? wedding.groom.en : wedding.groom.si}
          </span>
        </h3>

        {/* Hashtag with Gold Hairlines */}
        <div className="flex items-center justify-center gap-3 mt-3">
          <span className="h-[1px] w-8 sm:w-12 bg-gradient-to-r from-transparent to-[#d4af37]/60" />
          <p className="font-display text-[10px] md:text-xs tracking-[0.3em] uppercase text-primary-deep">
            {wedding.hashtag}
          </p>
          <span className="h-[1px] w-8 sm:w-12 bg-gradient-to-l from-transparent to-[#d4af37]/60" />
        </div>

        {/* Credits & Social Share Section */}
        <div className="mt-8 lg:mt-10 pt-8 border-t border-[#d4af37]/25 max-w-md mx-auto">
          <p className="font-serif italic text-foreground/75 flex items-center justify-center gap-2 text-sm">
            Design with{" "}
            <FaHeart className="text-[#c59b43] drop-shadow-sm animate-pulse transform-gpu" />{" "}
            by CodeCraft
          </p>

          <div className="flex justify-center gap-4 mt-6">
            <a
              href={`https://wa.me/94788536767`}
              target="_blank"
              rel="noreferrer"
              aria-label="Share on WhatsApp"
              className="w-11 h-11 grid place-items-center rounded-full bg-[#fffdf8]/85 dark:bg-black/20 border border-[#d4af37]/45 text-primary-deep shadow-sm hover:bg-gold-gradient hover:text-white hover:border-transparent hover:shadow-glow transition-all hover:-translate-y-0.5 active:scale-95"
            >
              <FaWhatsapp className="w-5 h-5" />
            </a>

            <a
              href="https://www.facebook.com/profile.php?id=61589021800561"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="w-11 h-11 grid place-items-center rounded-full bg-[#fffdf8]/85 dark:bg-black/20 border border-[#d4af37]/45 text-primary-deep shadow-sm hover:bg-gold-gradient hover:text-white hover:border-transparent hover:shadow-glow transition-all hover:-translate-y-0.5 active:scale-95"
            >
              <FaFacebookF className="w-4 h-4" />
            </a>
          </div>

          <p className="font-display text-[9px] tracking-[0.28em] uppercase text-muted-foreground mt-6">
            © {new Date().getFullYear()} CodeCraft. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
