// اتصال «الملخص» بـ Gemini — المفتاح محفوظ في Firebase (config/gemini) ويضيفه المعلم من موقعه
import { getApps, initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig, GEMINI_MODEL } from "./config.js";

let keyP = null;
function getKey() {
  if (!keyP) keyP = getDoc(doc(getFirestore(getApps()[0] || initializeApp(firebaseConfig)), "config", "gemini"))
    .then(s => (s.exists() && s.data().key) || "").catch(() => "");
  return keyP;
}

async function call(key, body) {
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body) });
}

export async function askGemini(prompt, { search = false, json = false } = {}) {
  const key = await getKey();
  if (!key) { keyP = null; throw new Error("«الملخص» غير مفعّل بعد: أضف مفتاح Gemini من إعدادات موقع المعلم."); }
  const body = { contents: [{ role: "user", parts: [{ text: prompt }] }] };
  if (json) body.generationConfig = { responseMimeType: "application/json" };
  let r;
  if (search) {
    // البحث في Google قد لا يكون ضمن الحصة المجانية؛ عندها نكمل بدون بحث
    r = await call(key, { ...body, tools: [{ google_search: {} }] });
    if (r.status === 429 || r.status === 400 || r.status === 403) r = await call(key, body);
  } else r = await call(key, body);
  if (r.status === 429) throw new Error("طلبات كثيرة على «الملخص»، حاول بعد دقيقة.");
  if (!r.ok) throw new Error("تعذّر إعداد الملخص. حاول مرة أخرى.");
  const d = await r.json();
  const c = d.candidates?.[0];
  const text = (c?.content?.parts || []).map(p => p.text || "").join("").trim();
  const sources = (c?.groundingMetadata?.groundingChunks || []).map(g => g.web).filter(Boolean);
  return { text, sources };
}
