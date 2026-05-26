import React, { useState, useEffect, useRef } from "react";
import { 
  Music, 
  Upload, 
  Mic, 
  Square, 
  Info, 
  Sparkles, 
  BookOpen, 
  Clock, 
  Volume2, 
  Trash2, 
  Share2, 
  Download, 
  FileText, 
  Play, 
  Pause, 
  AlertCircle, 
  History, 
  Sliders, 
  Wrench,
  HelpCircle,
  Undo
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import AudioVisualizer from "./components/AudioVisualizer";
import { sampleSongs } from "./data/SampleMetadata";
import { SongAnalysisResponse, AnalysisHistoryItem } from "./types";

export default function App() {
  const [activeNav, setActiveNav] = useState<"analyzer" | "library" | "about">("analyzer");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisProgress, setAnalysisProgress] = useState<string>("Initializing environment...");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Results and Display Settings
  const [analysisResult, setAnalysisResult] = useState<SongAnalysisResponse | null>(sampleSongs[0].result);
  const [language, setLanguage] = useState<"ja" | "en" | "both">("both");
  
  // Audio Player State
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  
  // History Library
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);

  // Refs
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const cached = localStorage.getItem("lumina_audio_history");
      if (cached) {
        setHistory(JSON.parse(cached));
      } else {
        // Hydrate with sample songs in history initially for visual completeness
        const initialHistory: AnalysisHistoryItem[] = sampleSongs.map((sample) => ({
          id: sample.id,
          timestamp: new Date().toISOString(),
          fileName: `${sample.title}.mp3`,
          fileSize: "Sample Demo Track",
          result: sample.result
        }));
        setHistory(initialHistory);
        localStorage.setItem("lumina_audio_history", JSON.stringify(initialHistory));
      }
    } catch (e) {
      console.error("Failed to read history from local storage:", e);
    }
  }, []);

  // Sync state to local storage history helper
  const saveToHistory = (newHistory: AnalysisHistoryItem[]) => {
    setHistory(newHistory);
    try {
      localStorage.setItem("lumina_audio_history", JSON.stringify(newHistory));
    } catch (e) {
      console.error("Failed to write history to local storage:", e);
    }
  };

  // Recording timer logic
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setRecordingSeconds(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  // Audio Player element updating
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  // Play/Pause toggler
  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch((err) => {
        console.error("Playback error:", err);
      });
      setIsPlaying(true);
    }
  };

  // Seeker custom control
  const handleSeek = (value: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value;
      setCurrentTime(value);
    }
  };

  // Format second sizes
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  // File to base64 converter
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = (reader.result as string).split(",")[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  // Main fetch function to send base64 data to our server API
  const runAnalysis = async (base64Data: string, mimeType: string, fileName: string, fileSizeByte: number) => {
    setIsAnalyzing(true);
    setErrorMsg(null);
    setAnalysisProgress("Scanning acoustic frequencies...");

    const steps = [
      "Extracting stereo patterns & spectral density...",
      "Calibrating BPM count and transient dynamics...",
      "Resolving key signature harmonies via Gemini 3.5...",
      "Translating cross-cultural linguistic commentaries...",
      "Finalizing descriptive metadata structure..."
    ];

    let currentStepIdx = 0;
    const progressInterval = setInterval(() => {
      if (currentStepIdx < steps.length) {
        setAnalysisProgress(steps[currentStepIdx]);
        currentStepIdx++;
      }
    }, 1500);

    try {
      const response = await fetch("/api/analyze-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioData: base64Data,
          mimeType,
        }),
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Server responded with ${response.status} status.`);
      }

      const result: SongAnalysisResponse = await response.json();
      setAnalysisResult(result);

      // Create human readable file size
      const sizeStr = fileSizeByte ? `${(fileSizeByte / (1024 * 1024)).toFixed(2)} MB` : "Recording Clip";

      // Append to history
      const newHistoryItem: AnalysisHistoryItem = {
        id: "analysis-" + Date.now(),
        timestamp: new Date().toISOString(),
        fileName,
        fileSize: sizeStr,
        result
      };

      const updatedHistory = [newHistoryItem, ...history.filter(item => item.id !== newHistoryItem.id)];
      saveToHistory(updatedHistory);
    } catch (err: any) {
      clearInterval(progressInterval);
      console.error(err);
      setErrorMsg(err.message || "An unexpected error occurred during song cataloguing.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle uploaded files securely
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reject files larger than 12MB to protect network payload margins
    if (file.size > 12 * 1024 * 1024) {
      setErrorMsg("File is too large. Please select an audio file under 12MB for quick processing.");
      return;
    }

    setSelectedFile(file);
    // Cleanup old url
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    const currentUrl = URL.createObjectURL(file);
    setAudioUrl(currentUrl);
    setCurrentTime(0);
    setIsPlaying(false);

    try {
      const base64 = await fileToBase64(file);
      await runAnalysis(base64, file.type || "audio/mp3", file.name, file.size);
    } catch (err: any) {
      setErrorMsg("Could not convert audio file. Please try a different track format.");
    }
  };

  // Start Mic Recording
  const startRecording = async () => {
    try {
      const constraints = { audio: true };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      const options = { mimeType: "audio/webm" };
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, options);
      } catch (e) {
        // Fallback for Safari/iOS
        recorder = new MediaRecorder(stream);
      }

      mediaRecorderRef.current = recorder;
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        
        // Setup local preview audio URL
        if (audioUrl) {
          URL.revokeObjectURL(audioUrl);
        }
        const currentUrl = URL.createObjectURL(audioBlob);
        setAudioUrl(currentUrl);
        setCurrentTime(0);
        setIsPlaying(false);

        const timestampStr = new Date().toLocaleTimeString();
        const fileName = `Voice_Capture_${timestampStr.replace(/:/g, "-")}.webm`;

        const reader = new FileReader();
        reader.onloadend = async () => {
          if (reader.result) {
            const base64 = (reader.result as string).split(",")[1];
            await runAnalysis(base64, audioBlob.type, fileName, audioBlob.size);
          }
        };
        reader.readAsDataURL(audioBlob);
      };

      recorder.start();
      setIsRecording(true);
      setErrorMsg(null);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Unable to access microphone. Please confirm system & browser permissions.");
    }
  };

  // Stop Mic Recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      // Stop all mic tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    }
  };

  // Select item from history library
  const handleSelectHistoryItem = (item: AnalysisHistoryItem) => {
    setAnalysisResult(item.result);
    setSelectedFile(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setCurrentTime(0);
    setIsPlaying(false);
    setErrorMsg(null);
    setActiveNav("analyzer");
  };

  // Delete history item
  const handleDeleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter((item) => item.id !== id);
    saveToHistory(updated);
  };

  // Clear all history
  const handleClearAllHistory = () => {
    if (window.confirm("Are you sure you want to completely wipe your catalog library?")) {
      saveToHistory([]);
      setAnalysisResult(null);
    }
  };

  // Format code helper for metadata export
  const exportMetadataAsJSON = () => {
    if (!analysisResult) return;
    const blob = new Blob([JSON.stringify(analysisResult, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${analysisResult.title.replace(/\s+/g, "_")}_metadata.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Color mappings for block timelines
  const getTimelineSegmentClass = (section: string) => {
    const s = section.toLowerCase();
    if (s.includes("intro")) return "bg-amber-500/20 text-amber-500 border-amber-500/40 hover:bg-amber-500/30";
    if (s.includes("chorus") || s.includes("hook") || s.includes("drop")) return "bg-orange-500/20 text-orange-400 border-orange-500/40 hover:bg-orange-500/30";
    if (s.includes("verse")) return "bg-yellow-500/10 text-yellow-500 border-yellow-500/30 hover:bg-yellow-500/20";
    if (s.includes("bridge") || s.includes("interlude")) return "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/30";
    if (s.includes("outro")) return "bg-red-500/20 text-red-400 border-red-500/40 hover:bg-red-500/30";
    return "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700";
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#e0e0e0] font-sans flex flex-col justify-between overflow-x-hidden antialiased select-none">
      {/* 1. Navigation Header Bar (Sophisticated Dark Mode) */}
      <nav className="h-16 px-6 md:px-12 border-b border-white/14 flex items-center justify-between bg-[#0c0c0c] sticky top-0 z-50 shadow-lg select-none">
        <div className="flex items-center gap-3">
          <div className="flex items-baseline">
            <span className="text-sm md:text-base tracking-[0.18em] font-bold uppercase text-white font-sans">
              NSL Music Analyzer
            </span>
          </div>
        </div>

        {/* Header Tabs */}
        <div className="flex gap-4 md:gap-8 text-xs uppercase tracking-widest text-white/50">
          <button 
            onClick={() => setActiveNav("analyzer")} 
            className={`cursor-pointer transition-all pb-1 hover:text-white ${activeNav === "analyzer" ? "text-white border-b-2 border-amber-500 font-semibold" : ""}`}
          >
            Analyzer
          </button>
          <button 
            onClick={() => setActiveNav("library")} 
            className={`cursor-pointer transition-all pb-1 hover:text-white ${activeNav === "library" ? "text-white border-b-2 border-amber-500 font-semibold" : ""}`}
          >
            Library ({history.length})
          </button>
          <button 
            onClick={() => setActiveNav("about")} 
            className={`cursor-pointer transition-all pb-1 hover:text-white ${activeNav === "about" ? "text-white border-b-2 border-amber-500 font-semibold" : ""}`}
          >
            Guide
          </button>
        </div>
      </nav>

      {/* 2. Hidden Audio Element for Player */}
      {audioUrl && (
        <audio 
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleAudioEnded}
          className="hidden"
        />
      )}

      {/* 3. Main Frame Application Wrapper */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-[calc(100vh-6rem)]">
        
        {/* Dynamic Display Router based on Active Navigation Tab */}
        <AnimatePresence mode="wait">
          {activeNav === "analyzer" && (
            <div className="flex-1 flex flex-col lg:flex-row w-full">
              
              {/* LEFT SIDEBAR: Audio Input Controllers & Live Info */}
              <aside className="w-full lg:w-[350px] xl:w-[380px] bg-[#0a0a0a] border-r border-white/10 p-6 md:p-8 flex flex-col gap-6 select-none shrink-0">
                
                {/* Visual Cover Album Box Removed per User Request */}
                <div className="space-y-1 pb-4 border-b border-white/5">
                  <span className="text-[10px] text-amber-500 uppercase tracking-[0.2em] font-mono block pl-1">
                    NOW ANALYZING
                  </span>
                  <h3 className="text-xl font-serif italic text-white pl-1 truncate" title={analysisResult ? analysisResult.title : "No Audio Loaded"}>
                    {analysisResult ? analysisResult.title : "No Audio Loaded"}
                  </h3>
                </div>

                {/* Ambient Real-time wave visualizer (Linked to microphone or playback) */}
                <div className="space-y-2">
                  <span className="text-[10px] text-white/40 uppercase tracking-[0.2em] block font-mono pl-1">
                    Spectral Profiler
                  </span>
                  <AudioVisualizer 
                    isRecording={isRecording} 
                    stream={streamRef.current} 
                    isPlaying={isPlaying} 
                  />
                </div>

                {/* Preset Speed & Scale Info Metrics (If analysis is present) */}
                {analysisResult && (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-4 bg-white/5 rounded-xl border border-white/10 hover:border-white/20 transition-all">
                      <p className="text-[9px] text-white/40 uppercase font-mono tracking-wider mb-1">
                        Est. Tempo
                      </p>
                      <p className="text-lg font-mono font-bold text-amber-500">
                        {analysisResult.tempoBpm || "---"} <span className="text-[10px] text-white/60 font-semibold font-sans">BPM</span>
                      </p>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl border border-white/10 hover:border-white/20 transition-all">
                      <p className="text-[9px] text-white/40 uppercase font-mono tracking-wider mb-1">
                        Est. Key Signature
                      </p>
                      <p className="text-lg font-mono font-bold text-amber-500 truncate" title={analysisResult.keyScale}>
                        {analysisResult.keyScale || "---"}
                      </p>
                    </div>
                  </div>
                )}

                {/* INPUT ZONE: Capture / Upload files and Mic Control panel */}
                <div className="space-y-3 pt-2">
                  <span className="text-[10px] text-white/40 uppercase tracking-[0.2em] block font-mono pl-1">
                    Feed Audio Source
                  </span>

                  <div className="flex flex-col gap-2">
                    {/* Micro & Trigger buttons */}
                    <div className="flex gap-2">
                      {isRecording ? (
                        <button
                          onClick={stopRecording}
                          className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-[0_0_12px_rgba(220,38,38,0.2)] flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Square className="w-3.5 h-3.5 fill-white" />
                          Stop Rec ({formatTime(recordingSeconds)})
                        </button>
                      ) : (
                        <button
                          onClick={startRecording}
                          disabled={isAnalyzing}
                          className="flex-1 py-3 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          <Mic className="w-4 h-4 text-white" />
                          Record Mic
                        </button>
                      )}

                      {/* Manual File Selector Trigger */}
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isAnalyzing || isRecording}
                        className="py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl transition-all flex items-center justify-center cursor-pointer disabled:opacity-40"
                        title="Upload audio track from your files"
                      >
                        <Upload className="w-4 h-4 text-white/80" />
                      </button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        accept="audio/*"
                        className="hidden"
                      />
                    </div>

                    {/* JSON file export button (replacing previous info hint) */}
                    <button
                      onClick={exportMetadataAsJSON}
                      disabled={!analysisResult}
                      className="w-full p-2.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-30 disabled:cursor-not-allowed group shadow-[0_0_10px_rgba(245,158,11,0.05)]"
                      title="JSONファイルに書き出し"
                    >
                      <Download className="w-3.5 h-3.5 text-amber-500 shrink-0 group-hover:scale-110 transition-transform" />
                      <span className="text-xs text-amber-500 font-sans font-bold tracking-wider">
                        JSONファイルに書き出し
                      </span>
                    </button>
                  </div>
                </div>

                {/* AUDIO CONTROLLER PLAYER (If file or capture is loaded) */}
                {audioUrl && (
                  <div className="p-4 bg-white/5 rounded-xl border border-white/10 space-y-3 mt-auto">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-white/50 font-mono font-bold tracking-wider uppercase">
                        Playback Monitor
                      </span>
                      <span className="text-[10px] text-white/40 font-mono">
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </span>
                    </div>

                    {/* Slider scrubber */}
                    <div className="relative">
                      <input 
                        type="range"
                        min="0"
                        max={duration || 100}
                        value={currentTime}
                        onChange={(e) => handleSeek(parseFloat(e.target.value))}
                        className="w-full accent-amber-500 h-1 bg-white/10 rounded-lg cursor-pointer transition-all hover:bg-white/20"
                      />
                    </div>

                    {/* Play/Pause control row */}
                    <div className="flex justify-center">
                      <button
                        onClick={togglePlay}
                        className="w-10 h-10 rounded-full bg-amber-500 text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-[0_0_10px_rgba(245,158,11,0.3)] cursor-pointer"
                      >
                        {isPlaying ? (
                          <Pause className="w-4 h-4 fill-black" />
                        ) : (
                          <Play className="w-4 h-4 fill-black ml-0.5" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Preset Chips Box to Quick-Test Application */}
                <div className="space-y-2 pt-2 border-t border-white/5">
                  <span className="text-[10px] text-white/40 uppercase tracking-[0.2em] block font-mono pl-1">
                    サンプルプリセット
                  </span>
                  <div className="flex flex-col gap-1.5">
                    {sampleSongs.map((sample) => (
                      <button
                        key={sample.id}
                        onClick={() => {
                          setAnalysisResult(sample.result);
                          setSelectedFile(null);
                          if (audioUrl) {
                            URL.revokeObjectURL(audioUrl);
                          }
                          setAudioUrl(null);
                          setErrorMsg(null);
                        }}
                        className={`w-full py-1.5 px-3 rounded-lg text-[11px] font-mono border text-left transition-all flex items-center justify-between ${
                          analysisResult?.title === sample.result.title
                            ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                            : "bg-[#0b0b0b] hover:bg-white/5 border-white/5 text-slate-400 hover:text-white"
                        }`}
                      >
                        <span className="truncate max-w-[200px]">{sample.title}</span>
                        <span className="text-[9px] text-white/30 shrink-0 font-serif italic font-medium">{sample.length}</span>
                      </button>
                    ))}
                  </div>
                </div>


              </aside>

              {/* RIGHT CONTENT WORKSPACE: Deep commentaries & Music elements output */}
              <section className="flex-1 flex flex-col bg-[#080808]">
                
                {/* Language Select Mode & Quick Navigation Tab */}
                <div className="h-14 flex border-b border-white/10 select-none bg-[#0a0a0a]/50 sticky top-16 z-40">
                  <button
                    onClick={() => setLanguage("ja")}
                    className={`flex-1 flex items-center justify-center transition-all border-r border-white/10 hover:bg-white/[0.02] cursor-pointer ${
                      language === "ja" ? "bg-white/[0.04] text-amber-500" : "text-white/40"
                    }`}
                  >
                    <span className="text-[11px] uppercase tracking-widest font-mono font-normal" style={{ fontWeight: "normal", fontSize: "16px" }}>日本語解説 ONLY</span>
                  </button>
                  <button
                    onClick={() => setLanguage("en")}
                    className={`flex-1 flex items-center justify-center transition-all border-r border-white/10 hover:bg-white/[0.02] cursor-pointer ${
                      language === "en" ? "bg-white/[0.04] text-amber-500" : "text-white/40"
                    }`}
                  >
                    <span className="text-[11px] uppercase tracking-widest font-mono font-normal" style={{ fontWeight: "normal", fontSize: "16px" }}>ENGLISH ONLY</span>
                  </button>
                  <button
                    onClick={() => setLanguage("both")}
                    className={`flex-1 flex items-center justify-center transition-all hover:bg-white/[0.02] cursor-pointer ${
                      language === "both" ? "bg-white/[0.04] text-amber-500" : "text-white/40"
                    }`}
                  >
                    <span className="text-[11px] uppercase tracking-widest font-mono font-normal" style={{ fontWeight: "normal", fontSize: "15px" }}>対訳</span>
                  </button>
                </div>

                {/* Active results loading or error messaging */}
                <div className="flex-1 p-6 md:p-10 overflow-y-auto max-h-[calc(100vh-10rem)] space-y-8 scrollbar-thin">
                  
                  {isAnalyzing && (
                    <div className="w-full h-[400px] flex flex-col items-center justify-center text-center space-y-4">
                      <div className="relative w-16 h-16">
                        <div className="absolute inset-0 rounded-full border-4 border-amber-500/10 animate-ping"></div>
                        <div className="w-16 h-16 rounded-full border-4 border-amber-500/10 border-t-amber-500 animate-spin"></div>
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-lg font-serif italic text-white">Generating Audio Review Map</h3>
                        <p className="text-xs text-amber-500 font-mono tracking-wider animate-pulse">{analysisProgress}</p>
                      </div>
                      <p className="text-xs text-white/40 font-sans max-w-sm leading-relaxed">
                        Gemini is currently assessing the uploaded frequencies, timbre, transients, and harmony grids. This takes around 5-8 seconds.
                      </p>
                    </div>
                  )}

                  {errorMsg && (
                    <div className="p-6 bg-red-950/20 border border-red-500/30 rounded-2xl flex items-start gap-4 max-w-2xl mx-auto">
                      <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <h4 className="text-sm font-semibold text-white">Acoustic Analysis Halted</h4>
                        <p className="text-xs text-red-300 leading-relaxed">{errorMsg}</p>
                        <button
                          onClick={() => setErrorMsg(null)}
                          className="mt-3 text-[10px] text-amber-500 uppercase tracking-widest font-mono font-bold hover:underline cursor-pointer"
                        >
                          Dismiss Notification
                        </button>
                      </div>
                    </div>
                  )}

                  {!isAnalyzing && !errorMsg && !analysisResult && (
                    <div className="text-center py-20 max-w-md mx-auto space-y-4">
                      <div className="w-16 h-16 bg-white/[0.02] border border-white/10 rounded-full flex items-center justify-center mx-auto text-amber-500">
                        <Music className="w-8 h-8" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xl font-serif italic text-white">Upload Frequencies</h3>
                        <p className="text-xs text-white/50 leading-relaxed font-sans">
                          Wipe the slate clean and feed standard WAV/MP3 recordings to start analyzing deep harmonics, structure sequences and dual commentaries.
                        </p>
                      </div>
                      <div className="flex justify-center gap-2 pt-2">
                        <button 
                          onClick={() => fileInputRef.current?.click()}
                          className="py-2.5 px-6 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold uppercase tracking-widest rounded-lg transition-all"
                        >
                          Select Local Track
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ACTIVE RESULTS CONTAINER */}
                  {!isAnalyzing && !errorMsg && analysisResult && (
                    <div className="space-y-10">
                      
                      {/* Bilingual Overview Review Column layout */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 divide-y md:divide-y-0 md:divide-x divide-white/10">
                        
                        {/* English Side */}
                        {(language === "en" || language === "both") && (
                          <article className="space-y-6 flex flex-col justify-between">
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <span className="text-[9px] text-amber-500 tracking-widest uppercase font-mono pl-0.5 block">Review Spectrum</span>
                                <h3 className="text-3xl font-serif text-white leading-tight">Harmonic Analysis</h3>
                                <div className="h-[2px] w-12 bg-amber-500"></div>
                              </div>
                              <div className="space-y-4 text-sm leading-relaxed text-slate-300 font-serif">
                                {analysisResult.commentaryEn.split("\n").map((para, i) => (
                                  <p key={i}>{para}</p>
                                ))}
                              </div>
                            </div>
                            <div className="pt-6 border-t border-white/5">
                              <span className="text-[10px] text-amber-500 font-mono font-bold tracking-wider uppercase">Style tag: {analysisResult.genre} / {analysisResult.subgenres?.[0] || "Acoustic"}</span>
                            </div>
                          </article>
                        )}

                        {/* Japanese Side */}
                        {(language === "ja" || language === "both") && (
                          <article className={`space-y-6 flex flex-col justify-between ${language === "both" ? "pt-8 md:pt-0 md:pl-8" : ""}`}>
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <span className="text-[9px] text-amber-500 tracking-widest uppercase font-mono pl-0.5 block">総合楽曲評価マップ</span>
                                <h3 className="text-3xl font-serif text-white/85 leading-tight">楽曲構造レゾナンス</h3>
                                <div className="h-[2px] w-12 bg-white/30"></div>
                              </div>
                              <div className="space-y-4 text-sm leading-loose text-slate-400" style={{ fontFamily: "system-ui" }}>
                                {analysisResult.commentaryJa.split("\n").map((para, i) => (
                                  <p key={i}>{para}</p>
                                ))}
                              </div>
                            </div>
                            <div className="pt-6 border-t border-white/5">
                              <span className="text-[10px] text-white/40 font-mono tracking-wider">ジャンルタグ：{analysisResult.genre} / {analysisResult.subgenres?.[1] || "アコースティック"}</span>
                            </div>
                          </article>
                        )}

                      </div>

                      {/* Timeline Structure Progression Segment */}
                      {analysisResult.structure?.length > 0 && (
                        <div className="bg-[#0b0b0b] border border-white/10 rounded-2xl p-6 md:p-8 space-y-6">
                          <div className="space-y-1">
                            <h4 className="text-xs text-amber-500 font-mono tracking-widest uppercase font-bold">
                              Chronology Timeline
                            </h4>
                            <h3 className="text-xl font-serif text-white">
                              楽曲アーキテクチャ進行 (Structural Breakdown)
                            </h3>
                          </div>

                          {/* Linear Progression Representation Block */}
                          <div className="w-full bg-[#141414] border border-white/5 rounded-xl p-1 flex gap-1 h-9 select-none">
                            {analysisResult.structure.map((part, idx) => (
                              <div
                                key={idx}
                                className={`flex-1 h-full rounded-md text-[10px] font-semibold tracking-wider font-mono flex items-center justify-center border transition-all cursor-pointer ${getTimelineSegmentClass(part.section)}`}
                                title={`${part.section} | ${part.timeRange}`}
                              >
                                {part.section}
                              </div>
                            ))}
                          </div>

                          {/* Detailed Timeline Table rows */}
                          <div className="divide-y divide-white/5 pt-2">
                            {analysisResult.structure.map((item, idx) => (
                              <div key={idx} className="py-4 flex flex-col md:flex-row md:items-start gap-4">
                                <div className="flex items-center justify-between md:flex-col md:items-start md:min-w-[130px] shrink-0 gap-2">
                                  <span className="px-2.5 py-0.5 border border-amber-500/20 text-amber-400 bg-amber-500/5 rounded-md text-[11px] font-mono font-bold uppercase tracking-wider">
                                    {item.section}
                                  </span>
                                  <span className="text-[10px] text-white/40 font-mono tracking-wider flex items-center gap-1.5 pl-0.5">
                                    <Clock className="w-3 h-3 text-white/20" />
                                    {item.timeRange}
                                  </span>
                                </div>
                                <div className="flex-1 text-[13px] leading-relaxed">
                                  <AnimatePresence mode="wait">
                                    {language === "ja" && (
                                      <p className="text-slate-400 leading-loose">{item.descriptionJa}</p>
                                    )}
                                    {language === "en" && (
                                      <p className="text-slate-300">{item.descriptionEn}</p>
                                    )}
                                    {language === "both" && (
                                      <div className="grid sm:grid-cols-2 gap-4">
                                        <p className="text-slate-400 leading-loose pr-2 sm:border-r border-white/5 text-[12.5px]">{item.descriptionJa}</p>
                                        <p className="text-slate-300 text-[12.5px]">{item.descriptionEn}</p>
                                      </div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Interactive metadata details grid (Scene Recommendation & Audio Production Mix notes) */}
                      <div className="grid md:grid-cols-2 gap-6 select-none">
                        
                        {/* Scene Match box */}
                        <div className="p-6 bg-white/[0.02] border border-white/10 rounded-2xl space-y-4">
                          <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                            <h4 className="text-xs text-white/50 tracking-widest uppercase font-mono">
                              空間シーン・マッチング (Ambient Settings)
                            </h4>
                          </div>

                          <div className="space-y-3">
                            {(language === "ja" || language === "both") && (
                              <div>
                                <span className="text-[9px] text-amber-500 font-mono font-bold tracking-widest uppercase">JA</span>
                                <p className="text-slate-400 text-[13px] leading-loose">{analysisResult.recommendedSceneJa}</p>
                              </div>
                            )}
                            {(language === "en" || language === "both") && (
                              <div className={`${language === "both" ? "pt-2 border-t border-white/5" : ""}`}>
                                <span className="text-[9px] text-amber-500 font-mono font-bold tracking-widest uppercase">EN</span>
                                <p className="text-slate-300 text-[13px] leading-relaxed">{analysisResult.recommendedSceneEn}</p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Production details block */}
                        <div className="p-6 bg-white/[0.02] border border-white/10 rounded-2xl space-y-4">
                          <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                            <h4 className="text-xs text-white/50 tracking-widest uppercase font-mono">
                              エンジニアリング分析 (Mixing Production Notes)
                            </h4>
                          </div>

                          <div className="space-y-3">
                            {(language === "ja" || language === "both") && (
                              <div>
                                <span className="text-[9px] text-orange-400 font-mono font-bold tracking-widest uppercase">JA</span>
                                <p className="text-slate-400 text-[13px] leading-loose">{analysisResult.productionNotesJa}</p>
                              </div>
                            )}
                            {(language === "en" || language === "both") && (
                              <div className={`${language === "both" ? "pt-2 border-t border-white/5" : ""}`}>
                                <span className="text-[9px] text-orange-400 font-mono font-bold tracking-widest uppercase">EN</span>
                                <p className="text-slate-300 text-[13px] leading-relaxed">{analysisResult.productionNotesEn}</p>
                              </div>
                            )}
                          </div>
                        </div>

                      </div>

                      {/* Key Instruments & Vibes display badges list */}
                      <div className="grid md:grid-cols-2 gap-6 select-none bg-white/[0.01] border border-white/5 rounded-xl p-4">
                        <div className="space-y-2">
                          <h5 className="text-[10px] text-white/40 font-mono font-bold uppercase tracking-wider">
                            Primary Instruments
                          </h5>
                          <div className="flex flex-wrap gap-1.5">
                            {analysisResult.instruments?.map((inst, i) => (
                              <span key={i} className="px-2 py-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[11px] rounded transition-all">
                                🎻 {inst}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <h5 className="text-[10px] text-white/40 font-mono font-bold uppercase tracking-wider">
                            Atmosphere tags
                          </h5>
                          <div className="flex flex-wrap gap-1.5">
                            {analysisResult.moodVibe?.map((mood, i) => (
                              <span key={i} className="px-2 py-1 bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] rounded transition-all">
                                ✨ {mood}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                    </div>
                  )}

                </div>
              </section>

            </div>
          )}

          {/* LIBRARY / PAST LIST HISTORY VIEW */}
          {activeNav === "library" && (
            <motion.div 
              key="library"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 w-full max-w-5xl mx-auto p-6 md:p-12 space-y-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
                <div className="space-y-1">
                  <h2 className="text-3xl font-serif text-white flex items-center gap-2">
                    <History className="w-8 h-8 text-amber-500" />
                    Acoustic Library Room
                  </h2>
                  <p className="text-xs text-white/50 font-sans">
                    以前に分析した、ローカルにキャッシュされている楽曲設計データを閲覧できます。
                  </p>
                </div>

                {history.length > 0 && (
                  <button
                    onClick={handleClearAllHistory}
                    className="self-start sm:self-auto py-2.5 px-5 border border-red-500/30 hover:border-red-500/60 bg-red-500/5 text-red-400 hover:text-red-300 text-xs font-mono font-bold uppercase tracking-widest rounded-xl transition-all cursor-pointer flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Wipe Library
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="text-center py-24 bg-white/[0.01] border border-white/5 rounded-3xl space-y-4">
                  <FileText className="w-12 h-12 text-white/20 mx-auto" />
                  <p className="text-sm text-white/40 font-mono">Your metadata cabinet is completely empty.</p>
                  <button
                    onClick={() => setActiveNav("analyzer")}
                    className="py-2.5 px-6 bg-amber-500 text-black font-mono font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-amber-400 transition-all cursor-pointer"
                  >
                    Go Back & Load Songs
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 select-none">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleSelectHistoryItem(item)}
                      className="p-5 bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-amber-500/30 rounded-2xl transition-all flex items-center justify-between gap-6 cursor-pointer group shadow-md"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-12 h-12 bg-[#0c0c0c] border border-white/10 text-amber-500 rounded-xl flex items-center justify-center group-hover:scale-105 transition-all">
                          <Music className="w-5 h-5 text-amber-500" />
                        </div>
                        <div className="space-y-1 min-w-0">
                          <h4 className="text-base font-serif text-white/95 group-hover:text-amber-500 transition-colors truncate">
                            {item.result.title}
                          </h4>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/40 font-mono">
                            <span className="text-white/60 font-medium">{item.result?.artist}</span>
                            <span>•</span>
                            <span>{item.result?.genre}</span>
                            <span>•</span>
                            <span>{item.fileSize}</span>
                            <span>•</span>
                            <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          onClick={(e) => handleDeleteHistoryItem(item.id, e)}
                          className="p-2.5 bg-white/5 hover:bg-red-500/10 border border-white/5 hover:border-red-500/25 rounded-xl text-white/40 hover:text-red-400 transition-all cursor-pointer"
                          title="Delete historical catalog mapping"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* GUIDE / DOCUMENTATION VIEW */}
          {activeNav === "about" && (
            <motion.div 
              key="guide"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 w-full max-w-4xl mx-auto p-6 md:p-12 space-y-8"
            >
              <div className="border-b border-white/10 pb-6">
                <h2 className="text-3xl font-serif text-white flex items-center gap-2">
                  <HelpCircle className="w-8 h-8 text-amber-500" />
                  操作ガイド
                </h2>
                <p className="text-xs text-white/50 font-sans mt-1">
                  Luminaオーディオアナライザーがどのように楽曲の特徴を評価し、メタデータを書き出すかを解説します。
                </p>
              </div>

              <div className="grid gap-6 text-sm leading-relaxed text-slate-300">
                <div className="space-y-3">
                  <h3 className="text-lg font-serif text-white">仕組みについて</h3>
                  <p>
                    Lumina Audioは、オーディオのボーカルおよびインストゥルメンタル構成要素をサーバー側のGemini 3.5 Flashモデルに直接送信します。ニューラルネットワーク構造により、オーディオスペクトルのキー周波数、時間的過渡特性、周囲の音色、および倍音構成（ハーモニックレイアウト）を分析・評価します。
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-6 pt-4">
                  <div className="p-6 bg-white/[0.02] border border-white/10 rounded-2xl space-y-3">
                    <span className="text-[9px] text-amber-400 font-mono tracking-widest uppercase block">推奨環境</span>
                    <h4 className="text-base font-serif text-white">マイク録音</h4>
                    <p className="text-xs text-white/50">
                      スピーキング、歌唱、メロディの口笛、コードのハミング、あるいは短いアコースティック演奏の収録に適しています。正確なキー検出を行うため、室内の環境ノイズが極力少ない状態で録音してください。
                    </p>
                  </div>

                  <div className="p-6 bg-white/[0.02] border border-white/10 rounded-2xl space-y-3">
                    <span className="text-[9px] text-amber-400 font-mono tracking-widest uppercase block">フォーマット</span>
                    <h3 className="text-base font-serif text-white">対応フォーマットとアップロード制限</h3>
                    <p className="text-xs text-white/50">
                      一般的な音声フォーマット（.MP3, .WAV, .M4Aなど）に対応しています。ファイルサイズの上限は12MBです。数分にわたる長い楽曲の場合は、スムーズにアップロードできるように、あらかじめ30〜45秒程度の代表的なクリップに変換してから読み込んでください。
                    </p>
                  </div>
                </div>

                <div className="pt-6 space-y-3">
                  <h3 className="text-lg font-serif text-white">対訳（バイリンガル）分析アーキテクチャ</h3>
                  <p>
                    すべての分析結果には、プロの音楽用語を交えて精緻に設計された日本語と英語の解説が含まれています。「対訳」表示モードを有効にすることで、両方の言語の楽曲構造や詳細なレビューを左右に並べて同時に読み進めることができます。
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* 4. Sophisticated Footer / Status Bar (Perfect Theme Alignment) */}
      <footer className="h-10 px-6 md:px-12 border-t border-white/10 flex items-center justify-between bg-[#080808] text-[10px] tracking-widest font-mono text-white/30 select-none">
        <div>Engine: Gemini-3.5-Flsh Core V4.4</div>
        <div className="hidden sm:flex gap-6">
          <span>Format: Lossless JSON Stream Converter</span>
          <span>Sample Rate: 44.1kHz optimized</span>
        </div>
        <div>Acoustic Analyzer: Active</div>
      </footer>
    </div>
  );
}
