import { Github, GitMerge, Zap, ShieldCheck, GitBranch } from "lucide-react";

function Login() {
  const handleLogin = () => {
    window.location.href = "http://localhost:5000/auth/github";
  };

  return (
    <div className="min-h-screen bg-[#080a0f] flex items-center justify-center font-mono relative overflow-hidden px-4">
      {/* ── Background glows ── */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(20,184,166,0.09),transparent)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_50%_40%_at_80%_90%,rgba(20,184,166,0.05),transparent)]" />
      <div
        className="pointer-events-none fixed inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(20,184,166,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(20,184,166,0.03) 1px,transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />

      {/* ── Card ── */}
      <div className="relative z-10 w-full max-w-md">
        {/* Glow behind card */}
        <div className="absolute -inset-px rounded-3xl bg-gradient-to-br from-teal-500/20 via-transparent to-transparent blur-sm pointer-events-none" />

        <div className="relative bg-white/[0.03] border border-white/[0.08] rounded-3xl p-10 backdrop-blur-md flex flex-col items-center text-center gap-8">
          {/* ── Logo mark ── */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500/20 to-teal-600/5 border border-teal-500/30 flex items-center justify-center shadow-[0_0_30px_rgba(20,184,166,0.2)]">
                <GitMerge size={30} className="text-teal-400" />
              </div>
              {/* Ping dot */}
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-teal-400 border-2 border-[#080a0f] shadow-[0_0_8px_rgba(20,184,166,0.8)]" />
            </div>

            <div>
              <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 via-slate-200 to-teal-400 bg-clip-text text-transparent">
                SmartMerge
              </h1>
              <p className="text-[10px] tracking-[3px] uppercase text-slate-600 mt-1">
                MVP · Conflict Resolution
              </p>
            </div>
          </div>

          {/* ── Divider ── */}
          <div className="w-full h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

          {/* ── Feature pills ── */}
          <div className="flex flex-wrap justify-center gap-2">
            {[
              { icon: <Zap size={11} />, label: "Auto Resolve" },
              { icon: <ShieldCheck size={11} />, label: "Conflict Safe" },
              { icon: <GitBranch size={11} />, label: "Branch Aware" },
            ].map(({ icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold tracking-wide text-teal-400 bg-teal-500/10 border border-teal-500/20"
              >
                {icon}
                {label}
              </span>
            ))}
          </div>

          {/* ── Tagline ── */}
          <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
            Automatically detect and resolve Git merge conflicts — powered by
            your GitHub repositories.
          </p>

          {/* ── Login button ── */}
          <button
            onClick={handleLogin}
            className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl
              bg-slate-100 hover:bg-white
              text-slate-900 font-bold text-sm
              shadow-[0_0_24px_rgba(20,184,166,0.15),0_4px_16px_rgba(0,0,0,0.5)]
              hover:shadow-[0_0_32px_rgba(20,184,166,0.3),0_8px_24px_rgba(0,0,0,0.5)]
              hover:-translate-y-0.5 active:translate-y-0
              transition-all duration-150"
          >
            <Github size={18} />
            Login with GitHub
          </button>

          {/* ── Footer note ── */}
          <p className="text-[10px] text-slate-700">
            By continuing you agree to our terms of service
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
