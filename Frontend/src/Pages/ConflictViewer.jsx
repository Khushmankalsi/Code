import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  GitMerge,
  GitPullRequest,
  FileCode2,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  ShieldCheck,
  Info,
} from "lucide-react";

/* ─────────────────────────────────────────
   Sub-components
───────────────────────────────────────── */

function Badge({ mergeable }) {
  if (mergeable === true)
    return (
      <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
        <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
        Mergeable
      </span>
    );

  if (mergeable === false)
    return (
      <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-500/10 border border-red-500/30 text-red-400">
        <span className="w-2 h-2 rounded-full bg-red-400 shadow-[0_0_6px_#f87171] animate-pulse" />
        Has Conflicts
      </span>
    );

  return (
    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/10 border border-amber-500/30 text-amber-400">
      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
      Checking…
    </span>
  );
}

function SectionLabel({ children }) {
  return (
    <p className="text-[10px] font-semibold tracking-[2.5px] uppercase text-slate-500 mb-3">
      {children}
    </p>
  );
}

function Card({ children, className = "" }) {
  return (
    <div
      className={`bg-white/[0.03] border border-white/[0.07] rounded-2xl p-7 backdrop-blur-sm ${className}`}
    >
      {children}
    </div>
  );
}

function FileRow({ path }) {
  const parts = path.split("/");
  const name = parts[parts.length - 1];
  const dir = parts.length > 1 ? parts.slice(0, -1).join("/") + "/" : "";

  return (
    <div className="flex items-center gap-3 px-4 py-2.5 bg-white/[0.03] border border-white/[0.05] rounded-lg hover:bg-teal-500/5 hover:border-teal-500/20 transition-colors">
      <div className="w-8 h-8 flex items-center justify-center rounded-md bg-teal-500/10 shrink-0">
        <FileCode2 size={15} className="text-teal-400" />
      </div>
      <span className="text-sm font-mono overflow-hidden text-ellipsis whitespace-nowrap">
        <span className="text-slate-500">{dir}</span>
        <span className="text-slate-200">{name}</span>
      </span>
    </div>
  );
}

/* ─────────────────────────────────────────
   Main component
───────────────────────────────────────── */

