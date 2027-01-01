import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useMusicStore } from '@/stores/musicStore';
import { cn } from '@/lib/utils';

interface LyricsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  loadedCoverUrl?: string | null;
}

// Kaca bergalur: tiap galur 22px, gelap di tepi dan terang di tengah.
const FLUTES = 'repeating-linear-gradient(90deg, rgba(0,0,0,.45) 0, rgba(255,255,255,.12) 7px, rgba(255,255,255,.02) 13px, rgba(0,0,0,.45) 22px)';
const RED = 'hsl(var(--primary))';
const CUT = 'polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))';

export function LyricsPanel({ isOpen, onClose, loadedCoverUrl }: LyricsPanelProps) {
  const { playerState, currentLyricIndex } = useMusicStore();
  const { currentSong } = playerState;
  const lyricsContainerRef = useRef<HTMLDivElement>(null);
  const activeLyricRef = useRef<HTMLParagraphElement>(null);

  // Auto-scroll ke baris yang sedang dinyanyikan
  useEffect(() => {
    const box = lyricsContainerRef.current;
    const line = activeLyricRef.current;
    if (!box || !line) return;
    box.scrollTo({ top: line.offsetTop - box.clientHeight / 2 + line.clientHeight / 2, behavior: 'smooth' });
  }, [currentLyricIndex, isOpen]);

  const lyrics = currentSong?.lyrics || [];
  const cover = loadedCoverUrl || currentSong?.coverUrl;

  return (
    // Panel tetap terpasang saat tertutup supaya bisa dianimasikan keluar.
    <div
      className={cn(
        'h-full min-h-0 overflow-hidden transition-all duration-500 ease-in-out motion-reduce:transition-none',
        isOpen ? 'w-96 opacity-100' : 'invisible w-0 opacity-0'
      )}
    >
    <div className="relative isolate w-96 h-full min-h-0 flex flex-col overflow-hidden bg-[#0d0e12] text-white">
      {/* Latar: cover buram di balik kaca bergalur */}
      {cover && (
        <img src={cover} alt="" className="absolute inset-0 -z-20 w-full h-full object-cover scale-125 blur-2xl saturate-150" />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/40" style={{ backgroundImage: FLUTES }} />

      {/* Header */}
      <div className="flex items-center justify-between p-4" style={{ borderBottom: `2px solid ${RED}` }}>
        <h2 className="text-sm font-bold text-white">Lyrics</h2>
        <button onClick={onClose} aria-label="Close lyrics" className="p-1 text-white/70 hover:text-white hover:bg-white/10 transition-colors">
          <X size={18} />
        </button>
      </div>

      {/* Info lagu */}
      {currentSong && (
        <div className="m-3 p-3 flex items-center gap-3 bg-black/60" style={{ clipPath: CUT }}>
          <div className="w-12 h-12 shrink-0 overflow-hidden bg-white/10">
            {currentSong.coverUrl && (
              <img src={currentSong.coverUrl} alt={currentSong.title} className="w-full h-full object-cover" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-sm truncate text-white">{currentSong.title}</p>
            <p className="text-xs truncate text-white/70">{currentSong.artist}</p>
          </div>
        </div>
      )}

      {/* Lirik, dengan siku sudut */}
      <div className="relative flex-1 min-h-0 m-3 mt-0 bg-black/45">
        <span aria-hidden="true" className="absolute left-0 top-0 w-5 h-5 border-l-2 border-t-2" style={{ borderColor: RED }} />
        <span aria-hidden="true" className="absolute right-0 bottom-0 w-5 h-5 border-r-2 border-b-2" style={{ borderColor: RED }} />
        <div ref={lyricsContainerRef} className="relative h-full overflow-y-auto px-4 scrollbar-hide [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none' }}>
          {lyrics.length === 0 ? (
            <div className="h-full flex items-center justify-center text-center text-white/70">
              {currentSong ? 'No lyrics available' : 'Play a song to see lyrics'}
            </div>
          ) : (
            <div className="space-y-5 py-10">
              {lyrics.map((line, index) => {
                const isActive = index === currentLyricIndex;
                return (
                  <p
                    key={index}
                    ref={isActive ? activeLyricRef : null}
                    className={cn(
                      'text-2xl font-bold border-l-4 pl-3 transition-all duration-300 motion-reduce:transition-none',
                      isActive ? 'text-white' : index < currentLyricIndex ? 'text-white/45' : 'text-white/70'
                    )}
                    style={{ borderColor: isActive ? RED : 'transparent' }}
                  >
                    {line.text}
                  </p>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
    </div>
  );
}
