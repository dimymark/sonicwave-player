import { useState, useEffect, useCallback, useRef } from 'react';
import { audioEngine, Track } from '@/lib/audioEngine';
import { MediaSession } from '@capgo/capacitor-media-session';
import { Capacitor } from '@capacitor/core';

export function useAudioPlayer() {
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [repeat, setRepeat] = useState<'none' | 'one' | 'all'>('none');
  const [shuffle, setShuffle] = useState(false);
  const [playbackRate, setPlaybackRateState] = useState(1);

  const currentTrack = currentIndex >= 0 ? playlist[currentIndex] : null;

  // Media Session Setup
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const setupMediaSession = async () => {
      await MediaSession.setPlaybackState({ state: isPlaying ? 'playing' : 'paused' });
      
      if (currentTrack) {
        await MediaSession.setMetadata({
          title: currentTrack.name,
          artist: currentTrack.artist,
          album: currentTrack.album,
          artwork: currentTrack.coverArt ? [{ src: currentTrack.coverArt, sizes: '512x512', type: 'image/png' }] : []
        });
      }
    };

    setupMediaSession();
  }, [isPlaying, currentTrack]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const playListener = MediaSession.addListener('play', () => audioEngine.play());
    const pauseListener = MediaSession.addListener('pause', () => audioEngine.pause());
    const nextListener = MediaSession.addListener('nexttrack', () => handleNext());
    const prevListener = MediaSession.addListener('previoustrack', () => handlePrev());

    return () => {
      playListener.remove();
      pauseListener.remove();
      nextListener.remove();
      prevListener.remove();
    };
  }, [playlist, currentIndex, repeat, shuffle]);

  useEffect(() => {
    const onTime = (t: number) => setCurrentTime(t);
    const onMeta = (d: number) => setDuration(d);
    const onState = (s: string) => setIsPlaying(s === 'playing');
    const onEnded = () => handleNext();

    audioEngine.on('timeupdate', onTime);
    audioEngine.on('loadedmetadata', onMeta);
    audioEngine.on('statechange', onState);
    audioEngine.on('ended', onEnded);

    return () => {
      audioEngine.off('timeupdate', onTime);
      audioEngine.off('loadedmetadata', onMeta);
      audioEngine.off('statechange', onState);
      audioEngine.off('ended', onEnded);
    };
  }, [currentIndex, playlist, repeat, shuffle]);

  const playTrack = useCallback(async (index: number) => {
    if (index < 0 || index >= playlist.length) return;
    setCurrentIndex(index);
    await audioEngine.loadTrack(playlist[index]);
    await audioEngine.play();
  }, [playlist]);

  const togglePlay = useCallback(async () => {
    if (isPlaying) {
      audioEngine.pause();
    } else {
      if (currentIndex < 0 && playlist.length > 0) {
        await playTrack(0);
      } else {
        await audioEngine.play();
      }
    }
  }, [isPlaying, currentIndex, playlist, playTrack]);

  const handleNext = useCallback(() => {
    if (playlist.length === 0) return;
    if (repeat === 'one') {
      audioEngine.seek(0);
      audioEngine.play();
      return;
    }
    let next: number;
    if (shuffle) {
      next = Math.floor(Math.random() * playlist.length);
    } else {
      next = currentIndex + 1;
      if (next >= playlist.length) {
        if (repeat === 'all') next = 0;
        else { audioEngine.stop(); return; }
      }
    }
    playTrack(next);
  }, [playlist, currentIndex, repeat, shuffle, playTrack]);

  const handlePrev = useCallback(() => {
    if (currentTime > 3) {
      audioEngine.seek(0);
      return;
    }
    if (playlist.length === 0) return;
    let prev = currentIndex - 1;
    if (prev < 0) prev = repeat === 'all' ? playlist.length - 1 : 0;
    playTrack(prev);
  }, [currentTime, currentIndex, playlist, repeat, playTrack]);

  const seek = useCallback((t: number) => audioEngine.seek(t), []);
  
  const setVolume = useCallback((v: number) => {
    audioEngine.volume = v;
    setVolumeState(v);
    if (v > 0 && isMuted) { audioEngine.muted = false; setIsMuted(false); }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    audioEngine.muted = !isMuted;
    setIsMuted(!isMuted);
  }, [isMuted]);

  const setPlaybackRate = useCallback((r: number) => {
    audioEngine.playbackRate = r;
    setPlaybackRateState(r);
  }, []);

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const newTracks: Track[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('audio/') && !file.name.match(/\.(mp3|wav|ogg|flac|aac|m4a|wma|opus|webm|aiff)$/i)) continue;
      const url = URL.createObjectURL(file);
      const nameParts = file.name.replace(/\.[^/.]+$/, '').split(' - ');
      newTracks.push({
        id: crypto.randomUUID(),
        name: nameParts.length > 1 ? nameParts[1].trim() : nameParts[0].trim(),
        artist: nameParts.length > 1 ? nameParts[0].trim() : 'Artista Desconhecido',
        album: 'Álbum Desconhecido',
        duration: 0,
        file,
        url,
      });
    }
    setPlaylist(prev => [...prev, ...newTracks]);
    if (currentIndex < 0 && newTracks.length > 0) {
      const idx = playlist.length;
      setTimeout(() => playTrack(idx), 100);
    }
  }, [currentIndex, playlist.length, playTrack]);

  const removeTrack = useCallback((id: string) => {
    setPlaylist(prev => {
      const idx = prev.findIndex(t => t.id === id);
      if (idx < 0) return prev;
      URL.revokeObjectURL(prev[idx].url);
      const next = prev.filter(t => t.id !== id);
      if (idx === currentIndex) {
        if (next.length > 0) {
          const newIdx = Math.min(idx, next.length - 1);
          setCurrentIndex(newIdx);
          audioEngine.loadTrack(next[newIdx]).then(() => audioEngine.play());
        } else {
          setCurrentIndex(-1);
          audioEngine.stop();
        }
      } else if (idx < currentIndex) {
        setCurrentIndex(ci => ci - 1);
      }
      return next;
    });
  }, [currentIndex]);

  const clearPlaylist = useCallback(() => {
    playlist.forEach(t => URL.revokeObjectURL(t.url));
    setPlaylist([]);
    setCurrentIndex(-1);
    audioEngine.stop();
  }, [playlist]);

  return {
    playlist, currentTrack, currentIndex, isPlaying,
    currentTime, duration, volume, isMuted, repeat, shuffle, playbackRate,
    togglePlay, handleNext, handlePrev, seek, setVolume, toggleMute,
    setRepeat, setShuffle, setPlaybackRate, playTrack, addFiles,
    removeTrack, clearPlaylist,
  };
}
