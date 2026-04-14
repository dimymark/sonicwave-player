import { Music2 } from 'lucide-react';
import { Track } from '@/lib/audioEngine';

export function NowPlaying({ track }: { track: Track | null }) {
  if (!track) {
    return (
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-lg bg-secondary flex items-center justify-center">
          <Music2 className="w-6 h-6 text-muted-foreground" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Nenhuma música selecionada</p>
          <p className="text-xs text-muted-foreground/60">Adicione músicas para começar</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <div className="w-14 h-14 rounded-lg gradient-primary flex items-center justify-center animate-pulse-glow">
        <Music2 className="w-6 h-6 text-primary-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold truncate text-foreground">{track.name}</p>
        <p className="text-xs text-muted-foreground truncate">{track.artist}</p>
      </div>
    </div>
  );
}
