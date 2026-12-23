import { Sparkles, ShieldCheck, Mic, LineChart } from "lucide-react";

const features = [
  { icon: Sparkles, title: "AI candidate sourcing", text: "Find matching profiles from Naukri and LinkedIn in one click." },
  { icon: ShieldCheck, title: "Proctored screening", text: "Secure Level 1 exams with live monitoring." },
  { icon: Mic, title: "AI voice interviews", text: "Consistent Level 2 interviews, scored automatically." },
  { icon: LineChart, title: "Clear evaluations", text: "Decision-ready reports for every candidate." },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-[#0a0e27] lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a0e27] via-[#141a4a] to-[#2a1b6b]" />
        <div className="sm-hero-grid absolute inset-0" />
        <div className="sm-float absolute -top-24 -left-20 h-96 w-96 rounded-full bg-[#7c3aed]/40 blur-3xl" />
        <div className="sm-float-slow absolute -bottom-32 -right-16 h-[28rem] w-[28rem] rounded-full bg-[#00e5ff]/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-xl shadow-indigo-950/50">
            <Sparkles className="h-5 w-5 text-white" />
          </span>
          <span className="text-2xl font-bold tracking-tight text-white">
            Skill<span className="text-[#00e5ff]">Mate</span>
          </span>
        </div>

        <div className="relative max-w-xl">
          <h1 className="text-4xl font-bold leading-[1.15] tracking-tight text-white xl:text-5xl">
            Hire smarter with an{" "}
            <span className="whitespace-nowrap bg-gradient-to-r from-cyan-300 to-violet-300 bg-clip-text text-transparent">AI-powered</span>{" "}
            interview platform
          </h1>
          <p className="mt-4 text-base text-slate-300/80">
            From job description to final evaluation, run your entire hiring pipeline in one place.
          </p>
          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            {features.map((f) => (
              <div key={f.title} className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur-sm transition-colors hover:bg-white/[0.08]">
                <f.icon className="h-5 w-5 text-[#00e5ff]" />
                <p className="mt-3 text-sm font-semibold text-white">{f.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300/70">{f.text}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs tracking-wide text-slate-400/80">Product by Softsuave&apos;s AI team</p>
      </div>

      {/* Form panel */}
      <div className="relative flex items-center justify-center bg-[radial-gradient(800px_400px_at_100%_0%,oklch(0.94_0.04_277/0.6),transparent)] p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400">
              <Sparkles className="h-5 w-5 text-white" />
            </span>
            <span className="text-xl font-bold tracking-tight">Skill<span className="text-primary">Mate</span></span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
