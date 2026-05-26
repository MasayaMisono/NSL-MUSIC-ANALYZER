import { useState, useEffect } from "react";
import { SongAnalysisResponse } from "../types";
import { 
  Music, 
  Activity, 
  Cpu, 
  Tag, 
  Sparkles, 
  Smile, 
  Layers, 
  BookOpen, 
  Compass, 
  Clock, 
  SlidersHorizontal,
  ChevronRight,
  Volume2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SongProfileProps {
  analysis: SongAnalysisResponse;
  language: "ja" | "en" | "both";
  setLanguage: (lang: "ja" | "en" | "both") => void;
}

export default function SongProfile({
  analysis,
  language,
  setLanguage,
}: SongProfileProps) {
  const [activeTab, setActiveTab] = useState<string>("commentary");

  // Format paragraphs nicely
  const renderParagraphs = (text: string) => {
    return text
      .split("\n")
      .filter((p) => p.trim() !== "")
      .map((p, idx) => (
        <p key={idx} className="mb-4 text-slate-600 leading-relaxed text-[15px] font-sans">
          {p}
        </p>
      ));
  };

  // Convert BPM into custom pulse animation duration
  const pulseDuration = analysis.tempoBpm ? (60 / analysis.tempoBpm).toFixed(2) : "0.5";

  // Assign distinct styles to section tags
  const getSectionColor = (section: string) => {
    const s = section.toLowerCase();
    if (s.includes("intro")) return "bg-sky-50 text-sky-700 border-sky-100";
    if (s.includes("chorus") || s.includes("hook") || s.includes("drop")) return "bg-purple-50 text-purple-700 border-purple-100";
    if (s.includes("verse")) return "bg-indigo-50 text-indigo-700 border-indigo-100";
    if (s.includes("bridge") || s.includes("interlude")) return "bg-pink-50 text-pink-700 border-pink-100";
    if (s.includes("outro") || s.includes("coda")) return "bg-rose-50 text-rose-700 border-rose-100";
    if (s.includes("solo")) return "bg-amber-50 text-amber-700 border-amber-100";
    return "bg-slate-50 text-slate-700 border-slate-100";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* 1. Header Hero Card */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 md:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 bg-indigo-600 text-white text-xs font-semibold uppercase tracking-wider rounded-full">
                {analysis.genre || "Unknown Genre"}
              </span>
              {analysis.subgenres?.slice(0, 3).map((sub, i) => (
                <span key={i} className="px-2.5 py-0.5 bg-slate-100 text-slate-600 text-xs font-medium rounded-full border border-slate-200/40">
                  {sub}
                </span>
              ))}
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl md:text-3xl font-bold font-sans tracking-tight text-slate-900 flex items-center gap-2">
                <Music className="w-6 h-6 md:w-8 md:h-8 text-indigo-500 flex-shrink-0" />
                {analysis.title || "Untitled Masterpiece"}
              </h2>
              <p className="text-slate-500 font-medium text-sm md:text-base pl-8 md:pl-10">
                Style Influence & Artist: <span className="text-slate-800">{analysis.artist || "Acoustic Essence"}</span>
              </p>
            </div>
          </div>

          {/* Speed & Key Info Panels */}
          <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
            {/* BPM Panel */}
            <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 flex flex-col justify-between min-w-[120px]">
              <span className="text-slate-400 text-xs font-mono tracking-wider flex items-center gap-1.5 uppercase">
                <span 
                  className="w-2.5 h-2.5 bg-rose-500 rounded-full inline-block animate-ping"
                  style={{ animationDuration: `${pulseDuration}s` }}
                />
                Tempo/BPM
              </span>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-bold font-sans text-slate-800 tracking-tight">
                  {analysis.tempoBpm || "---"}
                </span>
                <span className="text-xs text-slate-400 font-semibold font-mono">BPM</span>
              </div>
            </div>

            {/* Key / Scale Panel */}
            <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 flex flex-col justify-between min-w-[120px]">
              <span className="text-slate-400 text-xs font-mono tracking-wider flex items-center gap-1.5 uppercase">
                <Compass className="w-3.5 h-3.5 text-indigo-500" />
                Scale Key
              </span>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-bold font-sans text-slate-800 tracking-tight leading-none">
                  {analysis.keyScale || "---"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Mini Badges list: Moods & Instruments */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid md:grid-cols-2 gap-6">
          {/* Instruments */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-500" />
              Detected Core Instruments
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {analysis.instruments?.length > 0 ? (
                analysis.instruments.map((inst, idx) => (
                  <span key={idx} className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium rounded-lg border border-slate-200/50 transition-all flex items-center gap-1">
                    <Volume2 className="w-3 h-3 text-indigo-400" />
                    {inst}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 font-sans italic">No instruments detected.</span>
              )}
            </div>
          </div>

          {/* Mood / Vibe */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Smile className="w-3.5 h-3.5 text-indigo-500" />
              Aesthetic Moods & Vibes
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {analysis.moodVibe?.length > 0 ? (
                analysis.moodVibe.map((mood, idx) => (
                  <span key={idx} className="px-2.5 py-1 bg-gradient-to-r from-indigo-500/5 to-purple-500/5 text-slate-700 text-xs font-medium rounded-lg border border-indigo-100/60 transition-all flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-purple-400" />
                    {mood}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 font-sans italic">No moods tags specified.</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Middle Section: Dynamic Navigation & Bilingual Commentary Board */}
      <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-sm">
        {/* Toggle Panel and Language Controller */}
        <div className="px-6 py-4 bg-slate-50/70 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2 text-xs bg-slate-200 text-slate-700 font-mono font-medium rounded">AI Analysis</span>
            <h3 className="text-sm font-bold font-sans text-slate-700 uppercase tracking-wide">
              Musical Commentary Commentary
            </h3>
          </div>

          {/* Bilingual Language Selector */}
          <div className="flex items-center gap-1 bg-white border border-slate-200 p-0.5 rounded-xl self-start sm:self-auto">
            <button
              onClick={() => setLanguage("ja")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                language === "ja"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              日本語のみ
            </button>
            <button
              onClick={() => setLanguage("en")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                language === "en"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              English Only
            </button>
            <button
              onClick={() => setLanguage("both")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                language === "both"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              対訳表示 (Dual Display)
            </button>
          </div>
        </div>

        {/* Content Box */}
        <div className="p-6 md:p-8">
          <AnimatePresence mode="wait">
            {language === "ja" && (
              <motion.div
                key="ja"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="prose max-w-none prose-slate"
              >
                <div className="flex items-center gap-1.5 mb-4">
                  <BookOpen className="w-5 h-5 text-indigo-500" />
                  <span className="font-sans font-bold text-slate-800 text-base">楽曲全体解説 (Japanese)</span>
                </div>
                {renderParagraphs(analysis.commentaryJa)}
              </motion.div>
            )}

            {language === "en" && (
              <motion.div
                key="en"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="prose max-w-none prose-slate"
              >
                <div className="flex items-center gap-1.5 mb-4">
                  <BookOpen className="w-5 h-5 text-indigo-500" />
                  <span className="font-sans font-bold text-slate-800 text-base">Overall Song Commentary (English)</span>
                </div>
                {renderParagraphs(analysis.commentaryEn)}
              </motion.div>
            )}

            {language === "both" && (
              <motion.div
                key="both"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="grid md:grid-cols-2 gap-8 divide-y md:divide-y-0 md:divide-x divide-slate-100"
              >
                <div className="pb-6 md:pb-0">
                  <div className="flex items-center gap-1.5 mb-4">
                    <BookOpen className="w-5 h-5 text-indigo-500" />
                    <span className="font-sans font-bold text-slate-800 text-base">楽曲全体解説</span>
                  </div>
                  {renderParagraphs(analysis.commentaryJa)}
                </div>
                <div className="pt-6 md:pt-0 md:pl-8">
                  <div className="flex items-center gap-1.5 mb-4">
                    <BookOpen className="w-5 h-5 text-indigo-500" />
                    <span className="font-sans font-bold text-slate-800 text-base">Song Commentary</span>
                  </div>
                  {renderParagraphs(analysis.commentaryEn)}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 3. Horizontal Visual Song Structure Progress Bar */}
      {analysis.structure?.length > 0 && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm">
          <h3 className="text-sm font-bold font-sans text-slate-700 uppercase tracking-wide flex items-center gap-1.5 mb-4">
            <Clock className="w-4 h-4 text-indigo-500" />
            楽曲の構成タイムライン (Song Architecture Timeline)
          </h3>

          {/* Visual Bar representation */}
          <div className="w-full h-8 bg-slate-100 rounded-xl overflow-hidden flex border border-slate-200/40 p-1 gap-1">
            {analysis.structure.map((item, idx) => {
              const weight = 100 / analysis.structure.length;
              return (
                <div
                  key={idx}
                  className={`h-full rounded-lg transition-all text-[10px] font-mono font-bold flex items-center justify-center cursor-pointer border border-white/10 hover:opacity-90 overflow-hidden truncate ${getSectionColor(item.section)}`}
                  style={{ width: `${weight}%` }}
                  title={`${item.section} (${item.timeRange})`}
                >
                  {item.section}
                </div>
              );
            })}
          </div>

          {/* Detailed timeline table */}
          <div className="mt-6 space-y-4">
            {analysis.structure.map((item, idx) => (
              <div 
                key={idx} 
                className="flex flex-col md:flex-row md:items-start p-4 hover:bg-slate-50 border border-slate-100 rounded-2xl transition-all gap-3"
              >
                {/* Structure badge / Metadata details */}
                <div className="flex items-center justify-between md:flex-col md:items-start gap-2 md:min-w-[140px] md:max-w-[160px]">
                  <span className={`px-3 py-1 rounded-xl text-xs font-bold border ${getSectionColor(item.section)}`}>
                    {item.section}
                  </span>
                  <span className="text-xs font-mono font-semibold text-slate-400 flex items-center gap-1 pl-1">
                    <Clock className="w-3.5 h-3.5 text-slate-300" />
                    {item.timeRange}
                  </span>
                </div>

                <div className="md:pl-4 md:border-l border-slate-200/65 flex-1">
                  <AnimatePresence mode="wait">
                    {language === "ja" && (
                      <p className="text-slate-600 text-[14px] leading-relaxed font-sans">{item.descriptionJa}</p>
                    )}
                    {language === "en" && (
                      <p className="text-slate-600 text-[14px] leading-relaxed font-sans">{item.descriptionEn}</p>
                    )}
                    {language === "both" && (
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">JA</span>
                          <p className="text-slate-600 text-[13.5px] leading-relaxed font-sans">{item.descriptionJa}</p>
                        </div>
                        <div className="sm:pl-4 sm:border-l border-slate-100">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">EN</span>
                          <p className="text-slate-600 text-[13.5px] leading-relaxed font-sans">{item.descriptionEn}</p>
                        </div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Bento grid footer: Recommended Scenes & Mixing Production Notes */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recommend Scene Box */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-indigo-50 rounded-xl">
                <Activity className="w-5 h-5 text-indigo-500" />
              </div>
              <h3 className="text-sm font-bold font-sans text-slate-800 uppercase tracking-wide">
                おすすめのシーン (Recommended Settings)
              </h3>
            </div>

            <div className="space-y-4">
              {language !== "en" && (
                <div className="bg-slate-50/60 p-4 rounded-2xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">日本語</span>
                  <p className="mt-1 text-slate-600 text-sm leading-relaxed font-sans">
                    {analysis.recommendedSceneJa || "BGMとしての心地よいシーンに最適です。"}
                  </p>
                </div>
              )}
              {language !== "ja" && (
                <div className="bg-slate-50/60 p-4 rounded-2xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">English</span>
                  <p className="mt-1 text-slate-600 text-sm leading-relaxed font-sans">
                    {analysis.recommendedSceneEn || "Perfect backdrop setting for concentration or visualization."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Audio Production / Mixing Notes */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-purple-50 rounded-xl">
                <SlidersHorizontal className="w-5 h-5 text-purple-500" />
              </div>
              <h3 className="text-sm font-bold font-sans text-slate-800 uppercase tracking-wide">
                サウンド・プロダクション分析 (Production details)
              </h3>
            </div>

            <div className="space-y-4">
              {language !== "en" && (
                <div className="bg-slate-50/60 p-4 rounded-2xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">日本語</span>
                  <p className="mt-1 text-slate-600 text-sm leading-relaxed font-sans">
                    {analysis.productionNotesJa || "バランスの取れたステレオ音像と、丁寧なミキシングディテールが印象的です。"}
                  </p>
                </div>
              )}
              {language !== "ja" && (
                <div className="bg-slate-50/60 p-4 rounded-2xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">English</span>
                  <p className="mt-1 text-slate-600 text-sm leading-relaxed font-sans">
                    {analysis.productionNotesEn || "Exhibits polished dynamic ranges, dynamic spatial depth, and pristine mixes."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
