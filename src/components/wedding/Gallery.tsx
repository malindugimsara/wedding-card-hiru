import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow, Autoplay, Pagination, Navigation } from "swiper/modules";
import { motion } from "framer-motion";
import { useWedding } from "@/lib/wedding-context";
import { Ornament } from "./Decorations";
import { LotusDivider } from "./Ornaments";
import { supabase } from '../../supabase';
import heroFloral from "@/assets/hero-floral.webp";

import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";
import "swiper/css/navigation";

interface GalleryImage {
  id: string;
  image_url: string;
}

export const Gallery = () => {
  const { lang } = useWedding();
  const isEn = lang === "en";

  const [images, setImages] = useState<GalleryImage[]>([]);
  const [showGallery, setShowGallery] = useState<boolean>(false);
  const [loaded, setLoaded] = useState<boolean>(false);

  useEffect(() => {
    const loadGallery = async () => {
      try {
        const [settingsRes, imagesRes] = await Promise.all([
          supabase
            .from("site_settings")
            .select("show_gallery")
            .eq("id", "main")
            .single(),
          supabase
            .from("gallery_images")
            .select("id, image_url")
            .order("created_at", { ascending: false }),
        ]);

        const isVisible = settingsRes.data?.show_gallery ?? true;
        setShowGallery(isVisible);

        if (isVisible && imagesRes.data) {
          setImages(imagesRes.data as GalleryImage[]);
        }
      } catch (err) {
        console.error("Failed to load gallery:", err);
      } finally {
        setLoaded(true);
      }
    };

    loadGallery();
  }, []);

  // Gallery OFF කරලා නම් හෝ photos නැත්නම් section එක සම්පූර්ණයෙන්ම hide කරන්න
  if (!loaded || !showGallery || images.length === 0) {
    return null;
  }

  const displayImages =
    images.length > 1 && images.length < 6
      ? [...images, ...images, ...images]
      : images;

  return (
    <section
      id="gallery"
      className="relative py-16 lg:py-24 bg-[#faf6ee] dark:bg-[#120d09] overflow-hidden font-sans"
    >
      {/* Subtle Floral Background for Theme Continuity */}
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

      <div className="container relative z-10 mx-auto px-4">
        <div className="text-center mb-12">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={`uppercase text-primary-deep mb-3 ${isEn
                ? "font-display text-xs tracking-[0.4em]"
                : "font-sinhala font-semibold tracking-widest text-sm"
              }`}
          >
            {isEn ? "Captured Moments" : "සිහිවටන"}
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className={`text-gold-gradient py-2 px-2 drop-shadow-sm ${isEn
                ? "font-script text-5xl md:text-7xl"
                : "font-sinhala font-bold text-4xl md:text-6xl"
              }`}
          >
            {isEn ? "Our Gallery" : "ගැලරිය"}
          </motion.h2>

          <div className="flex justify-center mt-2 mb-2">
            <LotusDivider width="w-20 sm:w-28" />
          </div>
          <Ornament className="text-primary w-40 md:w-48 mx-auto opacity-80" />
        </div>

        <Swiper
          key={displayImages.length}
          effect="coverflow"
          grabCursor
          centeredSlides
          loop={images.length > 1}
          slidesPerView="auto"
          observer
          observeParents
          navigation={images.length > 1}
          autoplay={
            images.length > 1
              ? {
                delay: 3000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
              : false
          }
          coverflowEffect={{
            rotate: 18,
            stretch: 0,
            depth: 140,
            modifier: 1.4,
            slideShadows: false,
          }}
          pagination={images.length > 1 ? { clickable: true } : false}
          modules={[EffectCoverflow, Autoplay, Pagination, Navigation]}
          style={
            {
              "--swiper-navigation-color": "#b8862d",
              "--swiper-pagination-color": "#b8862d",
            } as React.CSSProperties
          }
          className="!pb-16"
        >
          {displayImages.map((img, i) => (
            <SwiperSlide
              key={`${img.id}-${i}`}
              className="!w-[280px] sm:!w-[340px] md:!w-[380px]"
            >
              <div className="block w-full aspect-[3/4] overflow-hidden rounded-2xl bg-[#fffdf8] dark:bg-black/50 p-2 md:p-3 border border-[#d4af37]/40 shadow-[0_10px_30px_rgba(133,86,16,0.12)] group relative">
                <div className="relative w-full h-full overflow-hidden rounded-xl border border-[#d4af37]/20">
                  <img
                    src={img.image_url}
                    alt={`Wedding moment ${i + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};