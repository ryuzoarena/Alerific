import { useEffect, useRef, useState } from 'react';
import { 
  ChevronDown, Play, Pause, SkipBack, SkipForward, 
  Shuffle, Repeat, Repeat1, Heart, Share2, ListMusic, Trash2, Mic2
} from 'lucide-react';
import { useMusicStore } from '@/stores/musicStore';
import { cn } from '@/lib/utils';
import { MobileLyricsView } from './MobileLyricsView';
import { useDominantPalette } from '@/hooks/useDominantColor';

// 3 warna dari cover: warna utama, -60 derajat, dan lawannya (+180).
function triad(rgb: string) {
  const [r, g, b] = rgb.split(',').map((v) => Number(v) / 255);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  h = Math.round(h * 60 + 360) % 360;
  const s = d < 0.08 ? 10 : 90; // cover abu-abu tetap netral
  return [0, 300, 180].map((turn) => `hsl(${(h + turn) % 360}, ${s}%, 60%)`);
}

const CUT = 'polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))';

interface FullScreenPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  loadedCoverUrl: string | null;
  audioRef: React.RefObject<HTMLAudioElement>;
}

export function FullScreenPlayer({ isOpen, onClose, loadedCoverUrl, audioRef }: FullScreenPlayerProps) {
  const lyricsContainerRef = useRef<HTMLDivElement>(null);
  const activeLyricRef = useRef<HTMLParagraphElement>(null);
  const [showMobileLyrics, setShowMobileLyrics] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const palette = useDominantPalette(loadedCoverUrl);
  const [c1, c2, c3] = triad(palette.rgb);
  const [isLiked, setIsLiked] = useState(false);
  const [showLyrics, setShowLyrics] = useState(true);
  
  const {
    playerState,
    currentLyricIndex,
    togglePlay,
    nextSong,
    prevSong,
    toggleShuffle,
    toggleRepeat,
    setCurrentTime,
    removeSong,
    setShowQueuePanel,
  } = useMusicStore();

  const { currentSong, isPlaying, currentTime, duration, shuffle, repeat } = playerState;
  const lyrics = currentSong?.lyrics || [];
  const hasLyrics = lyrics.length > 0;
  const lyricsOpen = hasLyrics && showLyrics;

  // Handle open/close animation
  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      // Small delay to trigger animation after render
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsAnimating(true);
        });
      });
    } else {
      setIsAnimating(false);
      // Wait for animation to complete before unmounting
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Auto-scroll to active lyric
  useEffect(() => {
    if (activeLyricRef.current && lyricsContainerRef.current && isOpen) {
      const container = lyricsContainerRef.current;
      const activeLyric = activeLyricRef.current;
      
      const containerHeight = container.clientHeight;
      const lyricTop = activeLyric.offsetTop;
      const lyricHeight = activeLyric.clientHeight;
      
      const scrollTo = lyricTop - containerHeight / 2 + lyricHeight / 2;
      
      container.scrollTo({
        top: scrollTo,
        behavior: 'smooth'
      });
    }
  }, [currentLyricIndex, isOpen, showLyrics]);

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = percent * duration;
    
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleDelete = () => {
    if (currentSong) {
      removeSong(currentSong.id);
      onClose();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (!shouldRender) return null;

  return (
    <div 
      className={cn(
        "fixed inset-0 z-[100] flex flex-col transition-all duration-300 ease-out",
        isAnimating 
          ? "translate-y-0 opacity-100" 
          : "translate-y-full opacity-0"
      )}
      style={{ 
        background: '#08080c',
      }}
    >
      {/* Background with album art blur */}
      {loadedCoverUrl && (
        <div 
          className="absolute inset-0 opacity-30 blur-3xl scale-110"
          style={{
            backgroundImage: `url(${loadedCoverUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
      )}
      
      {/* Kisi cyber */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(${c2} 1px, transparent 1px), linear-gradient(90deg, ${c2} 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
          opacity: 0.1,
        }}
      />
      <style>{`
        @keyframes eq { from { transform: scaleY(.12) } to { transform: scaleY(1) } }
        @media (prefers-reduced-motion: reduce) { .eq-bar { animation: none !important } }
      `}</style>

      {/* Content overlay */}
      <div className="relative z-10 flex flex-col h-full overflow-y-auto lg:grid lg:grid-cols-12 lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-x-6 lg:px-6 lg:overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:p-6 lg:col-span-12 lg:px-0">
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            <ChevronDown size={24} className="text-white" />
          </button>
          
          <div className="text-center flex-1">
            <p className="text-xs text-white/60 uppercase tracking-wider">Now Playing</p>
          </div>
          
          <button 
            onClick={handleDelete}
            className="p-2 rounded-full hover:bg-white/10 transition-colors text-red-400 hover:text-red-300"
            title="Delete song"
          >
            <Trash2 size={20} />
          </button>
        </div>

        <div className={cn('flex shrink-0 flex-col lg:min-h-0 lg:overflow-y-auto', lyricsOpen ? 'lg:col-span-7' : 'lg:col-span-6 lg:col-start-4')}>
        {/* Album Art - Desktop shows larger */}
        <div className="flex-1 flex flex-col items-center justify-center px-8 py-3 md:px-16">
          <div
            className="w-full max-w-[280px] md:max-w-[min(360px,40vh)] aspect-square"
            style={{ boxShadow: `-10px -10px 0 -7px ${c2}, 10px 10px 0 -7px ${c3}, 0 0 70px -10px ${c1}` }}
          >
            {loadedCoverUrl ? (
              <img 
                src={loadedCoverUrl} 
                alt={currentSong?.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/50 to-primary/20" />
            )}
          </div>
        </div>

        {/* Music bar: animasi hiasan, jalan saat lagu diputar */}
        <div aria-hidden="true" className="flex items-end gap-[3px] h-10 px-6 md:px-16">
          {Array.from({ length: 48 }, (_, i) => (
            <span
              key={i}
              className="eq-bar flex-1 h-full origin-bottom"
              style={{
                background: [c1, c2, c3][Math.floor(i / 16)],
                animation: `eq ${0.45 + ((i * 7) % 11) / 16}s ease-in-out ${-((i * 5) % 13) / 10}s infinite alternate`,
                animationPlayState: isPlaying ? 'running' : 'paused',
              }}
            />
          ))}
        </div>

        {/* Song Info */}
        <div className="px-6 md:px-16 py-4 flex items-center justify-between">
          <div className="min-w-0 flex-1">
            <h2 className="text-xl md:text-2xl font-bold text-white truncate">
              {currentSong?.title || 'No song playing'}
            </h2>
            <p className="text-sm md:text-base text-white/60 truncate">
              {currentSong?.artist || 'Unknown artist'}
            </p>
          </div>
          <button
            onClick={() => setIsLiked((v) => !v)}
            className="p-2 transition-colors"
            style={{ color: isLiked ? c1 : 'rgba(255,255,255,0.6)' }}
          >
            <Heart size={24} fill={isLiked ? c1 : 'none'} />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="px-6 md:px-16">
          <div 
            onClick={handleProgressClick}
            className="h-1 bg-white/20 cursor-pointer group"
          >
            <div 
              className="h-full relative"
              style={{
                width: `${progress}%`,
                background: `linear-gradient(90deg, ${c1}, ${c2}, ${c3})`,
              }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-xs text-white/60">{formatTime(currentTime)}</span>
            <span className="text-xs text-white/60">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Main Controls */}
        <div className="flex items-center justify-center gap-6 md:gap-8 py-4">
          <button
            onClick={toggleShuffle}
            className="p-2 transition-colors"
            style={{ color: shuffle ? c2 : 'rgba(255,255,255,0.6)' }}
          >
            <Shuffle size={22} />
          </button>
          
          <button
            onClick={prevSong}
            className="p-2 text-white hover:scale-110 transition-transform"
          >
            <SkipBack size={32} fill="currentColor" />
          </button>
          
          <button
            onClick={togglePlay}
            style={{ background: c1, clipPath: CUT }}
            className="w-16 h-16 flex items-center justify-center hover:scale-105 transition-transform"
          >
            {isPlaying ? (
              <Pause size={32} className="text-black" fill="currentColor" />
            ) : (
              <Play size={32} className="text-black ml-1" fill="currentColor" />
            )}
          </button>
          
          <button
            onClick={nextSong}
            className="p-2 text-white hover:scale-110 transition-transform"
          >
            <SkipForward size={32} fill="currentColor" />
          </button>
          
          <button
            onClick={toggleRepeat}
            className="p-2 transition-colors"
            style={{ color: repeat !== 'off' ? c2 : 'rgba(255,255,255,0.6)' }}
          >
            {repeat === 'one' ? <Repeat1 size={22} /> : <Repeat size={22} />}
          </button>
        </div>

        {/* Secondary Actions */}
        <div className="flex items-center justify-between px-6 md:px-16 py-2">
          <button 
            onClick={() => setShowQueuePanel(true)}
            className="p-2 text-white/60 hover:text-white"
          >
            <ListMusic size={20} />
          </button>
          
          {/* Tombol tampilkan/sembunyikan lirik */}
          {hasLyrics && (
            <button
              onClick={() => setShowLyrics((v) => !v)}
              aria-pressed={showLyrics}
              aria-label={showLyrics ? 'Sembunyikan lirik' : 'Tampilkan lirik'}
              title={showLyrics ? 'Sembunyikan lirik' : 'Tampilkan lirik'}
              className="p-2 transition-colors"
              style={{ color: showLyrics ? c1 : 'rgba(255,255,255,0.6)' }}
            >
              <Mic2 size={20} />
            </button>
          )}
          
          <button className="p-2 text-white/60 hover:text-white">
            <Share2 size={20} />
          </button>
        </div>

        </div>

        {/* Lyrics Preview Section - with Show Lyrics button on mobile */}
        {lyricsOpen && (
          <div 
            ref={lyricsContainerRef}
            className="relative shrink-0 mx-4 md:mx-12 mb-4 bg-black/50 backdrop-blur-md p-4 md:p-6 max-h-[35vh] overflow-y-auto lg:col-span-5 lg:m-0 lg:mb-6 lg:max-h-none lg:min-h-0"
            style={{ borderTop: `2px solid ${c2}` }}
          >
            <p className="text-sm text-white/60 mb-3">Lyrics</p>
            <div className="space-y-3">
              {lyrics.map((line, index) => {
                const isActive = index === currentLyricIndex;
                const isPast = index < currentLyricIndex;
                return (
                  <p
                    key={index}
                    ref={isActive ? activeLyricRef : null}
                    className="text-lg md:text-2xl font-bold border-l-4 pl-3 transition-all duration-300"
                    style={{
                      color: isActive ? '#fff' : isPast ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.6)',
                      textShadow: isActive ? `0 0 24px ${c1}` : 'none',
                      borderColor: isActive ? c1 : 'transparent',
                    }}
                  >
                    {line.text}
                  </p>
                );
              })}
            </div>
            
            {/* Show full lyrics button - Mobile only */}
            <button
              onClick={() => setShowMobileLyrics(true)}
              className="md:hidden mt-4 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-full text-sm font-medium text-white transition-colors"
            >
              Show full lyrics
            </button>
          </div>
        )}
      </div>

      {/* Mobile Lyrics View */}
      <MobileLyricsView
        isOpen={showMobileLyrics}
        onClose={() => setShowMobileLyrics(false)}
        loadedCoverUrl={loadedCoverUrl}
        audioRef={audioRef}
      />
    </div>
  );
}
