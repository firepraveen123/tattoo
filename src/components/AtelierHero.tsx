"use client";

import { useEffect, useRef, useState } from "react";


const HERO_VIDEOS = [
  { src: "/hero-logo-banner.jpg", label: "Impressive Tattoo Studioz", type: "image" as const },
  { src: "/videos/tattoo-2.mp4", label: "Neon Sleeve Artistry", type: "video" as const },
  { src: "/videos/tattoo-girl-2.mp4", label: "Fine-Line Portrait", type: "video" as const },
  { src: "/videos/tattoo-girl-3.mp4", label: "Neck & Collarbone Ink", type: "video" as const },
  { src: "/videos/tattoo-girl-4.mp4", label: "Vintage Atelier Ink", type: "video" as const },
  { src: "/videos/tattoo-girl-5.mp4", label: "Bespoke Arm Sleeve", type: "video" as const },
  { src: "/videos/tattoo-girl-6.mp4", label: "Editorial Studio Look", type: "video" as const },
];

export function AtelierHero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    let started = false;

    const startBeat = () => {
      if (started) return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      started = true;
      audioCtxRef.current = ctx;

      const chords = [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0],  // Am7
        [146.83, 220.0, 261.63, 329.63], // Dm9
        [196.0, 246.94, 293.66, 349.23], // G7
      ];
      const bassNotes = [65.41, 55.0, 73.42, 49.0];
      let step = 0;

      const tick = () => {
        if (!audioCtxRef.current) return;
        const now = ctx.currentTime;

        // Warm sultry electric-piano chord every 4 steps
        if (step % 4 === 0) {
          const chordIdx = Math.floor(step / 4) % chords.length;
          chords[chordIdx].forEach((freq) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(0.1, now + 0.12);
            gain.gain.exponentialRampToValueAtTime(0.0005, now + 1.5);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 1.9);
          });

          // Deep smooth sub-bass
          const bassOsc = ctx.createOscillator();
          const bassGain = ctx.createGain();
          bassOsc.type = "sine";
          bassOsc.frequency.setValueAtTime(bassNotes[chordIdx], now);
          bassGain.gain.setValueAtTime(0.001, now);
          bassGain.gain.exponentialRampToValueAtTime(0.35, now + 0.08);
          bassGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
          bassOsc.connect(bassGain);
          bassGain.connect(ctx.destination);
          bassOsc.start(now);
          bassOsc.stop(now + 1.8);
        }

        // Soft R&B kick on 0 and 2
        if (step % 2 === 0) {
          const kickOsc = ctx.createOscillator();
          const kickGain = ctx.createGain();
          kickOsc.type = "sine";
          kickOsc.frequency.setValueAtTime(95, now);
          kickOsc.frequency.exponentialRampToValueAtTime(38, now + 0.16);
          kickGain.gain.setValueAtTime(0.4, now);
          kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
          kickOsc.connect(kickGain);
          kickGain.connect(ctx.destination);
          kickOsc.start(now);
          kickOsc.stop(now + 0.22);
        }

        step += 1;
      };

      tick();
      intervalRef.current = window.setInterval(tick, 380);
    };

    startBeat();
    const onInteract = () => {
      startBeat();
      if (started) window.removeEventListener("pointerdown", onInteract);
    };
    window.addEventListener("pointerdown", onInteract);

    return () => {
      window.removeEventListener("pointerdown", onInteract);
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_VIDEOS.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      aria-label="Impressive Tattoo Studioz Hero"
      className="relative w-full min-h-[680px] lg:min-h-[820px] rounded-lg overflow-hidden border border-outline text-white flex items-center justify-center bg-[#0D1118]"
    >
      {/* Auto-Slider (Logo + Videos) */}
      {HERO_VIDEOS.map((item, idx) =>
        item.type === "image" ? (
          <img
            key={item.src}
            src={item.src}
            alt={item.label}
            aria-hidden={idx !== activeIndex}
            className={`absolute inset-0 z-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
              idx === activeIndex ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          />
        ) : (
          <video
            key={item.src}
            src={item.src}
            aria-hidden={idx !== activeIndex}
            className={`absolute inset-0 z-0 w-full h-full object-cover blur-[5px] scale-[1.03] transition-opacity duration-1000 ease-in-out ${
              idx === activeIndex ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
            autoPlay
            muted
            loop
            playsInline
            preload={idx === 1 ? "auto" : "metadata"}
          />
        )
      )}

      {/* Subtle Dark Scrim for Typography Contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-black/25"
      />

      {/* Centered Company Name & Description (No Box) */}
      <div
        className={`relative z-10 w-full px-6 sm:px-10 lg:px-14 py-12 flex flex-col items-center justify-center text-center transition-opacity duration-500 ${
          activeIndex === 0 ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <h2 className="font-display text-4xl sm:text-6xl md:text-7xl xl:text-[82px] font-extrabold uppercase tracking-[-0.025em] leading-[0.98] drop-shadow-[0_6px_24px_rgba(0,0,0,0.75)]">
          <span className="block">
            <span className="kinetic-mask">
              <span
                className="kinetic-word text-white"
                style={{ animationDelay: "0.12s" }}
              >
                IMPRESSIVE
              </span>
            </span>
          </span>
          <span className="block mt-1">
            <span className="kinetic-mask mr-3 sm:mr-5">
              <span
                className="kinetic-word gold-shimmer-text"
                style={{ animationDelay: "0.26s" }}
              >
                TATTOO
              </span>
            </span>
            <span className="kinetic-mask">
              <span
                className="kinetic-word text-white"
                style={{ animationDelay: "0.4s" }}
              >
                STUDIOZ
              </span>
            </span>
          </span>
        </h2>

        <p
          className="stagger-fade mt-5 max-w-2xl text-base sm:text-lg md:text-[19px] leading-[1.68] text-white font-normal drop-shadow-[0_3px_14px_rgba(0,0,0,0.85)]"
          style={{ animationDelay: "0.54s" }}
        >
          Precision fine-line botanicals, bold Japanese Irezumi, and bespoke
          realism — crafted with sterile precision and timeless artistry.
        </p>
      </div>

      {/* Slide Indicators (Bottom-Left) */}
      <div
        role="tablist"
        aria-label="Hero video slides"
        className="absolute bottom-6 left-6 sm:bottom-8 sm:left-10 z-10 flex items-center gap-2"
      >
        {HERO_VIDEOS.map((video, idx) => (
          <button
            key={video.src}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            aria-label={`Show video ${idx + 1}: ${video.label}`}
            onClick={() => setActiveIndex(idx)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === activeIndex
                ? "w-7 bg-[#EAB668]"
                : "w-2 bg-white/45 hover:bg-white/75"
            }`}
          />
        ))}
      </div>

      {/* CEO Signature (Right Side) */}
      <div
        className="stagger-fade absolute bottom-6 right-6 sm:bottom-8 sm:right-10 z-10 text-right drop-shadow-[0_3px_14px_rgba(0,0,0,0.9)]"
        style={{ animationDelay: "0.65s" }}
      >
        <p className="font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#EAB668]">
          CEO
        </p>
        <p className="font-display text-lg sm:text-xl font-bold tracking-[0.04em] text-white mt-0.5">
          Vijay
        </p>
      </div>
    </section>
  );
}
