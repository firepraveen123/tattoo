"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

const IREZUMI_THEME = {
  backdrop:
    "radial-gradient(circle at 82% 18%, rgba(217, 119, 66, 0.26) 0%, rgba(217, 119, 66, 0) 52%), radial-gradient(circle at 18% 85%, rgba(56, 97, 140, 0.24) 0%, rgba(56, 97, 140, 0) 55%), linear-gradient(165deg, #0D1118 0%, #151B26 55%, #1A1416 100%)",
  strokeColor: "#EAB668",
  dotRgb: "234, 182, 104",
  washRgb: "56, 97, 140",
  compassOpacity: 0.75,
  lotusOpacity: 0.85,
  botanicalOpacity: 0.45,
  wavesOpacity: 1,
};

const STUDIO_VIDEO = {
  src: "/videos/tattoo-2.mp4",
  tag: "STUDIO CRAFT",
  title: "Bespoke Artistry",
  subtitle: "Custom stencils crafted for every collector.",
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@tattoo.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [shake, setShake] = useState(false);
  const [loading, setLoading] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const leftVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("studio_toast");
    if (!raw) return;
    sessionStorage.removeItem("studio_toast");
    try {
      const parsed = JSON.parse(raw) as {
        type: "success" | "error";
        title: string;
        message: string;
      };
      if (parsed.type === "error") {
        toast.error(parsed.title, { description: parsed.message });
      } else {
        toast.success(parsed.title, { description: parsed.message });
      }
    } catch {
      // ignore
    }
  }, []);

  // Animated Stipple & Ink-Wash Canvas + Mouse Parallax
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let canvasW = 0;
    let canvasH = 0;
    let animPhase = 0;
    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const stippleDots = Array.from({ length: 68 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.9,
      driftX: (Math.random() - 0.5) * 0.00025,
      driftY: -0.00012 - Math.random() * 0.00028,
      alpha: 0.12 + Math.random() * 0.28,
    }));

    function onMouseMove(e: MouseEvent) {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    }

    function resize() {
      if (!canvas || !canvas.parentElement || !ctx) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasW = rect.width;
      canvasH = rect.height;
      canvas.width = canvasW * dpr;
      canvas.height = canvasH * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function render() {
      if (!ctx || !canvas) return;
      animPhase += 0.012;
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;

      if (svgRef.current) {
        svgRef.current.style.transform = `translate3d(${(-currentX * 14).toFixed(1)}px, ${(-currentY * 11).toFixed(1)}px, 0)`;
      }
      canvas.style.transform = `translate3d(${(-currentX * 7).toFixed(1)}px, ${(-currentY * 6).toFixed(1)}px, 0)`;

      ctx.clearRect(0, 0, canvasW, canvasH);
      const cfg = IREZUMI_THEME;

      const washX =
        canvasW * (0.22 + Math.sin(animPhase * 0.6) * 0.04) - currentX * 12;
      const washY =
        canvasH * (0.32 + Math.cos(animPhase * 0.5) * 0.04) - currentY * 10;
      const grad1 = ctx.createRadialGradient(
        washX,
        washY,
        10,
        washX,
        washY,
        Math.max(canvasW, canvasH) * 0.35
      );
      grad1.addColorStop(0, `rgba(${cfg.washRgb}, 0.14)`);
      grad1.addColorStop(1, `rgba(${cfg.washRgb}, 0)`);
      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, canvasW, canvasH);

      for (let i = 0; i < stippleDots.length; i++) {
        const dot = stippleDots[i];
        dot.x += dot.driftX;
        dot.y += dot.driftY;
        if (dot.y < -0.02) dot.y = 1.02;
        if (dot.x < -0.02) dot.x = 1.02;
        if (dot.x > 1.02) dot.x = -0.02;

        ctx.fillStyle = `rgba(${cfg.dotRgb}, ${dot.alpha})`;
        ctx.beginPath();
        ctx.arc(dot.x * canvasW, dot.y * canvasH, dot.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    }

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("resize", resize);
    resize();
    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setShake(true);
      setTimeout(() => setShake(false), 380);
      toast.error("Missing Credentials", {
        description: "Please enter both your Username / Email and Password.",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        const msg = data.error || "Invalid credentials.";
        setShake(true);
        setTimeout(() => setShake(false), 380);
        toast.error("Sign In Failed", { description: msg });
        setLoading(false);
        return;
      }

      sessionStorage.setItem(
        "studio_toast",
        JSON.stringify({
          type: "success",
          title: "Signed In Successfully",
          message: "Welcome back to IMPRESSIVE TATTOO STUDIOZ.",
        })
      );
      new Audio("/welcome.mp3").play().catch(() => {});
      router.push("/");
      router.refresh();
    } catch {
      const msg = "Network error while signing in. Please try again.";
      toast.error("Network Error", { description: msg });
      setLoading(false);
    }
  }

  const cfg = IREZUMI_THEME;

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 text-[#161311]">
      {/* LEFT SIDE (7 Cols): Continuous Looping Tattoo Video */}
      <div className="relative lg:col-span-7 min-h-[340px] lg:min-h-screen overflow-hidden bg-[#161311] flex flex-col justify-between">
        <video
          ref={leftVideoRef}
          src={STUDIO_VIDEO.src}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedMetadata={(e) => {
            e.currentTarget.playbackRate = 0.45;
          }}
          onTimeUpdate={(e) => {
            const vid = e.currentTarget;
            const limit = vid.duration ? Math.min(5.5, vid.duration * 0.5) : 5.5;
            if (vid.currentTime >= limit) {
              vid.currentTime = 0;
              void vid.play().catch(() => {});
            }
          }}
          className="absolute inset-0 z-0 w-full h-full object-cover"
        />

        {/* Top Studio Pill */}
        <div className="relative z-10 p-6 sm:p-10 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/30 backdrop-blur-md border border-white/20 text-white font-mono text-[11px] uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
            IMPRESSIVE TATTOO STUDIOZ
          </span>
        </div>

        {/* Bottom Caption */}
        <div className="relative z-10 p-6 sm:p-10">
          <div className="max-w-lg rounded-2xl bg-black/25 backdrop-blur-md border border-white/20 p-5 sm:p-6 text-white">
            <span className="font-mono text-[11px] uppercase tracking-widest text-primary-container">
              {STUDIO_VIDEO.tag}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
              {STUDIO_VIDEO.title}
            </h2>
            <p className="font-body text-body-md text-white/90 mt-1">
              {STUDIO_VIDEO.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE (5 Cols): Layered Tattoo Artwork + Login Form */}
      <div
        style={{ background: cfg.backdrop }}
        className="relative lg:col-span-5 flex flex-col items-center justify-center p-5 sm:p-8 overflow-hidden transition-[background] duration-500"
      >
        {/* Layered Canvas + Fine-Line SVG Artwork */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full opacity-80"
          />
          <svg
            ref={svgRef}
            stroke={cfg.strokeColor}
            className="absolute -inset-6 w-[calc(100%+3rem)] h-[calc(100%+3rem)]"
            viewBox="0 0 800 900"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            {/* Top-Right Compass & Needle */}
            <g
              style={{ opacity: cfg.compassOpacity }}
              strokeOpacity="0.22"
              transform="translate(650, 175)"
            >
              <circle cx="0" cy="0" r="116" strokeWidth="1" strokeDasharray="3 6" />
              <circle cx="0" cy="0" r="84" strokeWidth="1.15" />
              <polygon
                points="0,-96 12,-20 96,0 12,20 0,96 -12,20 -96,0 -12,-20"
                strokeWidth="1"
                fill="#EAB668"
                fillOpacity="0.06"
              />
              <g transform="rotate(-38)">
                <line
                  x1="-130"
                  y1="0"
                  x2="130"
                  y2="0"
                  strokeWidth="1.2"
                  strokeDasharray="10 5 2 5"
                />
              </g>
            </g>

            {/* Upper-Left Lotus Motif */}
            <g
              style={{ opacity: cfg.lotusOpacity }}
              strokeOpacity="0.20"
              transform="translate(140, 210)"
            >
              <circle cx="0" cy="0" r="92" strokeWidth="0.75" strokeDasharray="2 7" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <path
                  key={deg}
                  d="M0 -72 C 28 -42, 32 -10, 0 20 C -32 -10, -28 -42, 0 -72 Z"
                  strokeWidth="1.1"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r="16" strokeWidth="1" />
            </g>

            {/* Botanical Stems */}
            <g
              style={{ opacity: cfg.botanicalOpacity }}
              strokeOpacity="0.22"
              transform="translate(660, 620)"
            >
              <path d="M40 220 C 10 120, -30 50, -68 -60" strokeWidth="1.35" />
              <path
                d="M-8 100 C -42 88, -68 66, -84 44 C -52 46, -26 66, -8 100 Z"
                strokeWidth="1"
              />
              <path
                d="M-4 100 C 28 88, 52 66, 66 42 C 36 46, 12 66, -4 100 Z"
                strokeWidth="1"
              />
            </g>

            {/* Irezumi Waves */}
            <g style={{ opacity: cfg.wavesOpacity }} strokeOpacity="0.20">
              <path
                d="M-40 770 Q 30 735, 100 770 T 240 770 T 380 770 T 520 770 T 660 770 T 840 770"
                strokeWidth="1.25"
              />
              <path
                d="M-40 800 Q 30 765, 100 800 T 240 800 T 380 800 T 520 800 T 660 800 T 840 800"
                strokeWidth="1"
                strokeDasharray="6 5"
              />
            </g>
          </svg>
        </div>

        {/* Studio Admin Portal Login (Merged with Irezumi Background — No Box) */}
        <main
          aria-label="Studio Admin Portal Login"
          className={`relative z-10 w-full max-w-[420px] px-2 sm:px-4 py-6 text-white ${
            shake ? "shake-error" : ""
          }`}
        >
          {/* Top Brand Header */}
          <header className="flex items-center gap-3.5 pb-6 border-b border-white/15">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FDE6B1] via-[#EAB668] to-[#8C3B19] text-[#161311] shadow-[0_8px_22px_-6px_rgba(234,182,104,0.45)] ring-1 ring-white/20">
              <span className="font-headline text-sm font-extrabold tracking-[0.08em]">
                INK
              </span>
              <span
                className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0D1118]"
                title="Cluster0 Online"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-[15px] sm:text-base font-extrabold tracking-[0.04em] text-white uppercase leading-tight truncate">
                IMPRESSIVE TATTOO STUDIOZ
              </h1>
              <p className="mt-0.5 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#EAB668] uppercase">
                STUDIO ADMIN PORTAL
              </p>
            </div>
          </header>

          {/* Welcome Section */}
          <div className="mt-6">
            <h2 className="text-2xl sm:text-[26px] font-bold tracking-[-0.02em] text-white leading-snug">
              Welcome Back
            </h2>
            <p className="mt-1 text-sm text-slate-300 leading-relaxed">
              Sign in with your studio administrator account.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="usernameEmail"
                className="block font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-300 uppercase mb-2"
              >
                USERNAME / EMAIL
              </label>
              <div className="relative group">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400 group-focus-within:text-[#EAB668] transition-colors">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    mail
                  </span>
                </span>
                <input
                  id="usernameEmail"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email or username"
                  className="w-full rounded-xl bg-white/[0.07] border border-white/15 backdrop-blur-md pl-10 pr-4 py-3 text-[13.5px] font-medium text-white placeholder:text-slate-400 focus:outline-none focus:bg-white/[0.12] focus:border-[#EAB668] focus:ring-4 focus:ring-[#EAB668]/15 transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="passwordInput"
                className="block font-mono text-[11px] font-semibold tracking-[0.14em] text-slate-300 uppercase mb-2"
              >
                PASSWORD
              </label>
              <div className="relative group">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400 group-focus-within:text-[#EAB668] transition-colors">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    lock
                  </span>
                </span>
                <input
                  id="passwordInput"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className={`w-full rounded-xl bg-white/[0.07] border border-white/15 backdrop-blur-md pl-10 pr-11 py-3 text-sm font-medium text-white placeholder:tracking-normal placeholder:text-slate-400 focus:outline-none focus:bg-white/[0.12] focus:border-[#EAB668] focus:ring-4 focus:ring-[#EAB668]/15 transition-all ${
                    showPassword ? "tracking-normal" : "tracking-[0.12em]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-2.5 my-auto flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl py-3.5 px-5 text-sm font-bold text-[#161311] bg-gradient-to-r from-[#FDE6B1] via-[#EAB668] to-[#C86D3B] hover:brightness-105 hover:-translate-y-0.5 tracking-[0.01em] flex items-center justify-center gap-2.5 shadow-[0_14px_28px_-8px_rgba(234,182,104,0.4)] disabled:opacity-60 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  login
                </span>
                <span>{loading ? "Signing In..." : "Sign In To Studio"}</span>
              </button>
            </div>
          </form>
          <p className="mt-6 text-center text-xs text-white/50">
            Powered &amp; Developed by{" "}
            <a
              href="https://praveenkumarselvan.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-300 hover:underline"
            >
              Praveen
            </a>
          </p>
        </main>
      </div>
    </div>
  );
}
