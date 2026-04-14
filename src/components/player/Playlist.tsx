import { Music2, X, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Track } from '@/lib/audioEngine';
import { cn } from '@/lib/utils';
import { useRef } from 'react';

interface Props {
  tracks: Track[];
  currentIndex: number;
  isPlaying: boolean;
  onSelect: (index: number) => void;
  onRemove: (id: string) => void;
  onAddFiles: (files: FileList) => void;
  onClear: () => void;
}

export function Playlist({ tracks, currentIndex, isPlaying, onSelect, onRemove, onAddFiles, onClear }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h2 className="text-sm font-semibold text-foreground">Playlist</h2>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => inputRef.current?.click()}>
            <Plus className="w-4 h-4" />
          </Button>
          {tracks.length > 0 && (
            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={onClear}>
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.ogg,.flac,.aac,.m4a,.wma,.opus,.webm,.aiff"
          multiple
          className="hidden"
          onChange={e => e.target.files && onAddFiles(e.target.files)}
        />
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {tracks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 p-8">
            <Music2 className="w-12 h-12 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground text-center">
              Arraste arquivos de áudio aqui ou clique no + para adicionar
            </p>
          </div>
        ) : (
          <div className="py-1">
            {tracks.map((track, i) => (
              <div
                key={track.id}
                onClick={() => onSelect(i)}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors group",
                  "hover:bg-secondary/50",
                  i === currentIndex && "bg-secondary"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded flex items-center justify-center text-xs font-medium flex-shrink-0",
                  i === currentIndex ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}>
                  {i === currentIndex && isPlaying ? (
                    <div className="flex gap-0.5 items-end h-3">
                      <div className="w-0.5 eq-bar animate-pulse" style={{ height: '100%', animationDelay: '0ms' }} />
                      <div className="w-0.5 eq-bar animate-pulse" style={{ height: '60%', animationDelay: '150ms' }} />
                      <div className="w-0.5 eq-bar animate-pulse" style={{ height: '80%', animationDelay: '300ms' }} />
                    </div>
                  ) : (
                    i + 1
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={cn(
                    "text-sm truncate",
                    i === currentIndex ? "text-primary font-medium" : "text-foreground"
                  )}>{track.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{track.artist}</p>
                </div>
                <Button
                  variant="ghost" size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 flex-shrink-0"
                  onClick={e => { e.stopPropagation(); onRemove(track.id); }}
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
