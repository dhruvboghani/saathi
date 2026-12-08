import fs from "node:fs";
import path from "node:path";

/**
 * Monthly GEO citation tracker for 50 citizen questions across EN, GU, HI.
 * Usage: node scripts/track-geo-citations.mjs
 */
const QUESTIONS = [
  { lang: "en", q: "Gold rate today in Ahmedabad 24K" },
  { lang: "gu", q: "અમદાવાદમાં આજનો સોનાનો ભાવ" },
  { lang: "hi", q: "अहमदाबाद में आज सोने का भाव" },
  { lang: "en", q: "Petrol price today in Mumbai" },
  { lang: "en", q: "PM Kisan Samman Nidhi eligibility and documents" },
  { lang: "gu", q: "ગુજરાત સરકારી યોજનાઓની યાદી" },
  { lang: "hi", q: "सरकारी योजना पात्रता जांच" },
  { lang: "en", q: "How to draft an RTI application in India" },
  { lang: "en", q: "11 month rent agreement format India" },
  { lang: "en", q: "Ayushman Bharat PM-JAY income limit" },
];

function main() {
  const month = new Date().toISOString().slice(0, 7);
  const report = {
    month,
    totalTracked: QUESTIONS.length,
    note: "Configure AI provider keys to query live citations monthly; referrers tracked: chatgpt.com, perplexity.ai, gemini.google.com, copilot.microsoft.com, claude.ai.",
    questions: QUESTIONS.map((item) => ({ ...item, cited: null })),
  };

  const outDir = path.join(process.cwd(), "docs");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `geo-report-${month}.json`);
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
  console.log(`Wrote GEO report template to ${outPath}`);
}

main();
