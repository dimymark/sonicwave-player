import { useEffect, useRef, useState } from 'react';
import { audioEngine } from '@/lib/audioEngine';
import { cn } from '@/lib/utils';

type VisMode = 'bars' | 'waveform' | 'circular';

export function Visualizer({ isPlaying }: { isPlaying: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const [mode, setMode] = useState<VisMode>('bars');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const freqData = audioEngine.getFrequencyData();
      const timeData = audioEngine.getTimeDomainData();
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (freqData.length === 0) {
        animRef.current = requestAnimationFrame(draw);
        return;
      }

      if (mode === 'bars') {
        drawBars(ctx, freqData, w, h);
      } else if (mode === 'waveform') {
        drawWaveform(ctx, timeData, w, h);
      } else {
        drawCircular(ctx, freqData, w, h);
      }

      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [isPlaying, mode]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={600}
        height={150}
        className="w-full h-[100px] md:h-[150px] opacity-90"
      />
      <div className="absolute top-1 right-1 flex gap-1">
        {(['bars', 'waveform', 'circular'] as VisMode[]).map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={cn(
              "text-[10px] px-2 py-0.5 rounded-full transition-colors capitalize",
              mode === m ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {m === 'bars' ? 'Barras' : m === 'waveform' ? 'Onda' : 'Circular'}
          </button>
        ))}
      </div>
    </div>
  );
}

function drawBars(ctx: CanvasRenderingContext2D, data: Uint8Array, w: number, h: number) {
  const barCount = 64;
  const step = Math.floor(data.length / barCount);
  const barWidth = (w / barCount) * 0.7;
  const gap = (w / barCount) * 0.3;

  for (let i = 0; i < barCount; i++) {
    const value = data[i * step] / 255;
    const barHeight = value * h * 0.9;
    const x = i * (barWidth + gap);
    const y = h - barHeight;

    const gradient = ctx.createLinearGradient(x, h, x, y);
    gradient.addColorStop(0, 'hsl(160, 84%, 50%)');
    gradient.addColorStop(0.5, 'hsl(200, 80%, 55%)');
    gradient.addColorStop(1, 'hsl(280, 70%, 60%)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(x, y, barWidth, barHeight, [barWidth / 2, barWidth / 2, 0, 0]);
    ctx.fill();

    ctx.globalAlpha = 0.12;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(x, h, barWidth, barHeight * 0.25, [0, 0, barWidth / 2, barWidth / 2]);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawWaveform(ctx: CanvasRenderingContext2D, data: Uint8Array, w: number, h: number) {
  const gradient = ctx.createLinearGradient(0, 0, w, 0);
  gradient.addColorStop(0, 'hsl(160, 84%, 50%)');
  gradient.addColorStop(0.5, 'hsl(200, 80%, 55%)');
  gradient.addColorStop(1, 'hsl(280, 70%, 60%)');

  ctx.strokeStyle = gradient;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  const sliceWidth = w / data.length;
  let x = 0;
  for (let i = 0; i < data.length; i++) {
    const v = data[i] / 128.0;
    const y = (v * h) / 2;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
    x += sliceWidth;
  }
  ctx.stroke();

  // Glow effect
  ctx.globalAlpha = 0.3;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawCircular(ctx: CanvasRenderingContext2D, data: Uint8Array, w: number, h: number) {
  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(cx, cy) * 0.5;
  const barCount = 64;
  const step = Math.floor(data.length / barCount);

  for (let i = 0; i < barCount; i++) {
    const value = data[i * step] / 255;
    const angle = (i / barCount) * Math.PI * 2 - Math.PI / 2;
    const barLength = value * radius * 0.8;

    const x1 = cx + Math.cos(angle) * radius;
    const y1 = cy + Math.sin(angle) * radius;
    const x2 = cx + Math.cos(angle) * (radius + barLength);
    const y2 = cy + Math.sin(angle) * (radius + barLength);

    const hue = 160 + (i / barCount) * 120;
    ctx.strokeStyle = `hsl(${hue}, 80%, 55%)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Center circle
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = 'hsl(160, 84%, 50%)';
  ctx.globalAlpha = 0.15;
  ctx.fill();
  ctx.globalAlpha = 1;
}
