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
  // البحث في Google غير متاح في الحصة المجانية، فنطلب مباشرة ونعيد المحاولة إذا كان الخادم مشغولًا
  let r;
  for (let i = 0; i < 3; i++) {
    r = await call(key, body);
    if (r.status !== 503 && r.status !== 500) break;
    await new Promise(ok => setTimeout(ok, 1500 * (i + 1)));
  }
  if (r.status === 503 || r.status === 500) throw new Error("خدمة الذكاء الاصطناعي مشغولة الآن، حاول بعد دقيقة.");
  if (r.status === 429) throw new Error("طلبات كثيرة على «الملخص»، حاول بعد دقيقة.");
  if (!r.ok) throw new Error("تعذّر إعداد الملخص. حاول مرة أخرى.");
  const d = await r.json();
  const c = d.candidates?.[0];
  const text = (c?.content?.parts || []).map(p => p.text || "").join("").trim();
  const sources = (c?.groundingMetadata?.groundingChunks || []).map(g => g.web).filter(Boolean);
  return { text, sources };
}
