"use client";
import { useState } from "react";
import { Lock, CheckCircle, Sparkles } from "lucide-react";

export default function Home() {
  const [resume, setResume] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [unlocked, setUnlocked] = useState(false);

  const handleOptimize = async () => {
    setLoading(true);
    setResult(null);
    setUnlocked(false);
    try {
      const res = await fetch("/api/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, jobDescription }),
      });
      const data = await res.json();
      if (data.error) alert(data.error);
      else setResult(data);
    } catch {
      alert("Something went wrong.");
    }
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
            Beat the ATS in <span className="text-emerald-400">10 Seconds</span>
          </h1>
          <p className="text-slate-400">
            Paste your resume and target job description. See your match score free.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <textarea
            className="w-full h-64 p-4 rounded-xl bg-slate-900 border border-slate-800 focus:border-emerald-500 outline-none text-sm"
            placeholder="Paste your current resume text here..."
            value={resume}
            onChange={(e) => setResume(e.target.value)}
          />
          <textarea
            className="w-full h-64 p-4 rounded-xl bg-slate-900 border border-slate-800 focus:border-emerald-500 outline-none text-sm"
            placeholder="Paste the job description here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
        </div>

        <button
          onClick={handleOptimize}
          disabled={loading || !resume || !jobDescription}
          className="w-full py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Sparkles className="w-5 h-5" />
          {loading ? "Analyzing & Tailoring..." : "Check ATS Score & Tailor Resume"}
        </button>

        {result && (
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <p className="text-sm text-slate-400">Original Match Score</p>
                <p className="text-2xl font-bold text-rose-400">{result.originalScore}%</p>
              </div>
              <div>
                <p className="text-sm text-slate-400">New Tailored Score</p>
                <p className="text-2xl font-bold text-emerald-400">{result.newScore}%</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.missingKeywords?.map((kw: string, i: number) => (
                  <span key={i} className="px-3 py-1 text-xs rounded-full bg-slate-800 text-emerald-300">
                    + {kw}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-emerald-400 mb-2 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" /> Free Upgraded Summary Preview
              </h3>
              <p className="text-slate-300 text-sm bg-slate-950 p-4 rounded-xl">
                {result.freePreviewSummary}
              </p>
            </div>

            <div className="relative">
              <h3 className="font-semibold text-white mb-2">Full Tailored Resume & Cover Letter</h3>
              <div className={`p-4 rounded-xl bg-slate-950 text-sm whitespace-pre-wrap ${!unlocked ? "blur-sm select-none h-48 overflow-hidden" : ""}`}>
                {result.lockedFullResume}
                {"\n\n--- COVER LETTER ---\n\n"}
                {result.lockedCoverLetter}
              </div>

              {!unlocked && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/70 rounded-xl p-4 text-center">
                  <Lock className="w-8 h-8 text-emerald-400 mb-2" />
                  <p className="font-bold text-lg">Unlock Full ATS Resume + Cover Letter</p>
                  <p className="text-xs text-slate-400 mb-4">Instant copy & download • One-time payment</p>
                  <button
                    onClick={() => setUnlocked(true)}
                    className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold"
                  >
                    Unlock Now for ₹99 / $2.99 (Test Unlock)
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
