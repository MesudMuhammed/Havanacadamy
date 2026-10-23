import { useEffect, useRef, useState } from "react";
import { Pause, Play, Quote } from "lucide-react";

const fmt = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

/** Custom student recording card; only one recording plays at a time via the `audio-play` window event. */
export function AudioTestimonial({ name, place, url }: { name: string; place: string; url: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);

  useEffect(() => {
    const stop = (e: Event) => { if ((e as CustomEvent).detail !== url) ref.current?.pause(); };
    window.addEventListener("audio-play", stop);
    return () => window.removeEventListener("audio-play", stop);
  }, [url]);

  const toggle = () => {
    const a = ref.current;
    if (!a) return;
    if (a.paused) { window.dispatchEvent(new CustomEvent("audio-play", { detail: url })); void a.play(); } else a.pause();
  };
  const pct = dur ? (time / dur) * 100 : 0;

  return (
    <figure className={`relative flex min-w-0 flex-col gap-5 rounded-2xl border bg-background p-6 shadow-sm transition ${playing ? "border-primary shadow-md" : "hover:border-primary/40"}`}>
      <Quote className="absolute right-5 top-5 h-8 w-8 text-primary/15" aria-hidden="true" />
      <figcaption className="flex items-center gap-3 pr-10">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-lg font-bold text-primary">{name[0]}</span>
        <span className="min-w-0">
          <span className="block font-semibold text-foreground">{name}</span>
          <span className="block truncate text-sm text-muted-foreground">{place}</span>
        </span>
      </figcaption>
      <div className="flex items-center gap-3">
        <button onClick={toggle} aria-label={`${playing ? "Pause" : "Play"} ${name}'s recording`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:scale-105">
          {playing ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
        </button>
        <div className="min-w-0 flex-1">
          <input
            type="range" min={0} max={dur || 0} step={0.1} value={time}
            onChange={(e) => { if (ref.current) ref.current.currentTime = Number(e.target.value); }}
            aria-label="Seek"
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-primary"
            style={{ background: `linear-gradient(to right, var(--primary) ${pct}%, var(--border) ${pct}%)` }}
          />
          <div className="mt-1 flex justify-between text-xs tabular-nums text-muted-foreground"><span>{fmt(time)}</span><span>{fmt(dur)}</span></div>
        </div>
      </div>
      <audio
        ref={ref} src={url} preload="metadata"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
      />
    </figure>
  );
}
