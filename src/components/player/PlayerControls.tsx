import {
  Play, Pause, SkipBack, SkipForward, Repeat, Repeat1, Shuffle,
  Volume2, VolumeX, Volume1
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

interface Props {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  repeat: 'none' | 'one' | 'all';
  shuffle: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (t: number) => void;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
  onRepeatChange: (r: 'none' | 'one' | 'all') => void;
  onShuffleToggle: () => void;
}

function formatTime(s: number) {
  if (!isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

export function PlayerControls({
  isPlaying, currentTime, duration, volume, isMuted,
  repeat, shuffle, onTogglePlay, onNext, onPrev, onSeek,
  onVolumeChange, onToggleMute, onRepeatChange, onShuffleToggle,
}: Props) {
  const cycleRepeat = () => {
    const next = repeat === 'none' ? 'all' : repeat === 'all' ? 'one' : 'none';
    onRepeatChange(next);
  };

  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div className="flex flex-col gap-2 w-full">
      {/* Progress bar */}
      <div className="flex items-center gap-3 w-full">
        <span className="text-xs text-muted-foreground w-10 text-right tabular-nums">{formatTime(currentTime)}</span>
        <Slider
          value={[currentTime]}
          max={duration || 100}
          step={0.1}
          onValueChange={([v]) => onSeek(v)}
          className="flex-1"
        />
        <span className="text-xs text-muted-foreground w-10 tabular-nums">{formatTime(duration)}</span>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={onShuffleToggle}
            className={cn("h-8 w-8", shuffle && "text-primary")}>
            <Shuffle className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={onPrev} className="h-10 w-10">
            <SkipBack className="w-5 h-5" />
          </Button>
          <Button onClick={onTogglePlay}
            className="h-12 w-12 rounded-full glow-primary"
            size="icon">
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={onNext} className="h-10 w-10">
            <SkipForward className="w-5 h-5" />
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={cycleRepeat}
            className={cn("h-8 w-8", repeat !== 'none' && "text-primary")}>
            {repeat === 'one' ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-2 w-full max-w-[200px] mx-auto">
        <Button variant="ghost" size="icon" onClick={onToggleMute} className="h-8 w-8">
          <VolumeIcon className="w-4 h-4" />
        </Button>
        <Slider
          value={[isMuted ? 0 : volume]}
          max={1}
          step={0.01}
          onValueChange={([v]) => onVolumeChange(v)}
          className="flex-1"
        />
      </div>
    </div>
  );
}
