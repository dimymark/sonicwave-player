import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

interface CrossfadeSettingsProps {
  enabled: boolean;
  duration: number;
  gapless: boolean;
  onEnabledChange: (v: boolean) => void;
  onDurationChange: (v: number) => void;
  onGaplessChange: (v: boolean) => void;
}

export function CrossfadeSettings({ enabled, duration, gapless, onEnabledChange, onDurationChange, onGaplessChange }: CrossfadeSettingsProps) {
  return (
    <div className="space-y-4">
      {/* Gapless */}
      <div className="flex items-center justify-between">
        <div>
          <Label className="text-sm font-medium text-foreground">Gapless Playback</Label>
          <p className="text-xs text-muted-foreground">Sem pausas entre faixas</p>
        </div>
        <Switch checked={gapless} onCheckedChange={onGaplessChange} />
      </div>

      {/* Crossfade */}
      <div className="flex items-center justify-between">
        <div>
          <Label className="text-sm font-medium text-foreground">Crossfade</Label>
          <p className="text-xs text-muted-foreground">Transição suave entre faixas</p>
        </div>
        <Switch checked={enabled} onCheckedChange={onEnabledChange} />
      </div>

      {enabled && (
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-muted-foreground">Duração</Label>
            <span className="text-xs text-primary font-mono">{duration.toFixed(1)}s</span>
          </div>
          <Slider value={[duration]} min={1} max={12} step={0.5} onValueChange={([v]) => onDurationChange(v)} />
        </div>
      )}
    </div>
  );
}
