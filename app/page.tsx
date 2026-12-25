"use client";
import { useState, useEffect } from "react";
import { Lock, Sparkles, Printer, ShieldAlert, CheckCircle2, X } from "lucide-react";
const GLOBAL_PAYMENT_URL = "https://kishru07.gumroad.com/l/xpxkrs";
const PAYMENT_URL = "https://rzp.io/rzp/ai-resume-tailor";

const POLICIES: Record<string, { title: string; body: string }> = {
  terms: {
    title: "Terms & Conditions",
    body: "Each ₹249 (India) or $7 USD (Global) one-time payment grants access to download one tailored resume and cover letter PDF. You are responsible for reviewing your final document before submitting it to employers.",
  },
  privacy: {
    title: "Privacy Policy",
    body: "Submitted resume text and job descriptions are processed solely to generate your ATS score and tailored PDF. We do not sell or permanently store your personal resume data. Payments are handled securely by Razorpay (India) and Gumroad (Global).",
  },
  refund: {
    title: "Refund Policy",
    body: "Because digital AI documents are delivered immediately upon payment, purchases are non-refundable once unlocked. If a technical failure prevents delivery, contact us within 7 days for a full refund.",
  },
  contact: {
    title: "Contact Us",
    body: "Need help with your order, technical support, or a refund request? Email us at knpawar.61@gmail.com (Location: Nashik, Maharashtra, India) and we will respond within 24 hours.",
  },
};

export default function Home() {
  const [resume, setResume] = useState("");
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [shield, setShield] = useState(false);
  const [policyKey, setPolicyKey] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const saved = localStorage.getItem("saved_tailored_resume");
    if (params.get("paid") === "true" && saved) {
      setResult(JSON.parse(saved));
      setUnlocked(true);
      localStorage.removeItem("saved_tailored_resume");
      window.history.replaceState({}, "", "/");
    }
  }, []);

  useEffect(() => {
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
  }, []);

  const handleOptimize = async () => {
    setLoading(true);
    setResult(null);
    setUnlocked(false);
    localStorage.removeItem("saved_tailored_resume");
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
      alert("Server is temporarily busy. Please try again in a few seconds.");
    }
    setLoading(false);
  };

  const fullText = result ? result.lockedFullResume + "\n\n--- COVER LETTER ---\n\n" + result.lockedCoverLetter : "";

  const handlePdf = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write("<pre style='font-family:Arial;white-space:pre-wrap;padding:30px'>" + fullText.replace(/</g, "&lt;") + "</pre>");
    w.document.close();
    w.print();
  };

  const activePolicy = policyKey ? POLICIES[policyKey] : null;

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6 md:p-12 select-none flex flex-col justify-between">
      {shield && (
        <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center text-center p-6">
          <ShieldAlert className="w-12 h-12 text-rose-500 mb-3" />
          <p className="text-xl font-bold">Screen Capture & Copy Blocked</p>
          <p className="text-sm text-slate-400">Click back inside this window to continue.</p>
        </div>
      )}

      <div className="max-w-4xl w-full mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-5xl font-bold">Beat the ATS in <span className="text-emerald-400">10 Seconds</span></h1>
          <p className="text-slate-400">Free ATS score analysis — ₹249 (India) / $7 USD (Global) one-time payment to unlock & download your tailored Resume + Cover Letter PDF.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <textarea className="w-full h-64 p-4 rounded-xl bg-slate-900 border border-slate-800 text-sm select-text" placeholder="Paste your current resume text here..." value={resume} onChange={(e) => setResume(e.target.value)} />
          <textarea className="w-full h-64 p-4 rounded-xl bg-slate-900 border border-slate-800 text-sm select-text" placeholder="Paste the job description here..." value={jd} onChange={(e) => setJd(e.target.value)} />
        </div>

        <button onClick={handleOptimize} disabled={loading || !resume || !jd} className="w-full py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
          <Sparkles className="w-5 h-5" /> {loading ? "Analyzing ATS Match..." : "Analyze & Generate ATS Resume"}
        </button>

        {result && (
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div><p className="text-sm text-slate-400">Current ATS Score</p><p className="text-3xl font-bold text-rose-400">{result.originalScore}%</p></div>
              <div><p className="text-sm text-slate-400">Optimized ATS Score</p><p className="text-3xl font-bold text-emerald-400">{result.newScore}%</p></div>
              <div><p className="text-sm text-slate-400">Missing Keywords Added</p><p className="text-2xl font-bold text-white">{result.missingKeywords?.length || 5} Keywords</p></div>
            </div>

            {unlocked ? (
              <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
  <span>How was your tailored resume & ATS score?</span>
  <div className="flex gap-2">
    <a href="mailto:knpawar.61@https://gmail.com" className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 font-medium">
      👍 Helpful
    </a>
    <a href="mailto:knpawar.61@https://gmail.com" className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-400 font-medium">
      👎 Needs Work
    </a>
  </div>
</div>

            ) : (
              <div className="flex flex-col items-center justify-center bg-slate-950 border border-slate-800 rounded-xl p-8 text-center">
                <Lock className="w-9 h-9 text-emerald-400 mb-3" />
                <p className="font-bold text-xl">Your {result.newScore}% ATS Resume & Cover Letter Are Locked</p>
                <p className="text-xs text-slate-400 mt-1 mb-4">One-time payment unlocks instant PDF download for this resume.</p>
<div className="flex flex-col sm:flex-row gap-3">
  <button onClick={() => { window.location.href = PAYMENT_URL; }} className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold cursor-pointer">
    Pay ₹249 (India — UPI / Cards)
  </button>
  <button onClick={() => { window.location.href = GLOBAL_PAYMENT_URL; }} className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold cursor-pointer">
    Pay $7 USD (Global Cards / PayPal)
  </button>
</div>

              </div>
            )}
          </div>
        )}

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold">• Pay-Per-Download Pricing — ₹249 (India) / $7 USD (Global)
</h2>
            <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> No subscriptions • Instant Tailored Resume & Cover Letter PDF
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-slate-400">
            {Object.keys(POLICIES).map((k) => (
              <button key={k} onClick={() => setPolicyKey(k)} className="hover:text-white cursor-pointer">{POLICIES[k].title}</button>
            ))}
          </div>
        </div>
      </div>

      {activePolicy && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 select-text">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-3 relative">
            <button onClick={() => setPolicyKey(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
            <h3 className="text-lg font-bold text-emerald-400">{activePolicy.title}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{activePolicy.body}</p>
          </div>
        </div>
      )}
    </main>
  );
}
