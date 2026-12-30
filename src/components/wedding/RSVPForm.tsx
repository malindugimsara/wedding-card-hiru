// src/components/wedding/RSVPForm.tsx
import React, { useState, useEffect } from "react";
import { supabase } from "../../supabase";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { FaCalendarAlt } from "react-icons/fa";
import { useWedding } from "@/lib/wedding-context";
import { Ornament } from "./Decorations";
import { LotusDivider } from "./Ornaments";
import heroFloral from "@/assets/hero-floral.webp";

interface FormData {
  name: string;
  attendance: string;
  guests: string;
  message: string;
}

export default function RSVPForm() {
  const { lang } = useWedding();
  const isEn = lang === "en";

  const [formData, setFormData] = useState<FormData>({
    name: "",
    attendance: "Yes",
    guests: "1",
    message: "",
  });
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlName = params.get("name");
      const urlTitle = params.get("title");

      if (urlName) {
        const fullName =
          urlTitle && urlTitle !== "Family"
            ? `${urlTitle} ${urlName}`
            : urlName;

        setFormData((prevData) => ({
          ...prevData,
          name: fullName,
        }));
      }
    }
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRadioChange = (value: string) => {
    setFormData({ ...formData, attendance: value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.from("rsvps").insert([
        {
          name: formData.name,
          attendance: formData.attendance,
          guests: formData.attendance === "Yes" ? parseInt(formData.guests) || 1 : 0,
          message: formData.message,
        },
      ]);

      if (error) throw error;

      toast.success(
        isEn
          ? "Thank you for confirming your presence!"
          : "ඔබගේ පැමිණීම තහවුරු කළා! ස්තූතියි!",
        {
          style: {
            borderRadius: "12px",
            background: "#24140a",
            color: "#fdf3dc",
            border: "1px solid rgba(212,175,55,0.45)",
          },
        }
      );

      setFormData({ name: "", attendance: "Yes", guests: "1", message: "" });
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (error: any) {
      toast.error(
        isEn
          ? "Failed to send RSVP. Please try again."
          : "පණිවිඩය යැවීමට නොහැකි විය. නැවත උත්සාහ කරන්න."
      );
      console.error("Error inserting data: ", error.message);
    }

    setLoading(false);
  };

  return (
    <section
      className="relative py-16 lg:py-24 bg-[#faf6ee] dark:bg-[#120d09] overflow-hidden font-sans"
      id="rsvp"
    >
      {/* Subtle Phalaenopsis Orchids & White Roses Background */}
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

      <div className="container max-w-2xl relative mx-auto px-4 z-10">
        {/* Warm Champagne Gold Ambient Glow */}
        <div className="absolute -inset-2 md:-inset-4 bg-gradient-to-r from-[#e5c17b]/25 via-primary/10 to-[#d4af37]/25 rounded-[2.5rem] blur-2xl opacity-75 pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative glass-card bg-[#fffdf8]/90 dark:bg-card/95 backdrop-blur-xl rounded-[2rem] p-7 sm:p-10 md:p-14 overflow-hidden border border-[#d4af37]/40 dark:border-amber-900/35 shadow-[0_12px_40px_rgba(133,86,16,0.12)]"
        >
          {/* Delicate Inner Double Gold Frame */}
          <div className="pointer-events-none absolute inset-3 md:inset-4 rounded-[1.5rem] border border-[#d4af37]/25" />

          {/* Antique Gold Floral Filigree Corners */}
          <GoldFiligreeCorner className="absolute top-2 left-2 w-20 md:w-28 text-[#c59b43]/40 pointer-events-none" />
          <GoldFiligreeCorner className="absolute top-2 right-2 w-20 md:w-28 text-[#c59b43]/40 scale-x-[-1] pointer-events-none" />
          <GoldFiligreeCorner className="absolute bottom-2 left-2 w-20 md:w-28 text-[#c59b43]/40 scale-y-[-1] pointer-events-none" />
          <GoldFiligreeCorner className="absolute bottom-2 right-2 w-20 md:w-28 text-[#c59b43]/40 scale-x-[-1] scale-y-[-1] pointer-events-none" />

          {/* Header */}
          <div className="text-center mb-6 relative z-10">
            <h2 className="py-2 text-5xl md:text-6xl text-gold-gradient mb-1 font-semibold font-script drop-shadow-sm">
              RSVP
            </h2>
            <div className="flex justify-center mt-2">
              <LotusDivider width="w-20 sm:w-28" />
            </div>
            <Ornament className="text-primary w-36 md:w-48 mx-auto mt-3 mb-4 opacity-80" />
            {/* <p
              className={`text-foreground/80 text-xs md:text-sm uppercase tracking-widest ${
                !isEn ? "font-sinhala font-semibold" : "font-display"
              }`}
            >
              {isEn
                ? "Please confirm your presence at our wedding"
                : "අපගේ විවාහ මංගල්‍යයට ඔබගේ පැමිණීම තහවුරු කිරීම අපට පහසුවකි"}
            </p> */}
          </div>

          {/* Warm Champagne Gold Deadline Banner */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.25 }}
            className="mb-8 mx-auto max-w-md p-4 rounded-2xl bg-[#faf3e4]/85 dark:bg-amber-950/30 border border-[#d4af37]/40 shadow-sm flex items-center gap-3.5 relative z-10"
          >
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#fffdf8] dark:bg-black/40 flex items-center justify-center border border-[#d4af37]/40 shadow-sm">
              <FaCalendarAlt className="text-[#b8862d] dark:text-amber-400 w-4 h-4" />
            </div>
            <p
              className={`text-left text-[#5a462c] dark:text-stone-300 ${
                isEn
                  ? "font-serif text-sm sm:text-base leading-snug"
                  : "font-sinhala text-[13px] leading-relaxed font-medium"
              }`}
            >
              {isEn ? (
                <>
                  To help us finalize our preparations, kindly respond by{" "}
                  <strong className="font-bold text-[#8c5a14] dark:text-amber-300">
                    February 20th, 2027
                  </strong>
                  .
                </>
              ) : (
                <>
                  අපගේ ඉදිරි කටයුතු පහසු කිරීම සඳහා, කරුණාකර ඔබගේ පැමිණීම{" "}
                  <strong className="font-bold text-[#8c5a14] dark:text-amber-300">
                    2027 පෙබරවාරි 20
                  </strong>{" "}
                  ට පෙර තහවුරු කරන්න.
                </>
              )}
            </p>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
            {/* Name Input */}
            <div>
              <label
                className={`block text-[11px] md:text-xs font-semibold text-primary-deep uppercase tracking-[0.2em] mb-2 ${
                  !isEn ? "font-sinhala tracking-widest" : "font-display"
                }`}
              >
                {isEn ? "Your Name" : "ඔබගේ නම"}
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder={
                  isEn ? "Enter your name" : "ඔබගේ නම ඇතුළත් කරන්න"
                }
                className={`w-full px-5 py-3.5 bg-[#faf3e4]/65 dark:bg-black/20 border border-[#d4af37]/30 rounded-2xl focus:ring-2 focus:ring-[#d4af37]/35 focus:border-[#d4af37] outline-none transition-all shadow-sm placeholder:text-foreground/40 text-foreground/90 font-medium ${
                  !isEn && formData.name === "" ? "font-sinhala text-sm" : ""
                }`}
              />
            </div>

            {/* Will You Attend - Custom Radio Buttons */}
            <div>
              <label
                className={`block text-[11px] md:text-xs font-semibold text-primary-deep uppercase tracking-[0.2em] mb-2.5 ${
                  !isEn ? "font-sinhala tracking-widest" : "font-display"
                }`}
              >
                {isEn ? "Will you attend?" : "සහභාගී වෙනවද?"}
              </label>
              <div className="grid grid-cols-2 gap-3 md:gap-4">
                {/* YES Option */}
                <button
                  type="button"
                  onClick={() => handleRadioChange("Yes")}
                  className={`flex items-center justify-center gap-2.5 py-3.5 px-3 rounded-xl border transition-all duration-300 cursor-pointer ${
                    formData.attendance === "Yes"
                      ? "bg-gold-gradient text-white border-amber-200/50 shadow-md"
                      : "bg-[#faf3e4]/50 dark:bg-black/20 border-[#d4af37]/30 text-foreground/75 hover:border-[#d4af37]/60"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full border-[1.5px] flex items-center justify-center shrink-0 ${
                      formData.attendance === "Yes"
                        ? "border-white"
                        : "border-[#d4af37]/60"
                    }`}
                  >
                    {formData.attendance === "Yes" && (
                      <div className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </div>
                  <span
                    className={`text-[13px] md:text-sm ${
                      !isEn ? "font-sinhala font-bold" : "font-semibold"
                    }`}
                  >
                    {isEn ? "Yes" : "ඔව්"}
                  </span>
                </button>

                {/* NO Option */}
                <button
                  type="button"
                  onClick={() => handleRadioChange("No")}
                  className={`flex items-center justify-center gap-2.5 py-3.5 px-3 rounded-xl border transition-all duration-300 cursor-pointer ${
                    formData.attendance === "No"
                      ? "bg-[#efe3c8] dark:bg-white/10 text-primary-deep border-[#d4af37]/70 shadow-inner"
                      : "bg-[#faf3e4]/50 dark:bg-black/20 border-[#d4af37]/30 text-foreground/75 hover:border-[#d4af37]/60"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full border-[1.5px] flex items-center justify-center shrink-0 ${
                      formData.attendance === "No"
                        ? "border-primary-deep"
                        : "border-[#d4af37]/60"
                    }`}
                  >
                    {formData.attendance === "No" && (
                      <div className="w-2 h-2 bg-primary-deep rounded-full" />
                    )}
                  </div>
                  <span
                    className={`text-[13px] md:text-sm ${
                      !isEn ? "font-sinhala font-bold" : "font-semibold"
                    }`}
                  >
                    {isEn ? "No" : "නැහැ"}
                  </span>
                </button>
              </div>
            </div>

            {/* Guests Input */}
            {formData.attendance === "Yes" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
              >
                <label
                  className={`block text-[11px] md:text-xs font-semibold text-primary-deep uppercase tracking-[0.2em] mb-2 ${
                    !isEn ? "font-sinhala tracking-widest" : "font-display"
                  }`}
                >
                  {isEn ? "Number of Guests" : "සහභාගී වන ගණන"}
                </label>
                <input
                  type="number"
                  name="guests"
                  min="1"
                  max="20"
                  value={formData.guests}
                  onChange={handleChange}
                  required={formData.attendance === "Yes"}
                  className="w-full px-5 py-3.5 bg-[#faf3e4]/65 dark:bg-black/20 border border-[#d4af37]/30 rounded-2xl focus:ring-2 focus:ring-[#d4af37]/35 focus:border-[#d4af37] outline-none transition-all shadow-sm text-foreground/90 font-medium"
                />
              </motion.div>
            )}

            {/* Wishes Input */}
            <div>
              <label
                className={`block text-[11px] md:text-xs font-semibold text-primary-deep uppercase tracking-[0.2em] mb-2 ${
                  !isEn ? "font-sinhala tracking-widest" : "font-display"
                }`}
              >
                {isEn ? "Wishes (Optional)" : "සුබ පැතුම් (Optional)"}
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={3}
                placeholder={
                  isEn
                    ? "Your wishes or message..."
                    : "ඔබගේ සුබ පැතුම් හෝ පණිවිඩය..."
                }
                className={`w-full px-5 py-3.5 bg-[#faf3e4]/65 dark:bg-black/20 border border-[#d4af37]/30 rounded-2xl focus:ring-2 focus:ring-[#d4af37]/35 focus:border-[#d4af37] outline-none transition-all shadow-sm placeholder:text-foreground/40 text-foreground/90 font-medium resize-none ${
                  !isEn && formData.message === "" ? "font-sinhala text-sm" : ""
                }`}
              />
            </div>

            {/* Submit Button */}
            <div className="pt-3 text-center">
              <button
                type="submit"
                disabled={loading}
                className={`inline-flex items-center justify-center gap-2 px-12 py-4 rounded-full bg-gold-gradient text-white border border-amber-200/50 shadow-[0_8px_22px_rgba(180,130,40,0.3)] hover:shadow-glow transition-all hover:-translate-y-0.5 active:scale-95 w-full md:w-auto disabled:opacity-50 disabled:hover:translate-y-0 disabled:cursor-not-allowed uppercase tracking-[0.22em] cursor-pointer ${
                  !isEn
                    ? "font-sinhala font-bold text-sm"
                    : "font-display text-[10px] md:text-xs"
                }`}
              >
                {loading
                  ? isEn
                    ? "Processing..."
                    : "සැකසෙමින් පවතී..."
                  : isEn
                    ? "Confirm RSVP"
                    : "තහවුරු කරන්න"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
}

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