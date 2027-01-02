import { useMusicStore } from '@/stores/musicStore';
import { LibrarySongCard } from '@/components/LibrarySongCard';
import { Play, Music2, Shuffle, ArrowLeft, Plus } from 'lucide-react';
import { useState, useEffect } from 'react';

interface LibraryViewProps {
  isDeleteMode?: boolean;
  onBack?: () => void;
}

const RED = 'hsl(357 80% 48%)';
const CUT = 'polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))';

// Warna ditulis di sini supaya tidak tertimpa tema desktop.
const STYLE = `
.lib-list > div { background: #fff; border: 1px solid rgba(15,15,15,.14); border-left: 4px solid #0f0f0f; border-radius: 0; }
.lib-list > div:hover { border-left-color: ${RED}; background: #fff; }
.lib-list > div > div:first-child { border-radius: 0; }
.lib-list > div p { color: #0f0f0f !important; }
.lib-list > div p + p { color: #55585e !important; }
.lib-list > div button { color: #55585e; }
.lib-list > div[class*='bg-accent/50'] { background: #0f0f0f; border-color: ${RED}; }
.lib-list > div[class*='bg-accent/50'] p,
.lib-list > div[class*='bg-accent/50'] button { color: #fff !important; }
.lib-list span.animate-pulse { background: ${RED} !important; }
`;

export function LibraryView({ isDeleteMode, onBack }: LibraryViewProps) {
  const { songs, playSong, fetchSongs, songsLoaded } = useMusicStore();
  const [isShuffleActive, setIsShuffleActive] = useState(false);

  useEffect(() => {
    if (!songsLoaded) fetchSongs();
  }, [songsLoaded, fetchSongs]);

  const firstSongCover = songs.length > 0 ? songs[0].coverUrl : null;

  const handlePlayAll = () => {
    if (songs.length > 0) {
      const songsToPlay = isShuffleActive ? [...songs].sort(() => Math.random() - 0.5) : songs;
      playSong(songsToPlay[0], songsToPlay);
    }
  };

  const handleShuffle = () => {
    setIsShuffleActive(!isShuffleActive);
    if (songs.length > 0) {
      const shuffledSongs = [...songs].sort(() => Math.random() - 0.5);
      playSong(shuffledSongs[0], shuffledSongs);
    }
  };

  return (
    <div className="h-full overflow-y-auto pb-24 px-4 pt-4">
      <style>{STYLE}</style>

      <header className="relative overflow-hidden flex items-end gap-5 p-5 mb-4" style={{ background: '#121316', borderBottom: `4px solid ${RED}`, color: '#fff' }}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-40 w-40" style={{ background: `repeating-linear-gradient(135deg, ${RED} 0 3px, transparent 3px 12px)`, opacity: 0.45, clipPath: 'polygon(60% 0, 100% 0, 40% 100%, 0 100%)' }} />

        <div className="relative w-24 h-24 sm:w-36 sm:h-36 shrink-0" style={{ clipPath: CUT }}>
          {firstSongCover ? (
            <img src={firstSongCover} alt="Library cover" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-white/10">
              <Music2 size={32} />
            </div>
          )}
        </div>

        <div className="relative flex-1 min-w-0">
          {onBack && (
            <button onClick={onBack} aria-label="Back" className="mb-2">
              <ArrowLeft size={24} />
            </button>
          )}
          <h1 className="text-3xl sm:text-5xl font-extrabold italic uppercase">All Songs</h1>
          <p className="text-sm opacity-70">{songs.length} songs</p>
        </div>

        <div className="relative flex items-center gap-3">
          <button
            onClick={handleShuffle}
            aria-label="Shuffle"
            aria-pressed={isShuffleActive}
            className="w-12 h-12 flex items-center justify-center border"
            style={{ borderColor: isShuffleActive ? RED : 'rgba(255,255,255,.3)', color: isShuffleActive ? RED : '#fff' }}
          >
            <Shuffle size={20} />
          </button>
          <button onClick={handlePlayAll} aria-label="Play all" className="w-16 h-16 flex items-center justify-center hover:scale-105 transition-transform" style={{ background: RED, clipPath: CUT, color: '#fff' }}>
            <Play size={24} fill="currentColor" />
          </button>
        </div>
      </header>

      {/* shortcut: tombol ini belum punya fungsi, hapus "disabled" setelah onClick dibuat */}
      <button disabled className="flex items-center gap-2 px-3 py-2 mb-3 text-sm border border-dashed opacity-50" style={{ background: '#fff', borderColor: '#0f0f0f', color: '#0f0f0f' }}>
        <Plus size={16} /> Add to playlist
      </button>

      {songs.length === 0 ? (
        <div className="text-center py-20" style={{ background: '#fff', color: '#0f0f0f' }}>
          <Music2 size={64} className="mx-auto opacity-30 mb-4" />
          <h2 className="text-xl font-bold mb-2">No songs yet</h2>
          <p className="opacity-70">Add songs to start your library</p>
        </div>
      ) : (
        <div className="lib-list grid gap-2 xl:grid-cols-2">
          {songs.map((song) => (
            <LibrarySongCard key={song.id} song={song} queue={songs} isDeleteMode={isDeleteMode} />
          ))}
        </div>
      )}
    </div>
  );
}
