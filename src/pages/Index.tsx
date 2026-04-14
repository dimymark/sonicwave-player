import { useState, useCallback, useRef } from 'react';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import { Visualizer } from '@/components/player/Visualizer';
import { NowPlaying } from '@/components/player/NowPlaying';
import { PlayerControls } from '@/components/player/PlayerControls';
import { Playlist } from '@/components/player/Playlist';
import { Equalizer } from '@/components/player/Equalizer';
import { Effects } from '@/components/player/Effects';
import { LibraryView } from '@/components/player/LibraryView';
import { LyricsViewer } from '@/components/player/LyricsViewer';
import { SleepTimer } from '@/components/player/SleepTimer';
import { CrossfadeSettings } from '@/components/player/CrossfadeSettings';
import { 
  Music2, ListMusic, SlidersHorizontal, Sparkles, Upload, 
  Library, FileText, Settings2 
} from 'lucide-react';
import { cn } from '@/lib/utils';

type Tab = 'library' | 'playlist' | 'lyrics' | 'equalizer' | 'effects' | 'settings';

const Index = () => {
  const player = useAudioPlayer();
  const [activeTab, setActiveTab] = useState<Tab>('library');
  const [isDragging, setIsDragging] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [crossfadeEnabled, setCrossfadeEnabled] = useState(false);
  const [crossfadeDuration, setCrossfadeDuration] = useState(3);
  const [gapless, setGapless] = useState(true);
  const dropRef = useRef<HTMLDivElement>(null);

  // Swipe gesture for next/prev
  const touchStartX = useRef<number>(0);
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);
  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 80) {
      if (diff > 0) player.handlePrev();
      else player.handleNext();
    }
  }, [player]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length > 0) {
      player.addFiles(e.dataTransfer.files);
    }
  }, [player]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleSleep = useCallback(() => {
    if (player.isPlaying) player.togglePlay();
  }, [player]);

  const tabs: { id: Tab; label: string; icon: typeof ListMusic }[] = [
    { id: 'library', label: 'Biblioteca', icon: Library },
    { id: 'playlist', label: 'Fila', icon: ListMusic },
    { id: 'lyrics', label: 'Letra', icon: FileText },
    { id: 'equalizer', label: 'EQ', icon: SlidersHorizontal },
    { id: 'effects', label: 'FX', icon: Sparkles },
    { id: 'settings', label: 'Config', icon: Settings2 },
  ];

  return (
    <div
      ref={dropRef}
      className="min-h-screen gradient-player flex flex-col relative"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragging(false)}
    >
      {/* Drag overlay */}
      {isDragging && (
        <div className="absolute inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center">
          <div className="glass-panel rounded-2xl p-12 flex flex-col items-center gap-4 glow-primary">
            <Upload className="w-16 h-16 text-primary animate-bounce" />
            <p className="text-lg font-semibold text-foreground">Solte seus arquivos de áudio aqui</p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2.5 border-b border-border/50">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
            <Music2 className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <h1 className="text-base font-bold text-foreground">SonicWave</h1>
        </div>
        <SleepTimer onSleep={handleSleep} />
      </header>

      {/* Main content */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left: Player area */}
        <div
          className="flex flex-col items-center justify-center p-4 md:flex-1 gap-4"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="w-full max-w-md">
            <div className="glass-panel rounded-2xl p-4 md:p-6 space-y-4">
              <Visualizer isPlaying={player.isPlaying} />
              <NowPlaying track={player.currentTrack} />
              <PlayerControls
                isPlaying={player.isPlaying}
                currentTime={player.currentTime}
                duration={player.duration}
                volume={player.volume}
                isMuted={player.isMuted}
                repeat={player.repeat}
                shuffle={player.shuffle}
                onTogglePlay={player.togglePlay}
                onNext={player.handleNext}
                onPrev={player.handlePrev}
                onSeek={player.seek}
                onVolumeChange={player.setVolume}
                onToggleMute={player.toggleMute}
                onRepeatChange={player.setRepeat}
                onShuffleToggle={() => player.setShuffle(!player.shuffle)}
              />
            </div>
          </div>
          {/* Swipe hint on mobile */}
          <p className="text-[10px] text-muted-foreground/40 md:hidden">← Deslize para trocar faixa →</p>
        </div>

        {/* Right: Tabs panel */}
        <div className="md:w-[400px] border-t md:border-t-0 md:border-l border-border/50 flex flex-col bg-card/30">
          {/* Tab buttons */}
          <div className="flex border-b border-border/50 overflow-x-auto scrollbar-thin">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0",
                  activeTab === tab.id
                    ? "text-primary border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <tab.icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-hidden">
            {activeTab === 'library' && (
              <LibraryView
                tracks={player.playlist}
                currentIndex={player.currentIndex}
                isPlaying={player.isPlaying}
                onSelect={player.playTrack}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
              />
            )}
            {activeTab === 'playlist' && (
              <Playlist
                tracks={player.playlist}
                currentIndex={player.currentIndex}
                isPlaying={player.isPlaying}
                onSelect={player.playTrack}
                onRemove={player.removeTrack}
                onAddFiles={player.addFiles}
                onClear={player.clearPlaylist}
              />
            )}
            {activeTab === 'lyrics' && (
              <LyricsViewer
                currentTime={player.currentTime}
                isPlaying={player.isPlaying}
              />
            )}
            {activeTab === 'equalizer' && <Equalizer />}
            {activeTab === 'effects' && <Effects />}
            {activeTab === 'settings' && (
              <div className="p-4 space-y-6 overflow-y-auto scrollbar-thin max-h-[60vh]">
                <h3 className="text-sm font-semibold text-foreground">Reprodução</h3>
                <CrossfadeSettings
                  enabled={crossfadeEnabled}
                  duration={crossfadeDuration}
                  gapless={gapless}
                  onEnabledChange={setCrossfadeEnabled}
                  onDurationChange={setCrossfadeDuration}
                  onGaplessChange={setGapless}
                />
                <div className="border-t border-border/50 pt-4">
                  <h3 className="text-sm font-semibold text-foreground mb-2">Formatos Suportados</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {['MP3', 'FLAC', 'WAV', 'OGG', 'AAC', 'M4A', 'OPUS', 'WebM', 'AIFF', 'WMA', 'ALAC'].map(f => (
                      <span key={f} className="text-[10px] px-2 py-1 rounded-md bg-secondary text-secondary-foreground">{f}</span>
                    ))}
                  </div>
                </div>
                <div className="border-t border-border/50 pt-4">
                  <p className="text-xs text-muted-foreground">
                    SonicWave Player v2.0 • Web Audio API Engine
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Equalizador 10 bandas • Compressor Dinâmico • Pré-Amplificador • Bass Boost • Virtualizer
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
