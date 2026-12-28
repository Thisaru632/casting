import { useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Film } from 'lucide-react';

export default function ReelPlayer({ src }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  return (
    <div className="relative mx-auto w-full max-w-[380px] aspect-[9/14] max-h-[540px] rounded-2xl overflow-hidden bg-navy-950 group">
      <video
        ref={videoRef}
        src={src}
        muted={isMuted}
        loop
        playsInline
        onClick={togglePlay}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="w-full h-full object-cover cursor-pointer"
      />

      <div className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-navy-950/70 text-amber-400 text-[11px] font-semibold backdrop-blur-xs">
        <Film className="w-3 h-3" />
        Reel
      </div>

      {/* Center Play Overlay when paused */}
      {!isPlaying && (
        <button
          type="button"
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/25 transition"
          aria-label="Play video"
        >
          <span className="w-14 h-14 rounded-full bg-white/90 text-navy-900 flex items-center justify-center shadow-lg">
            <Play className="w-6 h-6 ml-0.5 fill-current" />
          </span>
        </button>
      )}

      {/* Bottom Controls */}
      <div className="absolute bottom-3 inset-x-3 flex items-center justify-between">
        <button
          type="button"
          onClick={togglePlay}
          className="w-9 h-9 rounded-full bg-navy-950/75 hover:bg-navy-950 text-white flex items-center justify-center backdrop-blur-xs"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        <button
          type="button"
          onClick={toggleMute}
          className="w-9 h-9 rounded-full bg-navy-950/75 hover:bg-navy-950 text-white flex items-center justify-center backdrop-blur-xs"
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
