// اتصال «الملخص» بـ Gemini (المفتاح المجاني من Google AI Studio)
import { GEMINI_KEY, GEMINI_MODEL } from "./config.js";

export async function askGemini(prompt, { search = false, json = false } = {}) {
  if (!GEMINI_KEY) throw new Error("«الملخص» غير مفعّل بعد: أضف مفتاح Gemini في config.js");
  const body = { contents: [{ role: "user", parts: [{ text: prompt }] }] };
  if (search) body.tools = [{ google_search: {} }];
  if (json) body.generationConfig = { responseMimeType: "application/json" };
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_KEY}`,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (r.status === 429) throw new Error("طلبات كثيرة على «الملخص»، حاول بعد دقيقة.");
  if (!r.ok) throw new Error("تعذّر إعداد الملخص. حاول مرة أخرى.");
  const d = await r.json();
  const c = d.candidates?.[0];
  const text = (c?.content?.parts || []).map(p => p.text || "").join("").trim();
  const sources = (c?.groundingMetadata?.groundingChunks || []).map(g => g.web).filter(Boolean);
  return { text, sources };
}
