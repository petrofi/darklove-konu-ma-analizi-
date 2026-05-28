"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, BarChart2 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { loadWordlists } from "@/lib/loadWordlists";

// —— Renk ayarları
const PIE_COLORS = {
  Pozitif: "#16a34a", // yeşil
  Negatif: "#dc2626", // kırmızı
  Toksik:  "#9333ea", // mor
};

// Konuşmacılar için canlı palet + deterministik renk
const BAR_PALETTE = [
  "#3b82f6", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6",
  "#ec4899", "#14b8a6", "#06b6d4", "#f97316", "#22c55e",
];
function colorFromSpeaker(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return BAR_PALETTE[h % BAR_PALETTE.length];
}

// ——— Yardımcılar
function tokenizeTR(text, STOPWORDS) {
  return text
    .toLocaleLowerCase("tr-TR")
    .replaceAll(/[.,!?;:\"'()\[\]{}<>…—\-_/\\`~^%$#@*&+=|0-9]/g, " ")
    .split(/\s+/)
    .filter(w => w && !STOPWORDS.has(w));
}

function detectSpeakerAndMessage(line) {
  const colon = line.indexOf(":");
  const dash = line.indexOf(" - ");
  if (colon > 0) return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
  if (dash > 0)   return [line.slice(0, dash).trim(),   line.slice(dash + 3).trim()];
  return ["Anonim", line.trim()];
}

function analyze(text, wordlists) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const turns = [];
  const perSpeaker = new Map();
  let positive = 0, negative = 0, toxic = 0, questions = 0;

  for (const raw of lines) {
    const [speaker, msg] = detectSpeakerAndMessage(raw);
    const tokens = tokenizeTR(msg, wordlists.STOPWORDS);
    const length = tokens.length;
    let posHit = 0, negHit = 0, toxHit = 0;

    for (const t of tokens) {
      if (wordlists.POSITIVE.has(t)) posHit++;
      if (wordlists.NEGATIVE.has(t)) negHit++;
      if (wordlists.TOXIC.has(t))    toxHit++;
    }
    if (/\?$/.test(raw) || /(mi|mı|mu|mü)\?$/.test(raw)) questions++;
    positive += posHit; negative += negHit; toxic += toxHit;

    if (!perSpeaker.has(speaker)) perSpeaker.set(speaker, { speaker, count: 0, words: 0 });
    const s = perSpeaker.get(speaker);
    s.count += 1; s.words += length;

    turns.push({ speaker, msg, tokens, posHit, negHit, toxHit, length });
  }

  const freq = new Map();
  for (const t of turns) for (const w of t.tokens) freq.set(w, (freq.get(w) || 0) + 1);
  const keywords = [...freq.entries()].sort((a,b)=>b[1]-a[1]).slice(0, 25);

  const speakers = [...perSpeaker.values()].map(s => ({
    name: s.speaker,
    messages: s.count,
    avgLen: s.count ? Math.round((s.words / s.count) * 10) / 10 : 0,
  }));

  const totalSentiment = positive - negative;
  const sentimentLabel = totalSentiment > 1 ? "Pozitif" : totalSentiment < -1 ? "Negatif" : "Nötr";

  return {
    turns,
    speakers,
    totals: {
      speakerCount: perSpeaker.size,
      turnCount: turns.length,
      questionCount: questions,
      toxicCount: toxic,
      positiveHits: positive,
      negativeHits: negative,
      sentimentLabel,
      sentimentScore: totalSentiment,
    },
    keywords,
  };
}

export default function ConversationAnalyzer() {
  const [raw, setRaw] = useState("");
  const [report, setReport] = useState(null);
  const [filename, setFilename] = useState("");
  const [wordlists, setWordlists] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    loadWordlists()
      .then(setWordlists)
      .catch(e => setErr(e?.message || "Kelime listeleri yüklenemedi"));
  }, []);

  const onFile = async (file) => {
    const maxBytes = 1024 * 1024;
    if (file.size > maxBytes) {
      setErr("Dosya 1 MB'den küçük olmalıdır.");
      return;
    }
    const text = await file.text();
    setRaw(text);
    setFilename(file.name);
    setErr("");
  };

  // ——— Grafikleri renklendirmek için veri hazırlığı
  const dataForBars = useMemo(() => (
    report
      ? report.speakers.map(s => ({
          name: s.name,
          Mesaj: s.messages,
          fill: colorFromSpeaker(s.name),
        }))
      : []
  ), [report]);

  const dataForPie = useMemo(() => (
    report ? [
      { name: "Pozitif", value: report.totals.positiveHits || 0, fill: PIE_COLORS.Pozitif },
      { name: "Negatif", value: report.totals.negativeHits || 0, fill: PIE_COLORS.Negatif },
      { name: "Toksik",  value: report.totals.toxicCount    || 0, fill: PIE_COLORS.Toksik  },
    ] : []
  ), [report]);

  const onAnalyze = () => {
    if (!wordlists) {
      setErr("Kelime listeleri henüz yüklenmedi. Lütfen birkaç saniye sonra tekrar deneyin.");
      return;
    }
    setErr("");
    setReport(analyze(raw, wordlists));
  };

  return (
    <div className="min-h-screen w-full bg-mesh text-white p-6 md:p-10 relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-purple-500/20 rounded-full mix-blend-screen filter blur-3xl opacity-40 animate-pulse-slow"></div>
      <div className="absolute bottom-0 right-0 w-[30rem] h-[30rem] bg-blue-500/10 rounded-full mix-blend-screen filter blur-3xl opacity-30 animate-float"></div>

      <div className="mx-auto max-w-6xl space-y-6 relative z-10">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-3">
            <Sparkles className="h-7 w-7"/> Konuşma Analizi
          </h1>
        </header>

        <div className="glass-card rounded-2xl">
          <div className="p-4 md:p-6">
            <div className="grid gap-4 md:grid-cols-12 items-end">
              <div className="md:col-span-8 space-y-2">
                <label className="text-sm font-medium">Metni yapıştırın veya .txt yükleyin</label>
                <Textarea
                  value={raw}
                  onChange={(e)=>setRaw(e.target.value)}
                  placeholder={"Örnek:\nAyşe: Nasılsın?\nMehmet: İyiyim, teşekkür ederim!\n..."}
                  className="min-h-[160px] bg-white/5 border-white/10 text-white placeholder:text-gray-400 focus-visible:ring-purple-500 rounded-xl"
                />
                {!wordlists && (
                  <div className="text-xs text-amber-600">
                    Kelime listeleri yükleniyor…
                  </div>
                )}
                {err && (
                  <div className="text-xs text-red-600">
                    {err}
                  </div>
                )}
              </div>
              <div className="md:col-span-4 flex gap-2 md:flex-col">
                <label htmlFor="txt" className="flex-1">
                  <Input id="txt" type="file" accept=".txt"
                    onChange={(e)=> e.target.files?.[0] && onFile(e.target.files[0])}
                    className="bg-white/5 border-white/10 text-white file:text-white file:bg-white/10 rounded-xl cursor-pointer"
                  />
                </label>
                <Button className="flex-1 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-all" onClick={onAnalyze} disabled={!wordlists}>
                  <span className="mr-2 inline-block">⬆</span> Analiz Et
                </Button>
              </div>
              {filename && (
                <div className="md:col-span-12 text-xs text-gray-400">{filename}</div>
              )}
            </div>
          </div>
        </div>

        {report && (
          <div className="grid gap-6 md:grid-cols-12">
            <div className="md:col-span-4 glass-card rounded-2xl">
              <div className="p-5 space-y-3">
                <h2 className="font-semibold flex items-center gap-2 text-white">Genel Bakış</h2>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-xs text-gray-400">Kişi sayısı</div>
                    <div className="text-lg font-semibold text-white">{report.totals.speakerCount}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-xs text-gray-400">Toplam tur</div>
                    <div className="text-lg font-semibold text-white">{report.totals.turnCount}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-xs text-gray-400">Soru sayısı</div>
                    <div className="text-lg font-semibold text-white">{report.totals.questionCount}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-xs text-gray-400">Toksik hit</div>
                    <div className="text-lg font-semibold text-white">{report.totals.toxicCount}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 col-span-2">
                    <div className="text-xs text-gray-400">Duygu</div>
                    <div className="text-lg font-semibold text-white">
                      {report.totals.sentimentLabel}
                      <span className="text-gray-400 text-sm ml-1">(skor {report.totals.sentimentScore})</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-5 glass-card rounded-2xl">
              <div className="p-5 space-y-3">
                <h2 className="font-semibold flex items-center gap-2 text-white"><BarChart2 className="h-5 w-5 text-blue-400"/> Kişi Başına Mesaj</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dataForBars}>
                      <XAxis dataKey="name" angle={-15} textAnchor="end" height={60} interval={0} stroke="#9ca3af" tick={{fill: '#e5e7eb'}} />
                      <YAxis allowDecimals={false} stroke="#9ca3af" tick={{fill: '#e5e7eb'}} />
                      <Tooltip formatter={(value) => [`${value} mesaj`, "Adet"]} contentStyle={{backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff'}} itemStyle={{color: '#fff'}} />
                      <Bar dataKey="Mesaj" radius={[8,8,0,0]}>
                        {dataForBars.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-sm text-gray-300">
                  {dataForBars.slice(0,10).map((d) => (
                    <span key={d.name} className="inline-flex items-center gap-2 bg-white/5 px-2 py-1 rounded-md border border-white/5">
                      <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: d.fill }} />
                      {d.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="md:col-span-3 glass-card rounded-2xl">
              <div className="p-5 space-y-3">
                <h2 className="font-semibold text-white">Duygu Dağılımı</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={dataForPie} dataKey="value" nameKey="name" outerRadius={90} label={{fill: '#e5e7eb', fontSize: 12}}>
                        {dataForPie.map((entry, index) => (
                          <Cell key={`slice-${index}`} fill={entry.fill} stroke="rgba(0,0,0,0)" />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val, name) => [`${val}`, name]} contentStyle={{backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff'}} />
                      <Legend wrapperStyle={{color: '#e5e7eb'}} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 flex flex-wrap justify-center gap-3 text-sm text-gray-300">
                  <span className="inline-flex items-center gap-2">
                    <span className="inline-block h-3 w-3 rounded" style={{ background: PIE_COLORS.Pozitif }} />
                    Pozitif
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="inline-block h-3 w-3 rounded" style={{ background: PIE_COLORS.Negatif }} />
                    Negatif
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="inline-block h-3 w-3 rounded" style={{ background: PIE_COLORS.Toksik }} />
                    Toksik
                  </span>
                </div>
              </div>
            </div>

            <div className="md:col-span-12 glass-card rounded-2xl">
              <div className="p-5 space-y-3">
                <h2 className="font-semibold text-white">En Sık 25 Kelime</h2>
                <div className="flex flex-wrap gap-2">
                  {report.keywords.map(([w, c]) => (
                    <span key={w} className="px-3 py-1 rounded-full bg-white/10 text-sm text-gray-200 border border-white/5 hover:bg-white/20 transition-colors">
                      {w} <span className="text-purple-300 ml-1">×{c}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="md:col-span-12 glass-card rounded-2xl">
              <div className="p-5 space-y-3">
                <h2 className="font-semibold text-white">Ham Veri (ilk 100 satır)</h2>
                <div className="text-sm text-gray-300 whitespace-pre-wrap bg-black/40 p-4 rounded-xl max-h-72 overflow-auto font-mono border border-white/5">
                  {report.turns.slice(0,100).map((t, i) => `${i+1}. ${t.speaker}: ${t.msg}`).join("\n")}
                </div>
              </div>
            </div>
          </div>
        )}

        <footer className="text-xs text-gray-500 pt-2">
          Not: Duygu ve toksisite tespitleri kelime-listesi tabanlıdır; bağlamı her zaman doğru yakalamayabilir.
        </footer>
      </div>
    </div>
  );
}
