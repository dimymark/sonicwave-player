import { useState, useEffect, useRef, useCallback } from 'react';
import { FileText, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface LyricLine {
  time: number; // seconds
  text: string;
}

interface LyricsViewerProps {
  currentTime: number;
  isPlaying: boolean;
}

function parseLRC(content: string): LyricLine[] {
  const lines: LyricLine[] = [];
  const regex = /\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    const min = parseInt(match[1]);
    const sec = parseInt(match[2]);
    const ms = parseInt(match[3].padEnd(3, '0'));
    const time = min * 60 + sec + ms / 1000;
    const text = match[4].trim();
    if (text) lines.push({ time, text });
  }
  return lines.sort((a, b) => a.time - b.time);
}

export function LyricsViewer({ currentTime, isPlaying }: LyricsViewerProps) {
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (lyrics.length === 0) return;
    let idx = -1;
    for (let i = lyrics.length - 1; i >= 0; i--) {
      if (currentTime >= lyrics[i].time) { idx = i; break; }
    }
    setActiveIndex(idx);
  }, [currentTime, lyrics]);

  useEffect(() => {
    if (activeIndex < 0 || !containerRef.current) return;
    const el = containerRef.current.children[activeIndex] as HTMLElement;
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [activeIndex]);

  const handleLoadLRC = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.lrc,.txt';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const content = ev.target?.result as string;
        setLyrics(parseLRC(content));
      };
      reader.readAsText(file);
    };
    input.click();
  }, []);

  if (lyrics.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-6">
        <FileText className="w-12 h-12 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground text-center">
          Nenhuma letra carregada
        </p>
        <Button variant="secondary" size="sm" onClick={handleLoadLRC} className="gap-2">
          <Upload className="w-4 h-4" />
          Carregar arquivo .LRC
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border/50">
        <span className="text-xs text-muted-foreground font-medium">Letras Sincronizadas</span>
        <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={handleLoadLRC}>
          Trocar .LRC
        </Button>
      </div>
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3"
      >
        {lyrics.map((line, i) => (
          <p
            key={i}
            className={cn(
              "text-sm transition-all duration-300 leading-relaxed",
              i === activeIndex
                ? "text-primary text-glow font-semibold text-base scale-105 origin-left"
                : i < activeIndex
                  ? "text-muted-foreground/50"
                  : "text-muted-foreground"
            )}
          >
            {line.text}
          </p>
        ))}
      </div>
    </div>
  );
}
