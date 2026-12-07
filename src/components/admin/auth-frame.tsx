import Image from "next/image";

// Network drawn behind the card: fixed node positions (no randomness, so server and client
// render the same markup) and the links between them.
const NODES: [number, number][] = [
  [120, 140], [260, 90], [380, 210], [210, 300], [90, 420], [330, 470], [520, 380],
  [1080, 120], [1210, 230], [1320, 110], [1150, 360], [1290, 470], [1010, 520],
  [640, 760], [820, 690], [940, 820], [460, 640], [1180, 700],
];
const LINKS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 2], [5, 6], [2, 6],
  [7, 8], [8, 9], [7, 9], [8, 10], [10, 11], [10, 12], [11, 17],
  [13, 14], [14, 15], [13, 16], [16, 5], [14, 12], [15, 17],
];

function TechBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Deep base glow */}
      <div className="absolute inset-0 bg-[radial-gradient(900px_600px_at_50%_55%,rgb(37_99_235/0.16),transparent_70%),radial-gradient(700px_500px_at_10%_90%,rgb(56_189_248/0.12),transparent_70%),radial-gradient(700px_500px_at_92%_8%,rgb(99_102_241/0.14),transparent_70%)]" />
      {/* Data pattern: a faint dot grid */}
      <div className="absolute inset-0 opacity-50 [background-image:radial-gradient(rgb(148_163_184/0.22)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_75%)]" />

      {/* Network of nodes and links */}
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <g stroke="rgb(56 189 248 / 0.16)" strokeWidth="1">
          {LINKS.map(([a, b]) => (
            <line key={`${a}-${b}`} x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} />
          ))}
        </g>
        {NODES.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="7" fill="rgb(56 189 248 / 0.08)" />
            <circle cx={x} cy={y} r="2.4" fill={i % 4 === 0 ? "#7dd3fc" : "rgb(147 197 253 / 0.7)"} />
          </g>
        ))}
      </svg>

      {/* Glowing arcs: two large rings, each drawn twice (a blurred glow under a crisp line) */}
      <svg
        viewBox="0 0 800 800"
        className="adm-auth-spin absolute -bottom-[38vmin] -left-[30vmin] h-[110vmin] w-[110vmin] opacity-90"
      >
        <defs>
          <linearGradient id="adm-arc-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#22d3ee" stopOpacity="0" />
            <stop offset="0.45" stopColor="#38bdf8" />
            <stop offset="1" stopColor="#2563eb" stopOpacity="0.1" />
          </linearGradient>
          <filter id="adm-arc-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
        <circle cx="400" cy="400" r="330" fill="none" stroke="url(#adm-arc-a)" strokeWidth="14" filter="url(#adm-arc-glow)" />
        <circle cx="400" cy="400" r="330" fill="none" stroke="url(#adm-arc-a)" strokeWidth="2.5" />
        <circle cx="400" cy="400" r="270" fill="none" stroke="url(#adm-arc-a)" strokeWidth="1" strokeDasharray="2 10" opacity="0.7" />
      </svg>
      <svg
        viewBox="0 0 800 800"
        className="adm-auth-spin-rev absolute -right-[26vmin] -top-[34vmin] h-[95vmin] w-[95vmin] opacity-80"
      >
        <defs>
          <linearGradient id="adm-arc-b" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6366f1" stopOpacity="0.1" />
            <stop offset="0.55" stopColor="#3b82f6" />
            <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle cx="400" cy="400" r="320" fill="none" stroke="url(#adm-arc-b)" strokeWidth="14" filter="url(#adm-arc-glow)" />
        <circle cx="400" cy="400" r="320" fill="none" stroke="url(#adm-arc-b)" strokeWidth="2.5" />
      </svg>
    </div>
  );
}

// Sign-in and password screens: a single glass card centred over a dark technology backdrop.
// Purely presentational (server component); it renders no admin navigation or data, so a
// signed-out visitor sees nothing but the form.
export function AuthFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main id="main" className="adm-auth relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-[#04060d] px-5 py-14">
      <TechBackdrop />
      <div className="relative w-full max-w-[420px]">
        <div className="rounded-[28px] border border-white/15 bg-white/[0.06] px-7 py-9 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8),inset_0_1px_0_rgb(255_255_255/0.12)] backdrop-blur-xl sm:px-10 sm:py-11">
          <Image
            src="/brand/novarox-logo.png"
            alt="NovaroX Digital"
            width={150}
            height={51}
            priority
            className="mx-auto h-8 w-auto"
          />
          <h1 className="mt-7 text-center text-[30px] font-semibold tracking-[-0.025em] text-white">{title}</h1>
          <div className="mt-2 text-center text-[14px] leading-relaxed text-white/60">{subtitle}</div>
          <div className="mt-8">{children}</div>
        </div>
        <p className="mt-6 text-center text-[12.5px] text-white/40">Website owner only. Every sign-in is logged.</p>
      </div>
    </main>
  );
}