function ConflictViewer() {
  const location = useLocation();
  const navigate = useNavigate();

  const { pr, owner, repo } = location.state || {};

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!pr || !owner || !repo) return;

    axios
      .get(`http://localhost:5000/prs/${owner}/${repo}`, {
        withCredentials: true,
      })
      .then((res) => {
        const currentPR = res.data.find((p) => p.number === pr.number);
        if (currentPR) setFiles(currentPR.files || []);
      })
      .catch((err) => console.error(err.response?.data || err));
  }, [pr, owner, repo]);

  /* ── Empty state ── */
  if (!pr) {
    return (
      <div className="min-h-screen bg-[#080a0f] flex items-center justify-center font-mono">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-white/[0.04] border border-white/[0.08]">
            <Info size={28} className="text-slate-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-500">
            No PR Data Found
          </h3>
          <p className="text-xs text-slate-600">
            Navigate here from the dashboard to view a pull request.
          </p>
        </div>
      </div>
    );
  }

  const filePaths = files.map((f) =>
    typeof f === "string" ? f : f.filename || f.path || "",
  );

  return (
    <div className="min-h-screen bg-[#080a0f] font-mono text-slate-200 px-6 py-12 relative overflow-x-hidden">
      {/* Background effects */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(20,184,166,0.07),transparent)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_60%_40%_at_80%_80%,rgba(20,184,166,0.04),transparent)]" />

      <div className="relative z-10 max-w-3xl mx-auto flex flex-col gap-5">
        {/* ── Header ── */}
        <div className="flex items-center gap-4 mb-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-teal-500/10 border border-teal-500/20 shrink-0">
            <GitMerge size={20} className="text-teal-400" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-slate-100 to-teal-400 bg-clip-text text-transparent">
              Conflict Resolver
            </h1>
            <p className="text-[10px] tracking-[2px] uppercase text-slate-600 mt-0.5">
              {owner} / {repo}
            </p>
          </div>
        </div>

        {/* ── PR Title ── */}
        <Card>
          <SectionLabel>Pull Request</SectionLabel>
          <div className="flex items-start gap-3">
            <GitPullRequest
              size={18}
              className="text-teal-400 mt-0.5 shrink-0"
            />
            <div>
              <p className="text-lg font-bold text-slate-100 leading-snug">
                {pr.title}
              </p>
              <p className="text-xs text-slate-600 mt-1.5">
                <span className="text-slate-500">#{pr.number}</span>
                <span className="mx-2 text-slate-700">·</span>
                <span className="text-slate-500">
                  {owner}/{repo}
                </span>
              </p>
            </div>
          </div>
        </Card>

        {/* ── Merge Status ── */}
        <Card>
          <SectionLabel>Merge Status</SectionLabel>
          <div className="flex items-center gap-4 flex-wrap">
            <Badge mergeable={pr.mergeable} />
            <p className="text-xs text-slate-600">
              {pr.mergeable === true &&
                "No conflicts detected — ready to merge."}
              {pr.mergeable === false &&
                "Conflicts must be resolved before merging."}
              {pr.mergeable === null && "GitHub is computing mergeability…"}
            </p>
          </div>
        </Card>

        {/* ── Affected Files ── */}
        {filePaths.length > 0 && (
          <Card>
            <SectionLabel>Affected Files · {filePaths.length}</SectionLabel>
            <div className="flex flex-col gap-2">
              {filePaths.map((path, i) => (
                <FileRow key={i} path={path} />
              ))}
            </div>
          </Card>
        )}

        {/* ── Resolution Action ── */}
        <div className="bg-gradient-to-br from-teal-500/[0.07] to-teal-500/[0.02] border border-teal-500/20 rounded-2xl p-7">
          <SectionLabel>Resolution Strategy</SectionLabel>

          <div className="flex items-start gap-3 mb-6">
            <ShieldCheck size={16} className="text-teal-400 mt-0.5 shrink-0" />
            <p className="text-xs text-slate-400 leading-relaxed">
              <span className="text-teal-400 font-medium">
                Feature branch wins
              </span>{" "}
              — All conflicting hunks are resolved by accepting incoming changes
              from the feature branch. Base branch changes in conflict zones
              will be overwritten.
            </p>
          </div>

          <button
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              try {
                await axios.post(
                  `http://localhost:5000/resolve/${owner}/${repo}/${pr.number}`,
                  {},
                  { withCredentials: true },
                );
                alert("Conflict resolved successfully!");
                navigate("/dashboard");
              } catch (err) {
                console.error(err.response?.data || err);
                alert("Failed to resolve conflict");
              } finally {
                setLoading(false);
              }
            }}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl font-bold text-sm
              bg-gradient-to-r from-teal-500 to-teal-600 text-slate-950
              shadow-[0_0_20px_rgba(20,184,166,0.3),0_4px_16px_rgba(0,0,0,0.4)]
              hover:shadow-[0_0_32px_rgba(20,184,166,0.5),0_8px_24px_rgba(0,0,0,0.5)]
              hover:-translate-y-0.5 active:translate-y-0
              transition-all duration-150
              disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Resolving…
              </>
            ) : (
              <>
                <CheckCircle2 size={16} />
                Auto Resolve (Feature Branch Wins)
              </>
            )}
          </button>

          {pr.mergeable === false && (
            <div className="mt-4 flex items-start gap-2.5 px-4 py-3 bg-amber-500/[0.07] border border-amber-500/20 rounded-lg">
              <AlertTriangle
                size={14}
                className="text-amber-400 shrink-0 mt-0.5"
              />
              <p className="text-xs text-amber-300/80 leading-relaxed">
                Active conflicts detected. Auto-resolve will overwrite base
                branch changes in conflicting regions.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ConflictViewer;
