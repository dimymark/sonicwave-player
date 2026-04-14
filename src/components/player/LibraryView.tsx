import { useState, useMemo } from 'react';
import { Track } from '@/lib/audioEngine';
import { Music, Disc3, User, FolderOpen, Heart, Play, Pause } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

type LibraryTab = 'songs' | 'albums' | 'artists' | 'folders' | 'favorites';

interface LibraryViewProps {
  tracks: Track[];
  currentIndex: number;
  isPlaying: boolean;
  onSelect: (index: number) => void;
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
}

const TABS: { id: LibraryTab; label: string; icon: typeof Music }[] = [
  { id: 'songs', label: 'Músicas', icon: Music },
  { id: 'albums', label: 'Álbuns', icon: Disc3 },
  { id: 'artists', label: 'Artistas', icon: User },
  { id: 'folders', label: 'Pastas', icon: FolderOpen },
  { id: 'favorites', label: 'Favoritos', icon: Heart },
];

export function LibraryView({ tracks, currentIndex, isPlaying, onSelect, favorites, onToggleFavorite }: LibraryViewProps) {
  const [tab, setTab] = useState<LibraryTab>('songs');

  const albums = useMemo(() => {
    const map = new Map<string, { album: string; artist: string; tracks: { track: Track; index: number }[] }>();
    tracks.forEach((t, i) => {
      const key = t.album || 'Desconhecido';
      if (!map.has(key)) map.set(key, { album: key, artist: t.artist, tracks: [] });
      map.get(key)!.tracks.push({ track: t, index: i });
    });
    return Array.from(map.values());
  }, [tracks]);

  const artists = useMemo(() => {
    const map = new Map<string, { artist: string; tracks: { track: Track; index: number }[] }>();
    tracks.forEach((t, i) => {
      const key = t.artist || 'Desconhecido';
      if (!map.has(key)) map.set(key, { artist: key, tracks: [] });
      map.get(key)!.tracks.push({ track: t, index: i });
    });
    return Array.from(map.values());
  }, [tracks]);

  const folders = useMemo(() => {
    const map = new Map<string, { folder: string; tracks: { track: Track; index: number }[] }>();
    tracks.forEach((t, i) => {
      const parts = t.file?.name?.split('/') || [t.name];
      const folder = parts.length > 1 ? parts.slice(0, -1).join('/') : 'Raiz';
      if (!map.has(folder)) map.set(folder, { folder, tracks: [] });
      map.get(folder)!.tracks.push({ track: t, index: i });
    });
    return Array.from(map.values());
  }, [tracks]);

  const favoriteList = useMemo(() => {
    return tracks.map((t, i) => ({ track: t, index: i })).filter(({ track }) => favorites.has(track.id));
  }, [tracks, favorites]);

  const formatDuration = (s: number) => {
    if (!s || !isFinite(s)) return '--:--';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${String(sec).padStart(2, '0')}`;
  };

  const renderTrackRow = (track: Track, index: number) => {
    const isCurrent = index === currentIndex;
    return (
      <button
        key={track.id}
        onClick={() => onSelect(index)}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-left group",
          isCurrent ? "bg-primary/10 text-primary" : "text-foreground hover:bg-secondary/50"
        )}
      >
        <div className="w-8 h-8 rounded-md bg-secondary/50 flex items-center justify-center shrink-0">
          {isCurrent && isPlaying ? (
            <Pause className="w-3.5 h-3.5 text-primary" />
          ) : (
            <Play className="w-3.5 h-3.5" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className={cn("text-sm truncate", isCurrent && "font-semibold")}>{track.name}</p>
          <p className="text-xs text-muted-foreground truncate">{track.artist}</p>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(track.id); }}
          className="shrink-0 p-1"
        >
          <Heart className={cn("w-3.5 h-3.5 transition-colors", favorites.has(track.id) ? "fill-destructive text-destructive" : "text-muted-foreground hover:text-destructive")} />
        </button>
        <span className="text-xs text-muted-foreground font-mono shrink-0">{formatDuration(track.duration)}</span>
      </button>
    );
  };

  const renderGroupedView = (groups: { label: string; count: number; items: { track: Track; index: number }[] }[]) => (
    <div className="space-y-4">
      {groups.map(g => (
        <div key={g.label}>
          <div className="flex items-center justify-between px-3 py-2">
            <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">{g.label}</h4>
            <span className="text-xs text-muted-foreground">{g.count} faixa{g.count !== 1 ? 's' : ''}</span>
          </div>
          {g.items.map(({ track, index }) => renderTrackRow(track, index))}
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      {/* Sub-tabs */}
      <div className="flex border-b border-border/50 overflow-x-auto scrollbar-thin">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors shrink-0",
              tab === t.id ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2">
          {tracks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Music className="w-10 h-10 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">Nenhuma música adicionada</p>
            </div>
          ) : tab === 'songs' ? (
            <div className="space-y-0.5">
              {tracks.map((t, i) => renderTrackRow(t, i))}
            </div>
          ) : tab === 'albums' ? (
            renderGroupedView(albums.map(a => ({ label: `${a.album} — ${a.artist}`, count: a.tracks.length, items: a.tracks })))
          ) : tab === 'artists' ? (
            renderGroupedView(artists.map(a => ({ label: a.artist, count: a.tracks.length, items: a.tracks })))
          ) : tab === 'folders' ? (
            renderGroupedView(folders.map(f => ({ label: f.folder, count: f.tracks.length, items: f.tracks })))
          ) : tab === 'favorites' ? (
            favoriteList.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Heart className="w-10 h-10 text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">Nenhum favorito</p>
              </div>
            ) : (
              <div className="space-y-0.5">{favoriteList.map(({ track, index }) => renderTrackRow(track, index))}</div>
            )
          ) : null}
        </div>
      </ScrollArea>
    </div>
  );
}
