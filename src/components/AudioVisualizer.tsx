import { useEffect, useRef } from "react";

interface AudioVisualizerProps {
  isRecording: boolean;
  stream: MediaStream | null;
  isPlaying?: boolean;
}

export default function AudioVisualizer({
  isRecording,
  stream,
  isPlaying = false,
}: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle high DPI displays
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    // If active recording and stream exists, set up Web Audio API
    if (isRecording && stream) {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const audioCtx = new AudioContextClass();
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;

        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);

        audioContextRef.current = audioCtx;
        analyserRef.current = analyser;
        sourceRef.current = source;
      } catch (err) {
        console.error("Failed to initialize AudioContext visualizer:", err);
      }
    }

    const bufferLength = analyserRef.current ? analyserRef.current.frequencyBinCount : 64;
    const dataArray = new Uint8Array(bufferLength);
    let offset = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw background visual grid
      ctx.strokeStyle = "rgba(226, 232, 240, 0.4)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      for (let i = 1; i < 6; i++) {
        const x = (width / 6) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      if (isRecording && analyserRef.current) {
        // Real-time audio analyzer graph
        analyserRef.current.getByteFrequencyData(dataArray);

        const barWidth = (width / bufferLength) * 1.5;
        let barHeight;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          barHeight = (dataArray[i] / 255) * (height * 0.85);

          // Deep modern indigo-to-slate gradient style
          const gradient = ctx.createLinearGradient(0, height / 2 - barHeight / 2, 0, height / 2 + barHeight / 2);
          gradient.addColorStop(0, "rgba(99, 102, 241, 0.95)"); // Indigo-500
          gradient.addColorStop(0.5, "rgba(168, 85, 247, 0.8)"); // Purple-500
          gradient.addColorStop(1, "rgba(99, 102, 241, 0.95)");

          ctx.fillStyle = gradient;
          const roundedY = height / 2 - barHeight / 2;
          ctx.beginPath();
          if (typeof ctx.roundRect === "function") {
            ctx.roundRect(x, roundedY, barWidth - 2, barHeight, 3);
          } else {
            ctx.rect(x, roundedY, barWidth - 2, barHeight);
          }
          ctx.fill();

          x += barWidth;
        }
      } else {
        // Idle or Playback ambient wave (simulated)
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";

        const now = Date.now() / 150;
        const totalWaves = 3;

        for (let w = 0; w < totalWaves; w++) {
          ctx.beginPath();
          const opacity = 0.85 - w * 0.25;
          const frequency = 0.015 + w * 0.005;
          const amplitude = isPlaying ? 24 - w * 6 : 8 - w * 2;
          const speed = isPlaying ? now * 1.5 : now * 0.4;

          const gradient = ctx.createLinearGradient(0, 0, width, 0);
          if (w === 0) {
            gradient.addColorStop(0, `rgba(99, 102, 241, ${opacity})`);
            gradient.addColorStop(0.5, `rgba(168, 85, 247, ${opacity})`);
            gradient.addColorStop(1, `rgba(59, 130, 246, ${opacity})`);
          } else if (w === 1) {
            gradient.addColorStop(0, `rgba(14, 165, 233, ${opacity})`);
            gradient.addColorStop(1, `rgba(99, 102, 241, ${opacity})`);
          } else {
            gradient.addColorStop(0, `rgba(168, 85, 247, ${opacity})`);
            gradient.addColorStop(1, `rgba(236, 72, 153, ${opacity})`);
          }

          ctx.strokeStyle = gradient;

          for (let x = 0; x < width; x += 2) {
            const y = height / 2 + Math.sin(x * frequency + speed) * amplitude;
            if (x === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.stroke();
        }
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, [isRecording, stream, isPlaying]);

  return (
    <div id="visualizer-container" className="relative w-full h-32 bg-slate-900/5 rounded-2xl border border-slate-200/60 overflow-hidden flex items-center justify-center p-1">
      <canvas ref={canvasRef} className="w-full h-full block" />
      {isRecording && (
        <span className="absolute top-3 right-3 flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
        </span>
      )}
    </div>
  );
}
