// إعدادات ملخصاتي — مشتركة بين موقع الطالب وموقع المعلم
export const firebaseConfig = {
  apiKey: "AIzaSyDArFBpf11p3PCxQisKeiH1EJaaAkbQFvg",
  authDomain: "mulakhasati-65674.firebaseapp.com",
  projectId: "mulakhasati-65674",
  storageBucket: "mulakhasati-65674.firebasestorage.app",
  messagingSenderId: "294369420821",
  appId: "1:294369420821:web:9b8d6d908eea2439f7501c"
};

// مفتاح Gemini المجاني من https://aistudio.google.com/apikey
// قيّد المفتاح في Google Cloud على نطاق موقعك (HTTP referrers) حتى لا يُستخدم من مكان آخر.
export const GEMINI_KEY = "";
export const GEMINI_MODEL = "gemini-3.5-flash-lite";

export const SCHOOL = "متوسطة إبراهيم العبدالوهاب";
export const GRADES = ["أول متوسط", "ثاني متوسط", "ثالث متوسط"];
export const SUBJECTS = ["القرآن الكريم والتجويد","الدراسات الإسلامية","لغتي الخالدة","الرياضيات","العلوم","اللغة الإنجليزية","الدراسات الاجتماعية","المهارات الرقمية","التفكير الناقد","التربية الفنية","المهارات الحياتية والأسرية","التربية البدنية والدفاع عن النفس"];
export const TEACHER_SITE = "https://abulrhmanodeh-alt.github.io/mulakhasati-teacher/";
export const STUDENT_SITE = "https://abulrhmanodeh-alt.github.io/mulakhasati/";
