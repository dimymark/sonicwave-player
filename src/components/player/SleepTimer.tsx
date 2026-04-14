import { useState, useEffect, useCallback, useRef } from 'react';
import { Timer, Moon, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SleepTimerProps {
  onSleep: () => void;
}

const PRESETS = [
  { label: '5 min', minutes: 5 },
  { label: '10 min', minutes: 10 },
  { label: '15 min', minutes: 15 },
  { label: '30 min', minutes: 30 },
  { label: '45 min', minutes: 45 },
  { label: '1h', minutes: 60 },
  { label: '1h30', minutes: 90 },
  { label: '2h', minutes: 120 },
];

export function SleepTimer({ onSleep }: SleepTimerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  const startTimer = useCallback((minutes: number) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    const endTime = Date.now() + minutes * 60 * 1000;
    setRemaining(minutes * 60);
    intervalRef.current = setInterval(() => {
      const left = Math.max(0, Math.round((endTime - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) {
        clearInterval(intervalRef.current);
        setRemaining(null);
        onSleep();
      }
    }, 1000);
    setIsOpen(false);
  }, [onSleep]);

  const cancelTimer = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRemaining(null);
  }, []);

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 gap-1.5 text-xs", remaining !== null && "text-primary")}
        onClick={() => remaining !== null ? cancelTimer() : setIsOpen(!isOpen)}
      >
        {remaining !== null ? (
          <>
            <Moon className="w-3.5 h-3.5 animate-pulse" />
            <span className="font-mono">{formatTime(remaining)}</span>
            <X className="w-3 h-3 ml-1" />
          </>
        ) : (
          <>
            <Timer className="w-3.5 h-3.5" />
            <span>Sleep</span>
          </>
        )}
      </Button>

      {isOpen && (
        <div className="absolute bottom-full right-0 mb-2 glass-panel rounded-xl p-3 min-w-[200px] z-50 shadow-xl">
          <p className="text-xs text-muted-foreground mb-2 font-medium">Sleep Timer</p>
          <div className="grid grid-cols-2 gap-1.5">
            {PRESETS.map(p => (
              <button
                key={p.minutes}
                onClick={() => startTimer(p.minutes)}
                className="text-xs px-3 py-2 rounded-lg bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
