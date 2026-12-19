"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import {
  Stethoscope,
  CloudSun,
  ShieldCheck,
  ArrowRight,
  Store,
  MessageSquareQuote,
  AlertTriangle,
  Sprout,
  ChevronRight,
} from "lucide-react";
import { POPULAR_CROPS } from "@/lib/constants";
import { useTranslation } from "@/hooks/use-translation";

function RevealWord({
  word,
  index,
  total,
  progress,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = index / total;
  const end = Math.min(1, (index + 1) / total);
  const opacity = useTransform(progress, [start, end], [0.2, 1]);
  const color = useTransform(progress, [start, end], ["hsl(0 0% 35%)", "hsl(0 0% 100%)"]);

  return (
    <motion.span style={{ opacity, color }} className="mr-[0.3em]">
      {word}
    </motion.span>
  );
}

export default function HomePage() {
  const { t, locale } = useTranslation();
  const heroRef = useRef<HTMLElement>(null);
  const testimonialRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const textY = useTransform(heroScroll, [0, 1], [0, -200]);
  const textOpacity = useTransform(heroScroll, [0, 0.5], [1, 0]);
  const dashboardY = useTransform(heroScroll, [0, 1], [0, -250]);

  const { scrollYProgress: testimonialScroll } = useScroll({
    target: testimonialRef,
    offset: ["start end", "end center"],
  });

  const quoteText =
    locale === "bn"
      ? "ফসল ডাক্তার আমাদের জমির রোগ চেনা এবং সঠিক ওষুধের মাত্রা জানা অনেক সহজ করে দিয়েছে। আগে অনুমানে স্প্রে করতাম, এখন বিসিকেভি নির্দেশিকা ও আবহাওয়া দেখে সিদ্ধান্ত নিতে পারি।"
      : locale === "hi"
      ? "फसल डॉक्टर ने हमारी फसल के रोग पहचानना और सही दवा की मात्रा जानना बेहद आसान बना दिया है। अब हम मौसम और BCKV दिशानिर्देश देखकर सही निर्णय लेते हैं।"
      : "Fasal Doctor transformed how smallholder farmers spot leaf disease and check spray weather. Instead of guessing dosages, we now cross-check BCKV guidelines and mandi rates in one clear overview.";

  const words = quoteText.split(" ");

  return (
    <div className="landing-dark -mx-4 sm:-mx-6 lg:-mx-8 -my-6 sm:-my-8 overflow-x-clip">
      {/* Section 1: Dark Liquid-Glass Hero */}
      <section
        ref={heroRef}
        className="relative min-h-screen w-full overflow-hidden flex flex-col items-center pt-16 md:pt-20 bg-black text-white"
      >
        <motion.div
          style={{ y: textY, opacity: textOpacity }}
          className="relative z-20 max-w-4xl mx-auto px-4 text-center flex flex-col items-center"
        >
          {/* Liquid Glass Tag Pill */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0 }}
            className="liquid-glass inline-flex items-center gap-2.5 px-3 py-2 rounded-lg mb-6"
          >
            <span className="bg-white text-black rounded-md text-xs sm:text-sm font-medium px-2 py-0.5">
              {locale === "bn" ? "নতুন" : locale === "hi" ? "नया" : "New"}
            </span>
            <span className="text-xs sm:text-sm font-medium text-[hsl(0_0%_65%)]">
              {locale === "bn"
                ? "BCKV ও ICAR যাচাইকৃত কৃষি ক্লিনিক"
                : locale === "hi"
                ? "BCKV एवं ICAR आधारित कृषि क्लिनिक"
                : "Say Hello to Fasal Doctor · West Bengal"}
            </span>
          </motion.div>

          {/* Hero Title with Instrument Serif Italic Accent */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-7xl tracking-[-2px] font-medium leading-tight md:leading-[1.15] mb-3"
          >
            {locale === "bn" ? (
              <>
                আপনার ফসল।
                <span className="block">
                  এক স্পষ্ট <span className="font-serif italic font-normal">সমাধান</span>।
                </span>
              </>
            ) : locale === "hi" ? (
              <>
                आपकी फसल।
                <span className="block">
                  एक स्पष्ट <span className="font-serif italic font-normal">निदान</span>।
                </span>
              </>
            ) : (
              <>
                Healthy Crops.
                <span className="block">
                  One Clear <span className="font-serif italic font-normal">Overview</span>.
                </span>
              </>
            )}
          </motion.h1>

          {/* Hero Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            style={{ color: "hsl(var(--hero-subtitle))" }}
            className="text-base sm:text-lg font-normal leading-6 opacity-90 mb-8 max-w-xl"
          >
            {locale === "bn" ? (
              <>
                ছবি থেকে রোগ নির্ণয়, আবহাওয়া পরামর্শ ও মান্ডি দর —<br />
                একই জায়গায় বাংলার কৃষকদের জন্য।
              </>
            ) : locale === "hi" ? (
              <>
                पत्ते की तस्वीर से रोग पहचान, मौसम सलाह और मंडी भाव —<br />
                किसानों के लिए एक ही भरोसेमंद मंच पर।
              </>
            ) : (
              <>
                Fasal Doctor helps farmers diagnose leaf disease, spray safely,<br />
                and track mandi prices with precision.
              </>
            )}
          </motion.p>

          {/* Primary + Secondary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            <Link href="/diagnose">
              <motion.span
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 bg-white text-black rounded-full px-8 py-3.5 text-sm sm:text-base font-medium shadow-lg hover:opacity-95 transition-opacity cursor-pointer"
              >
                <Stethoscope className="w-4 h-4" />
                <span>{t("heroCtaDiagnose")}</span>
                <ArrowRight className="w-4 h-4" />
              </motion.span>
            </Link>

            <Link href="/mandi">
              <span className="liquid-glass inline-flex items-center gap-2 text-white rounded-full px-6 py-3.5 text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer">
                <Store className="w-4 h-4 text-emerald-400" />
                <span>{t("heroCtaMandi")}</span>
              </span>
            </Link>
          </motion.div>
        </motion.div>

        {/* Full-Width Video + Floating Dashboard Preview Area */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="relative mt-10 md:mt-14 w-screen aspect-video flex items-center justify-center overflow-hidden"
          style={{ marginLeft: "calc(-50vw + 50%)" }}
        >
          <video
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260307_083826_e938b29f-a43a-41ec-a153-3d4730578ab8.mp4"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/25 to-black" />

          {/* Floating Fasal Doctor Diagnostic Preview Card (Sample Data Labeled) */}
          <motion.div
            style={{ y: dashboardY, mixBlendMode: "luminosity" }}
            className="relative z-10 max-w-5xl w-[90%] rounded-2xl border border-white/20 bg-neutral-950/85 backdrop-blur-xl p-5 sm:p-8 shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center">
                  <Sprout className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Fasal Doctor · Clinic Preview</p>
                  <p className="text-[11px] text-neutral-400">Sample diagnostic overview (not live data)</p>
                </div>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/10 text-neutral-200 border border-white/15">
                Sample Preview
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 space-y-2">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Leaf Analysis</span>
                <p className="text-base font-semibold text-white">Potato · Late Blight</p>
                <p className="text-xs text-neutral-400">Phytophthora infestans · Sample 94.5%</p>
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full w-[94%] bg-white rounded-full" />
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 space-y-2">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Spray Window</span>
                <p className="text-base font-semibold text-white">Optimal · Low Wind</p>
                <p className="text-xs text-neutral-400">Check live district forecast before spraying</p>
                <span className="inline-flex items-center gap-1 text-[11px] text-neutral-200">
                  <CloudSun className="w-3.5 h-3.5" /> Open-Meteo advisory
                </span>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 space-y-2">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider">Mandi Benchmark</span>
                <p className="text-base font-semibold text-white">Sheoraphuli · ₹1,540/q</p>
                <p className="text-xs text-neutral-400">Benchmark reference · Agmarknet schema</p>
                <span className="inline-flex items-center gap-1 text-[11px] text-neutral-200">
                  <Store className="w-3.5 h-3.5" /> Compare WB markets
                </span>
              </div>
            </div>
          </motion.div>

          {/* Bottom Gradient Fade */}
          <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-black to-transparent z-30 pointer-events-none" />
        </motion.div>
      </section>

      {/* Section 2: Scroll-Driven Word Reveal Testimonial */}
      <section
        ref={testimonialRef}
        className="min-h-screen bg-black text-white flex items-center py-24 md:py-32 px-6 sm:px-8 md:px-28"
      >
        <div className="max-w-3xl mx-auto flex flex-col items-start gap-10">
          {/* Decorative Quote Mark SVG */}
          <svg
            width="56"
            height="40"
            viewBox="0 0 56 40"
            fill="none"
            aria-hidden="true"
            className="w-14 h-10 object-contain text-white/80"
          >
            <path
              d="M14.5 40C6.5 40 0 33.8 0 25.2C0 14.5 7.4 5.2 19.6 0L22.4 4.8C14.6 8.8 11.2 13.7 10.6 18.8C12 18.2 13.6 18 15.2 18C21.2 18 25.6 22.6 25.6 28.8C25.6 35.1 20.8 40 14.5 40ZM44.5 40C36.5 40 30 33.8 30 25.2C30 14.5 37.4 5.2 49.6 0L52.4 4.8C44.6 8.8 41.2 13.7 40.6 18.8C42 18.2 43.6 18 45.2 18C51.2 18 55.6 22.6 55.6 28.8C55.6 35.1 50.8 40 44.5 40Z"
              fill="currentColor"
            />
          </svg>

          <p className="text-3xl sm:text-4xl md:text-5xl font-medium leading-[1.2] flex flex-wrap">
            {words.map((word, i) => (
              <RevealWord
                key={`${word}-${i}`}
                word={word}
                index={i}
                total={words.length}
                progress={testimonialScroll}
              />
            ))}
            <span className="text-[hsl(0_0%_65%)] ml-2">&rdquo;</span>
          </p>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full border-[3px] border-white bg-neutral-900 flex items-center justify-center text-white font-semibold text-lg">
              WB
            </div>
            <div>
              <p className="text-base font-semibold leading-7 text-white">
                {locale === "bn" ? "নমুনা কৃষক অভিজ্ঞতা" : locale === "hi" ? "उदाहरण किसान अनुभव" : "Illustrative Farmer Story"}
              </p>
              <p className="text-sm font-normal leading-5 text-[hsl(0_0%_65%)]">
                {locale === "bn"
                  ? "হুগলী জেলা · আলু ও ধান চাষী (প্রতীকী)"
                  : locale === "hi"
                  ? "हुगली जिला · आलू व धान किसान (प्रतीकात्मक)"
                  : "Hooghly District · Potato & Paddy Grower (Sample)"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Crops, Feature Pillars & Safety Disclaimer */}
      <section className="bg-black text-white border-t border-white/10 py-20 px-6 sm:px-8 md:px-20 space-y-16">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-tight">
                {t("homeTargetCropsTitle")}
              </h2>
              <p className="text-sm text-[hsl(0_0%_65%)] mt-1">
                {t("homeTargetCropsSubtitle")}
              </p>
            </div>
            <Link
              href="/crops"
              className="text-sm font-medium text-white hover:opacity-80 inline-flex items-center gap-1"
            >
              <span>{t("homeViewAll")}</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {POPULAR_CROPS.map((crop) => {
              const displayName = locale === "en" ? crop.nameEn : locale === "hi" ? crop.nameHi : crop.nameBn;
              const secondaryName = locale === "en" ? crop.nameBn : crop.nameEn;

              return (
                <Link
                  key={crop.id}
                  href={`/diagnose?crop=${encodeURIComponent(crop.nameEn)}`}
                  className="p-4 rounded-2xl bg-[hsl(0_0%_5%)] border border-[hsl(0_0%_20%)] hover:border-white/60 transition-all text-center flex flex-col items-center justify-center"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white mb-2">
                    <Sprout className="w-5 h-5" />
                  </div>
                  <h3 className="font-medium text-white text-xs sm:text-sm">{displayName}</h3>
                  <p className="text-[11px] text-[hsl(0_0%_65%)]">{secondaryName}</p>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            href="/diagnose"
            className="p-7 rounded-2xl bg-[hsl(0_0%_5%)] border border-[hsl(0_0%_20%)] hover:border-white/40 transition-colors space-y-3"
          >
            <Stethoscope className="w-6 h-6 text-white" />
            <h3 className="text-lg font-medium">{t("homeFeature1Title")}</h3>
            <p className="text-sm text-[hsl(0_0%_65%)] leading-relaxed">{t("homeFeature1Desc")}</p>
          </Link>

          <Link
            href="/assistant"
            className="p-7 rounded-2xl bg-[hsl(0_0%_5%)] border border-[hsl(0_0%_20%)] hover:border-white/40 transition-colors space-y-3"
          >
            <MessageSquareQuote className="w-6 h-6 text-white" />
            <h3 className="text-lg font-medium">{t("homeFeature2Title")}</h3>
            <p className="text-sm text-[hsl(0_0%_65%)] leading-relaxed">{t("homeFeature2Desc")}</p>
          </Link>

          <Link
            href="/mandi"
            className="p-7 rounded-2xl bg-[hsl(0_0%_5%)] border border-[hsl(0_0%_20%)] hover:border-white/40 transition-colors space-y-3"
          >
            <ShieldCheck className="w-6 h-6 text-white" />
            <h3 className="text-lg font-medium">{t("homeFeature3Title")}</h3>
            <p className="text-sm text-[hsl(0_0%_65%)] leading-relaxed">{t("homeFeature3Desc")}</p>
          </Link>
        </div>

        {/* Mandatory Advisory Safety Disclaimer */}
        <div className="max-w-7xl mx-auto p-5 rounded-2xl bg-amber-950/30 border border-amber-500/30 text-amber-100 flex items-start gap-3 text-xs sm:text-sm leading-relaxed">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p>
            {locale === "bn"
              ? "সতর্কতা: এআই রোগ নির্ণয় ও কৃষি পরামর্শ কেবল সহায়ক তথ্য — এটি ব্লক কৃষি আধিকারিক (ADA), KVK বা BCKV বিশেষজ্ঞের বিকল্প নয়। আত্মবিশ্বাসের হার মানে নিশ্চিততা নয়। সর্বদা কীটনাশকের লেবেল ও স্থানীয় নিয়ম অনুসরণ করুন।"
              : locale === "hi"
              ? "अस्वीकरण: एआई रोग निदान और कृषि सलाह केवल सहायक जानकारी है — यह स्थानीय कृषि अधिकारी (ADA), KVK या BCKV विशेषज्ञ का विकल्प नहीं है। विश्वास स्कोर निश्चितता नहीं है। हमेशा कीटनाशक लेबल और स्थानीय नियमों का पालन करें।"
              : "Advisory Disclaimer: AI diagnoses and assistant replies are advisory only and not a substitute for your local Block Agricultural Officer (ADA), KVK, or BCKV expert. Confidence scores do not guarantee certainty. Always follow the pesticide label and local regulations."}
          </p>
        </div>
      </section>
    </div>
  );
}
