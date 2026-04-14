import { useState, useCallback } from 'react';
import { audioEngine, EQBand } from '@/lib/audioEngine';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';

const PRESETS: Record<string, number[]> = {
  'Flat': [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  'Rock': [5, 4, 3, 1, -1, -1, 0, 2, 3, 4],
  'Pop': [-1, 1, 3, 4, 3, 1, -1, -2, -1, 0],
  'Jazz': [3, 2, 1, 2, -1, -1, 0, 1, 2, 3],
  'Clássico': [4, 3, 2, 1, 0, 0, 0, 1, 2, 3],
  'Bass Boost': [6, 5, 4, 2, 0, 0, 0, 0, 0, 0],
  'Vocal': [-2, -1, 0, 2, 4, 4, 3, 1, 0, -1],
  'Eletrônica': [4, 3, 1, 0, -1, 1, 0, 2, 3, 4],
};

export function Equalizer() {
  const [bands, setBands] = useState<EQBand[]>(audioEngine.eqBands);
  const [preamp, setPreamp] = useState(0);
  const [activePreset, setActivePreset] = useState('Flat');

  const updateBand = useCallback((index: number, gain: number) => {
    audioEngine.setEQBand(index, gain);
    setBands([...audioEngine.eqBands]);
  }, []);

  const applyPreset = useCallback((name: string) => {
    const values = PRESETS[name];
    if (!values) return;
    values.forEach((g, i) => audioEngine.setEQBand(i, g));
    setBands([...audioEngine.eqBands]);
    setActivePreset(name);
  }, []);

  const updatePreamp = useCallback((db: number) => {
    audioEngine.preampGain = db;
    setPreamp(db);
  }, []);

  const resetAll = useCallback(() => {
    audioEngine.resetEQ();
    audioEngine.preampGain = 0;
    setBands([...audioEngine.eqBands]);
    setPreamp(0);
    setActivePreset('Flat');
  }, []);

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Equalizador</h3>
        <Button variant="ghost" size="sm" onClick={resetAll} className="h-7 gap-1">
          <RotateCcw className="w-3 h-3" /> Reset
        </Button>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-1.5">
        {Object.keys(PRESETS).map(name => (
          <Button
            key={name}
            variant={activePreset === name ? 'default' : 'secondary'}
            size="sm"
            className="h-7 text-xs"
            onClick={() => applyPreset(name)}
          >
            {name}
          </Button>
        ))}
      </div>

      {/* Pre-amp */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Pré-Amplificador</span>
          <span className="text-xs text-primary font-mono">{preamp > 0 ? '+' : ''}{preamp.toFixed(1)} dB</span>
        </div>
        <Slider
          value={[preamp]}
          min={-12}
          max={12}
          step={0.5}
          onValueChange={([v]) => updatePreamp(v)}
        />
      </div>

      {/* EQ Bands - vertical sliders */}
      <div className="flex items-end justify-between gap-1 pt-2">
        {bands.map((band, i) => (
          <div key={band.frequency} className="flex flex-col items-center gap-1 flex-1">
            <span className="text-[10px] text-primary font-mono">{band.gain > 0 ? '+' : ''}{band.gain.toFixed(0)}</span>
            <div className="h-32 flex items-center justify-center">
              <input
                type="range"
                min={-12}
                max={12}
                step={0.5}
                value={band.gain}
                onChange={e => updateBand(i, parseFloat(e.target.value))}
                className="w-32 accent-primary"
                style={{
                  writingMode: 'vertical-lr' as any,
                  direction: 'rtl',
                  height: '128px',
                  width: '20px',
                } as React.CSSProperties}
              />
            </div>
            <span className="text-[10px] text-muted-foreground">{band.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
