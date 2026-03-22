"use client";
import { useState } from "react";
function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-white mt-7 mb-3">{trimmed.replace("## ","")}</h2>;
    if (trimmed.startsWith("### ")) return <h3 key={i} className="text-base font-bold text-amber-300 mt-4 mb-2">{trimmed.replace("### ","")}</h3>;
    if (trimmed.startsWith("- ")) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1 list-disc">{trimmed.replace("- ","")}</li>;
    if (/^\d+\.\s/.test(trimmed)) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1">{trimmed.replace(/^\d+\.\s/,"")}</li>;
    if (trimmed === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-slate-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
  });
}
const PROVIDERS = ["Cloudflare", "AWS CloudFront", "Fastly", "Generic"];
export default function Home() {
  const [content, setContent] = useState("");
  const [regions, setRegions] = useState("");
  const [provider, setProvider] = useState(PROVIDERS[0]);
  const [security, setSecurity] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const generate = async () => {
    if (!content.trim()) { setError("Content types are required."); return; }
    setLoading(true); setError(""); setResult(""); setDone(false);
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content, regions, provider, security }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Generation failed."); return; }
      setResult(data.result); setDone(true);
    } catch { setError("Failed to connect."); } finally { setLoading(false); }
  };
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur"><div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3"><span className="text-3xl">🌐</span><div><h1 className="text-xl font-bold text-white">CDN Configuration Generator</h1><p className="text-xs text-slate-400">Cloudflare · CloudFront · Fastly · DeepSeek</p></div></div></header>
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="text-center"><h2 className="text-3xl font-extrabold text-white">Generate CDN Configs 🌐</h2><p className="text-slate-400 text-sm max-w-md mx-auto mt-1">Describe content and requirements → get CDN configurations with optimal cache rules.</p></div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-5">
          <div><label className="text-white font-semibold text-sm block mb-2">📦 Content Types *</label><textarea value={content} onChange={(e) => setContent(e.target.value)} rows={4} placeholder={"Static images: .jpg, .png, .webp, .svg (immutable, cache forever)\nCSS/JS bundles: hashed filenames (immutable, cache long)\nHTML pages: no cache or short TTL\nAPI responses: no cache, bypass CDN\nVideo files: streaming with range request support"} className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-white font-semibold text-sm block mb-2">🌍 Geographic Regions</label><input value={regions} onChange={(e) => setRegions(e.target.value)} placeholder="e.g. North America, Europe, Asia Pacific" className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400" /></div>
            <div><label className="text-white font-semibold text-sm block mb-2">🛡️ CDN Provider</label><select value={provider} onChange={(e) => setProvider(e.target.value)} className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400">{PROVIDERS.map(p => <option key={p} value={p} className="bg-slate-900">{p}</option>)}</select></div>
          </div>
          <div><label className="text-white font-semibold text-sm block mb-2">🛡️ Security Requirements</label><input value={security} onChange={(e) => setSecurity(e.target.value)} placeholder="e.g. HTTPS only, hotlink protection, DDoS protection, geo-blocking" className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400" /></div>
          {error && <div className="bg-red-900/30 border border-red-500/30 rounded-xl px-4 py-3 text-red-300 text-sm">{error}</div>}
          <button onClick={generate} disabled={loading} className="w-full bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 disabled:from-slate-600 disabled:to-slate-600 text-white font-bold py-3 rounded-xl transition-all">{loading ? "Generating..." : "Generate CDN Config 🌐"}</button>
        </div>
        {done && result && <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4"><div className="flex items-center justify-between"><h3 className="text-white font-bold text-lg">📄 CDN Configuration</h3><button onClick={() => navigator.clipboard.writeText(result)} className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-4 py-2 rounded-lg text-sm transition-all">Copy 📋</button></div><div className="space-y-1">{renderMarkdown(result)}</div></div>}
      </div>
    </main>
  );
}
