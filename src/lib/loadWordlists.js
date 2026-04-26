// src/lib/loadWordlists.js
export async function loadWordlists() {
  const res = await fetch("/turkish_wordlists.txt", { cache: "no-store" });
  if (!res.ok) throw new Error("turkish_wordlists.txt okunamadı");
  const text = await res.text();

  // Böl: "### TR_STOPWORDS ###", "### POSITIVE ###", "### NEGATIVE ###", "### TOXIC ###"
  const blocks = text.split(/\n\s*###\s*/).map(s => s.trim()).filter(Boolean);
  const map = {};

  for (const block of blocks) {
    // İlk satır başlık gibi: TR_STOPWORDS ### ... (biz split’te baştaki ###’yi attık)
    const lines = block.split(/\r?\n/);
    const header = (lines[0] || "").replace(/###/g, "").trim().toUpperCase();
    const words = lines.slice(1)
      .map(l => l.trim())
      .filter(l => l && !l.startsWith("#")); // boş/yorumları at

    map[header] = new Set(words);
  }

  return {
    STOPWORDS: map["TR_STOPWORDS"] || new Set(),
    POSITIVE:   map["POSITIVE"]     || new Set(),
    NEGATIVE:   map["NEGATIVE"]     || new Set(),
    TOXIC:      map["TOXIC"]        || new Set(),
  };
}
