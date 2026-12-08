// اتصال «الملخص» بـ Gemini (المفتاح المجاني من Google AI Studio)
import { GEMINI_KEY, GEMINI_MODEL } from "./config.js";

async function call(body) {
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": GEMINI_KEY }, body: JSON.stringify(body) });
}

export async function askGemini(prompt, { search = false, json = false } = {}) {
  if (!GEMINI_KEY) throw new Error("«الملخص» غير مفعّل بعد: أضف مفتاح Gemini في config.js");
  const body = { contents: [{ role: "user", parts: [{ text: prompt }] }] };
  if (json) body.generationConfig = { responseMimeType: "application/json" };
  let r;
  if (search) {
    // البحث في Google قد لا يكون ضمن الحصة المجانية؛ عندها نكمل بدون بحث
    r = await call({ ...body, tools: [{ google_search: {} }] });
    if (r.status === 429 || r.status === 400 || r.status === 403) r = await call(body);
  } else r = await call(body);
  if (r.status === 429) throw new Error("طلبات كثيرة على «الملخص»، حاول بعد دقيقة.");
  if (!r.ok) throw new Error("تعذّر إعداد الملخص. حاول مرة أخرى.");
  const d = await r.json();
  const c = d.candidates?.[0];
  const text = (c?.content?.parts || []).map(p => p.text || "").join("").trim();
  const sources = (c?.groundingMetadata?.groundingChunks || []).map(g => g.web).filter(Boolean);
  return { text, sources };
}
