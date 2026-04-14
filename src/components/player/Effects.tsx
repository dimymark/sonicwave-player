import { useState, useCallback } from 'react';
import { audioEngine } from '@/lib/audioEngine';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export function Effects() {
  const [compEnabled, setCompEnabled] = useState(false);
  const [compThreshold, setCompThreshold] = useState(-24);
  const [compKnee, setCompKnee] = useState(30);
  const [compRatio, setCompRatio] = useState(12);
  const [compAttack, setCompAttack] = useState(0.003);
  const [compRelease, setCompRelease] = useState(0.25);

  const [bassEnabled, setBassEnabled] = useState(false);
  const [bassAmount, setBassAmount] = useState(6);

  const [stereoPan, setStereoPan] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);

  const updateComp = useCallback((key: string, value: number | boolean) => {
    switch (key) {
      case 'enabled':
        audioEngine.compressorEnabled = value as boolean;
        setCompEnabled(value as boolean);
        break;
      case 'threshold':
        audioEngine.compressorThreshold = value as number;
        setCompThreshold(value as number);
        break;
      case 'knee':
        audioEngine.compressorKnee = value as number;
        setCompKnee(value as number);
        break;
      case 'ratio':
        audioEngine.compressorRatio = value as number;
        setCompRatio(value as number);
        break;
      case 'attack':
        audioEngine.compressorAttack = value as number;
        setCompAttack(value as number);
        break;
      case 'release':
        audioEngine.compressorRelease = value as number;
        setCompRelease(value as number);
        break;
    }
  }, []);

  return (
    <div className="p-4 space-y-6 overflow-y-auto scrollbar-thin max-h-[60vh]">
      {/* Compressor */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Compressor</h3>
          <Switch checked={compEnabled} onCheckedChange={v => updateComp('enabled', v)} />
        </div>
        <div className={compEnabled ? 'space-y-3' : 'space-y-3 opacity-40 pointer-events-none'}>
          <EffectSlider label="Threshold" value={compThreshold} min={-100} max={0} step={1} unit="dB"
            onChange={v => updateComp('threshold', v)} />
          <EffectSlider label="Knee" value={compKnee} min={0} max={40} step={1} unit="dB"
            onChange={v => updateComp('knee', v)} />
          <EffectSlider label="Ratio" value={compRatio} min={1} max={20} step={0.5} unit=":1"
            onChange={v => updateComp('ratio', v)} />
          <EffectSlider label="Attack" value={compAttack} min={0} max={1} step={0.001} unit="s"
            onChange={v => updateComp('attack', v)} />
          <EffectSlider label="Release" value={compRelease} min={0} max={1} step={0.01} unit="s"
            onChange={v => updateComp('release', v)} />
        </div>
      </section>

      {/* Bass Boost */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Bass Boost</h3>
          <Switch checked={bassEnabled} onCheckedChange={v => {
            audioEngine.bassBoostEnabled = v;
            setBassEnabled(v);
          }} />
        </div>
        <div className={bassEnabled ? '' : 'opacity-40 pointer-events-none'}>
          <EffectSlider label="Intensidade" value={bassAmount} min={0} max={15} step={0.5} unit="dB"
            onChange={v => { audioEngine.bassBoostAmount = v; setBassAmount(v); }} />
        </div>
      </section>

      {/* Stereo Pan */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Balanço Estéreo</h3>
        <EffectSlider label="Pan" value={stereoPan} min={-1} max={1} step={0.01}
          unit="" formatValue={v => v < 0 ? `E ${Math.abs(v * 100).toFixed(0)}%` : v > 0 ? `D ${(v * 100).toFixed(0)}%` : 'Centro'}
          onChange={v => { audioEngine.stereoPan = v; setStereoPan(v); }} />
      </section>

      {/* Playback Speed */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Velocidade</h3>
        <EffectSlider label="Taxa" value={playbackRate} min={0.25} max={3} step={0.05}
          unit="x"
          onChange={v => { audioEngine.playbackRate = v; setPlaybackRate(v); }} />
        <div className="flex gap-1">
          {[0.5, 0.75, 1, 1.25, 1.5, 2].map(r => (
            <button
              key={r}
              onClick={() => { audioEngine.playbackRate = r; setPlaybackRate(r); }}
              className={`text-xs px-2 py-1 rounded-md transition-colors ${
                playbackRate === r ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
            >
              {r}x
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function EffectSlider({ label, value, min, max, step, unit, onChange, formatValue }: {
  label: string; value: number; min: number; max: number; step: number;
  unit?: string; onChange: (v: number) => void;
  formatValue?: (v: number) => string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground">{label}</Label>
        <span className="text-xs text-primary font-mono">
          {formatValue ? formatValue(value) : `${value.toFixed(step < 1 ? (step < 0.01 ? 3 : 2) : 0)}${unit ? ' ' + unit : ''}`}
        </span>
      </div>
      <Slider value={[value]} min={min} max={max} step={step} onValueChange={([v]) => onChange(v)} />
    </div>
  );
}
