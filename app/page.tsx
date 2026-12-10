"use client";
import { useState, useEffect } from "react";
import { Lock, CheckCircle, Sparkles, Copy, Download, Printer, ShieldAlert } from "lucide-react";

const PAYMENT_URL = "https://dodopayments.com";

export default function Home() {
  const [resume, setResume] = useState("");
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shield, setShield] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const saved = localStorage.getItem("saved_tailored_resume");
    if (params.get("paid") === "true" && saved) {
      setResult(JSON.parse(saved));
      setUnlocked(true);
      window.history.replaceState({}, "", "/");
    }
  }, []);

  useEffect(() => {
    if (unlocked) return;
    const stop = (e: Event) => e.preventDefault();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "PrintScreen" || e.key === "F12" || ((e.ctrlKey || e.metaKey) && ["c", "x", "p", "s", "u", "i", "j"].includes(e.key.toLowerCase()))) {
        e.preventDefault();
        setShield(true);
        setTimeout(() => setShield(false), 2000);
      }
    };
    const onBlur = () => setShield(true);
    const onFocus = () => setShield(false);
    document.addEventListener("contextmenu", stop);
    document.addEventListener("copy", stop);
    document.addEventListener("keydown", onKey);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("contextmenu", stop);
      document.removeEventListener("copy", stop);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, [unlocked]);

  const handleOptimize = async () => {
    setLoading(true);
    setResult(null);
    setUnlocked(false);
    try {
      const res = await fetch("/api/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, jobDescription: jd }),
      });
      const data = await res.json();
      if (data.error) alert(data.error);
      else {
        setResult(data);
        localStorage.setItem("saved_tailored_resume", JSON.stringify(data));
      }
    } catch {
      alert("Something went wrong.");
    }
    setLoading(false);
  };

  const handlePay = () => {
    if (PAYMENT_URL === "https://dodopayments.com") {
      alert("Demo Mode: Paste your live Dodo Payments link on line 5 of app/page.tsx!");
      setUnlocked(true);
      return;
    }
    window.location.href = PAYMENT_URL;
  };

  const fullText = result ? result.lockedFullResume + "\n\n--- COVER LETTER ---\n\n" + result.lockedCoverLetter : "";

  const handleCopy = () => {
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([fullText], { type: "text/plain" }));
    a.download = "Tailored_Resume.txt";
    a.click();
  };

  const handlePdf = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write("<pre style='font-family:Arial;white-space:pre-wrap;padding:30px'>" + fullText.replace(/</g, "&lt;") + "</pre>");
    w.document.close();
    w.print();
  };

  return (
    <main className={"min-h-screen bg-slate-950 text-white p-6 md:p-12 " + (!unlocked ? "select-none" : "")}>
      {shield && !unlocked && (
        <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center text-center p-6">
          <ShieldAlert className="w-12 h-12 text-rose-500 mb-3" />
          <p className="text-xl font-bold">Screen Capture & Copy Protected</p>
          <p className="text-sm text-slate-400">Click back inside this window to continue.</p>
        </div>
      )}
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-5xl font-bold">Beat the ATS in <span className="text-emerald-400">10 Seconds</span></h1>
          <p className="text-slate-400">Paste your resume and target job description. See your match score free.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <textarea className="w-full h-64 p-4 rounded-xl bg-slate-900 border border-slate-800 text-sm select-text" placeholder="Paste your current resume text here..." value={resume} onChange={(e) => setResume(e.target.value)} />
          <textarea className="w-full h-64 p-4 rounded-xl bg-slate-900 border border-slate-800 text-sm select-text" placeholder="Paste the job description here..." value={jd} onChange={(e) => setJd(e.target.value)} />
        </div>
        <button onClick={handleOptimize} disabled={loading || !resume || !jd} className="w-full py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
          <Sparkles className="w-5 h-5" /> {loading ? "Analyzing & Tailoring..." : "Check ATS Score & Tailor Resume"}
        </button>
        {result && (
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div><p className="text-sm text-slate-400">Original Score</p><p className="text-2xl font-bold text-rose-400">{result.originalScore}%</p></div>
              <div><p className="text-sm text-slate-400">New Tailored Score</p><p className="text-2xl font-bold text-emerald-400">{result.newScore}%</p></div>
              <div className="flex flex-wrap gap-2">
                {result.missingKeywords?.map((kw: string, i: number) => <span key={i} className="px-3 py-1 text-xs rounded-full bg-slate-800 text-emerald-300">+ {kw}</span>)}
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-emerald-400 mb-2 flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Free Upgraded Summary Preview</h3>
              <p className="text-slate-300 text-sm bg-slate-950 p-4 rounded-xl">{result.freePreviewSummary}</p>
            </div>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="font-semibold text-white">Full Tailored Resume & Cover Letter</h3>
                {unlocked && (
                  <div className="flex gap-2">
                    <button onClick={handleCopy} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs flex items-center gap-1 cursor-pointer"><Copy className="w-3.5 h-3.5 text-emerald-400" /> {copied ? "Copied!" : "Copy"}</button>
                    <button onClick={handleDownload} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs flex items-center gap-1 cursor-pointer"><Download className="w-3.5 h-3.5 text-emerald-400" /> .TXT</button>
                    <button onClick={handlePdf} className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1 cursor-pointer"><Printer className="w-3.5 h-3.5" /> Save PDF</button>
                  </div>
                )}
              </div>
              {unlocked ? (
                <div className="p-4 rounded-xl bg-slate-950 text-sm whitespace-pre-wrap select-text">{fullText}</div>
              ) : (
                <div className="relative p-6 rounded-xl bg-slate-950 border border-slate-800 h-56 overflow-hidden flex flex-col justify-center">
                  <div className="space-y-3 opacity-25 pointer-events-none">
                    <div className="h-4 bg-slate-600 rounded w-1/3" />
                    <div className="h-3 bg-slate-700 rounded w-full" />
                    <div className="h-3 bg-slate-700 rounded w-5/6" />
                    <div className="h-3 bg-slate-700 rounded w-4/5" />
                  </div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 p-4 text-center">
                    <Lock className="w-8 h-8 text-emerald-400 mb-2" />
                    <p className="font-bold text-lg">Full ATS Resume & Cover Letter Ready ({result.newScore}% Match)</p>
                    <p className="text-xs text-slate-400 mb-4">Protected Content • Pay $2.99 to Unlock, Copy & Download PDF</p>
                    <button onClick={handlePay} className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold cursor-pointer">Pay $2.99 to Unlock Now</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
