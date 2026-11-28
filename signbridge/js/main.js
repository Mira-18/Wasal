import { FilesetResolver, HandLandmarker } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';
import { uiStrings, signLanguageSets } from './phrases.js';

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17]
];

const CHAT_ENDPOINT = '/api/chat';
const CHAT_TIMEOUT_MS = 20000;
const STORAGE_KEY = 'wasal_conversations_v1';
const MAX_SHARED_TURNS = 12; // up to 6 user messages + 6 replies
const LOGO_SRC = 'logo.jpg';

function buildLexiconEntries(lang) {
  const isAr = lang === 'ar';
  const prefix = isAr ? 'ksa' : 'asl';

  const corePhrases = [
    { key: 'hello', arG: 'السلام عليكم', enG: 'HELLO', arT: 'السلام عليكم', enT: 'HELLO', arP: 'السلام عليكم ورحمة الله وبركاته', enP: 'Hello, nice to meet you', cat: 'greetings', conf: 95 },
    { key: 'welcome', arG: 'أهلاً بك', enG: 'WELCOME', arT: 'أهلاً', enT: 'WELCOME', arP: 'أهلاً وسهلاً بك', enP: 'Welcome, glad you are here', cat: 'greetings', conf: 93 },
    { key: 'morning', arG: 'صباح الخير', enG: 'GOOD MORNING', arT: 'صباح الخير', enT: 'MORNING', arP: 'صباح الخير والسرور', enP: 'Good morning to you', cat: 'greetings', conf: 93 },
    { key: 'evening', arG: 'مساء الخير', enG: 'GOOD EVENING', arT: 'مساء الخير', enT: 'EVENING', arP: 'مساء الخير والعافية', enP: 'Good evening to you', cat: 'greetings', conf: 93 },
    { key: 'bye', arG: 'إلى اللقاء', enG: 'GOODBYE', arT: 'إلى اللقاء', enT: 'BYE', arP: 'إلى اللقاء وأراك قريباً', enP: 'Goodbye, see you soon', cat: 'greetings', conf: 94 },
    { key: 'how_are_you', arG: 'كيف حالك؟', enG: 'HOW ARE YOU?', arT: 'كيف الحال', enT: 'HOW-YOU', arP: 'كيف حالك اليوم؟', enP: 'How are you doing today?', cat: 'questions', conf: 92 },
    { key: 'fine', arG: 'الحمد لله بخير', enG: 'FINE / GOOD', arT: 'بخير', enT: 'GOOD', arP: 'أنا بخير والحمد لله', enP: 'I am doing well, thank you', cat: 'responses', conf: 94 },
    { key: 'thanks', arG: 'شكراً جزيلاً', enG: 'THANK YOU', arT: 'شكراً', enT: 'THANK-YOU', arP: 'شكراً جزيلاً لك', enP: 'Thank you very much', cat: 'polite', conf: 93 },
    { key: 'sorry', arG: 'عذراً / آسف', enG: 'SORRY', arT: 'عذراً', enT: 'SORRY', arP: 'عذراً على الإزعاج', enP: 'I am sorry about that', cat: 'polite', conf: 91 },
    { key: 'please', arG: 'من فضلك', enG: 'PLEASE', arT: 'من فضلك', enT: 'PLEASE', arP: 'لو سمحت ومن فضلك', enP: 'Please go ahead', cat: 'polite', conf: 90 },
    { key: 'help', arG: 'أحتاج مساعدة', enG: 'HELP', arT: 'مساعدة', enT: 'HELP', arP: 'هل يمكنك مساعدتي من فضلك؟', enP: 'Could you please help me?', cat: 'needs', conf: 94 },
    { key: 'wait', arG: 'انتظر لحظة', enG: 'WAIT', arT: 'انتظر', enT: 'WAIT', arP: 'انتظر لحظة من فضلك', enP: 'Please wait a moment', cat: 'needs', conf: 92 },
    { key: 'stop', arG: 'توقف', enG: 'STOP', arT: 'توقف', enT: 'STOP', arP: 'توقف هنا لو سمحت', enP: 'Please stop right there', cat: 'needs', conf: 91 },
    { key: 'yes', arG: 'نعم', enG: 'YES', arT: 'نعم', enT: 'YES', arP: 'نعم، أوافق', enP: 'Yes, I agree', cat: 'responses', conf: 93 },
    { key: 'no', arG: 'لا', enG: 'NO', arT: 'لا', enT: 'NO', arP: 'لا، شكراً', enP: 'No, thank you', cat: 'responses', conf: 93 },
    { key: 'understand', arG: 'أفهم', enG: 'UNDERSTAND', arT: 'أفهم', enT: 'UNDERSTAND', arP: 'أنا أفهم ما تقصده', enP: 'I understand what you mean', cat: 'responses', conf: 92 },
    { key: 'dont_understand', arG: 'لا أفهم', enG: 'DON’T UNDERSTAND', arT: 'لا أفهم', enT: 'CONFUSED', arP: 'لم أفهم، هل يمكنك الإعادة؟', enP: 'I do not understand, please repeat', cat: 'responses', conf: 91 },
    { key: 'repeat', arG: 'أعد مرة أخرى', enG: 'REPEAT / AGAIN', arT: 'إعادة', enT: 'AGAIN', arP: 'من فضلك أعد الإشارة ببطء', enP: 'Please sign that again slowly', cat: 'responses', conf: 90 },
    { key: 'name', arG: 'ما اسمك؟', enG: 'WHAT IS YOUR NAME?', arT: 'الاسم', enT: 'NAME', arP: 'ما اسمك؟', enP: 'What is your name?', cat: 'questions', conf: 90 },
    { key: 'where', arG: 'أين؟', enG: 'WHERE?', arT: 'أين', enT: 'WHERE', arP: 'أين يقع هذا المكان؟', enP: 'Where is that located?', cat: 'questions', conf: 90 },
    { key: 'when', arG: 'متى؟', enG: 'WHEN?', arT: 'متى', enT: 'WHEN', arP: 'متى الموعد المحدد؟', enP: 'When is the scheduled time?', cat: 'questions', conf: 89 },
    { key: 'why', arG: 'لماذا؟', enG: 'WHY?', arT: 'لماذا', enT: 'WHY', arP: 'لماذا حدث ذلك؟', enP: 'Why did that happen?', cat: 'questions', conf: 89 },
    { key: 'how_much', arG: 'كم السعر / العدد؟', enG: 'HOW MUCH?', arT: 'الكمية', enT: 'HOW-MUCH', arP: 'كم السعر أو العدد المطلوب؟', enP: 'How much is it or how many?', cat: 'questions', conf: 89 },
    { key: 'water', arG: 'ماء', enG: 'WATER', arT: 'ماء', enT: 'WATER', arP: 'أريد كوباً من الماء', enP: 'I would like some water', cat: 'needs', conf: 91 },
    { key: 'food', arG: 'طعام', enG: 'FOOD', arT: 'طعام', enT: 'FOOD', arP: 'أنا جائع وأحتاج طعاماً', enP: 'I am hungry and need food', cat: 'needs', conf: 90 },
    { key: 'restroom', arG: 'دورة المياه', enG: 'BATHROOM / RESTROOM', arT: 'دورة المياه', enT: 'RESTROOM', arP: 'أين أقرب دورة مياه؟', enP: 'Where is the nearest restroom?', cat: 'needs', conf: 90 },
    { key: 'doctor', arG: 'طبيب / إسعاف', enG: 'DOCTOR / MEDICAL', arT: 'طبيب', enT: 'DOCTOR', arP: 'أحتاج إلى طبيب أو مساعدة طبية', enP: 'I need a doctor or medical help', cat: 'needs', conf: 92 },
    { key: 'home', arG: 'المنزل', enG: 'HOME', arT: 'المنزل', enT: 'HOME', arP: 'أريد العودة إلى المنزل', enP: 'I want to go home', cat: 'daily', conf: 91 },
    { key: 'school', arG: 'المدرسة / الجامعة', enG: 'SCHOOL', arT: 'المدرسة', enT: 'SCHOOL', arP: 'أذهب إلى المدرسة أو الجامعة', enP: 'Going to school or university', cat: 'daily', conf: 90 },
    { key: 'work', arG: 'العمل', enG: 'WORK', arT: 'العمل', enT: 'WORK', arP: 'لدي عمل الآن', enP: 'I am at work right now', cat: 'daily', conf: 90 },
    { key: 'friend', arG: 'صديق', enG: 'FRIEND', arT: 'صديق', enT: 'FRIEND', arP: 'أنت صديقي', enP: 'You are my friend', cat: 'social', conf: 91 },
    { key: 'family', arG: 'العائلة', enG: 'FAMILY', arT: 'العائلة', enT: 'FAMILY', arP: 'أتحدث عن عائلتي', enP: 'Talking about my family', cat: 'social', conf: 90 },
    { key: 'happy', arG: 'سعيد', enG: 'HAPPY', arT: 'سعيد', enT: 'HAPPY', arP: 'أنا سعيد جداً اليوم', enP: 'I feel very happy today', cat: 'emotions', conf: 91 },
    { key: 'tired', arG: 'متعب', enG: 'TIRED', arT: 'متعب', enT: 'TIRED', arP: 'أشعر بالتعب وأحتاج راحة', enP: 'I feel tired and need rest', cat: 'emotions', conf: 90 }
  ].map((item) => ({
    id: `${prefix}_${item.key}`,
    gesture: isAr ? item.arG : item.enG,
    token: isAr ? item.arT : item.enT,
    phrase: isAr ? item.arP : item.enP,
    category: item.cat,
    confidence: item.conf
  }));

  const numbers = Array.from({ length: 11 }, (_, n) => ({
    id: `${prefix}_num_${n}`,
    gesture: isAr ? `الرقم ${n}` : `NUMBER ${n}`,
    token: `${n}`,
    phrase: isAr ? `الرقم ${n}` : `Number ${n}`,
    category: 'numbers',
    confidence: 92
  }));

  const alphabet = isAr
    ? ['أ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'هـ', 'و', 'ي'].map((ch, idx) => ({
        id: `ksa_let_${idx}`,
        gesture: `حرف ${ch}`,
        token: ch,
        phrase: `حرف ${ch} (هجاء الإشارة السعودية)`,
        category: 'alphabet',
        confidence: 89
      }))
    : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => ({
        id: `asl_let_${ch}`,
        gesture: `LETTER ${ch}`,
        token: ch,
        phrase: `Letter ${ch} (ASL fingerspelling)`,
        category: 'alphabet',
        confidence: 89
      }));

  return [...corePhrases, ...numbers, ...alphabet];
}

const BILINGUAL_SIGN_LEXICON = {
  ar: buildLexiconEntries('ar'),
  en: buildLexiconEntries('en')
};

const SYSTEM_GESTURE_RULES = {
  ar: [
    { lexiconId: 'ksa_hello', match: (f) => f.openPalm && Math.abs(f.wristVx) > 0.008, confidenceOverride: 95 },
    { lexiconId: 'ksa_welcome', match: (f) => f.openPalm && Math.abs(f.wristVx) <= 0.008, confidenceOverride: 92 },
    { lexiconId: 'ksa_how_are_you', match: (f) => f.indexExtended && f.middleExtended && !f.ringExtended && !f.pinkyExtended, confidenceOverride: 91 },
    { lexiconId: 'ksa_understand', match: (f) => f.indexExtended && !f.middleExtended && !f.ringExtended && !f.pinkyExtended && !f.thumbUp, confidenceOverride: 91 },
    { lexiconId: 'ksa_help', match: (f) => f.fist && f.thumbUp, confidenceOverride: 93 },
    { lexiconId: 'ksa_wait', match: (f) => f.fist && !f.thumbUp && !f.pinch, confidenceOverride: 90 },
    { lexiconId: 'ksa_thanks', match: (f) => f.pinch && f.middleExtended && f.ringExtended && f.pinkyExtended, confidenceOverride: 89 }
  ],
  en: [
    { lexiconId: 'asl_hello', match: (f) => f.openPalm && Math.abs(f.wristVx) > 0.008, confidenceOverride: 95 },
    { lexiconId: 'asl_welcome', match: (f) => f.openPalm && Math.abs(f.wristVx) <= 0.008, confidenceOverride: 92 },
    { lexiconId: 'asl_how_are_you', match: (f) => f.indexExtended && f.middleExtended && !f.ringExtended && !f.pinkyExtended, confidenceOverride: 91 },
    { lexiconId: 'asl_understand', match: (f) => f.indexExtended && !f.middleExtended && !f.ringExtended && !f.pinkyExtended && !f.thumbUp, confidenceOverride: 91 },
    { lexiconId: 'asl_help', match: (f) => f.fist && f.thumbUp, confidenceOverride: 93 },
    { lexiconId: 'asl_wait', match: (f) => f.fist && !f.thumbUp && !f.pinch, confidenceOverride: 90 },
    { lexiconId: 'asl_thanks', match: (f) => f.pinch && f.middleExtended && f.ringExtended && f.pinkyExtended, confidenceOverride: 89 }
  ]
};

const appState = {
  lang: 'en',
  activeTab: 'camera',
  activeCategory: 'all',
  cameraStatus: 'live',
  showSkeleton: true,
  currentPhraseIndex: 0,
  hasClearedText: true,
  translatedText: '',
  tokens: [],
  confidence: null,
  currentGesture: '',
  isSpeaking: false,
  mpReady: false,
  handsDetectedCount: 0
};

let mediaStream = null;
let handLandmarker = null;
let lastVideoTime = -1;
let lastFrameTimestamp = performance.now();
let fpsSmooth = 30;
let feedbackTimer = null;
let lastRecognizedId = null;
let lastRecognizedTime = 0;
let latestLandmarks = [];
let prevWrist = null;
let speakResetTimer = null;
const chatHistory = [];
let isAskingAI = false;
let conversations = [];
let activeConversationId = null;
let openMenuState = null;

function t() {
  return uiStrings[appState.lang] || uiStrings.en;
}

function s() {
  return signLanguageSets[appState.lang] || signLanguageSets.en;
}

function getLexiconEntry(lexiconId) {
  const list = BILINGUAL_SIGN_LEXICON[appState.lang] || BILINGUAL_SIGN_LEXICON.en;
  return list.find((item) => item.id === lexiconId) || null;
}

function applyBrandLogo() {
  const logoImg = document.getElementById('wasalBrandLogo');
  if (logoImg && logoImg.tagName === 'IMG') {
    logoImg.src = LOGO_SRC;
  }
}

function injectSoftPinkBubbleTheme() {
  if (document.getElementById('wasalPinkBubbleTheme')) return;
  const style = document.createElement('style');
  style.id = 'wasalPinkBubbleTheme';
  style.textContent = `
    body {
      background:
        radial-gradient(circle at 12% 14%, rgba(255, 182, 213, 0.42), transparent 44%),
        radial-gradient(circle at 88% 18%, rgba(249, 168, 212, 0.34), transparent 46%),
        radial-gradient(circle at 50% 92%, rgba(251, 207, 232, 0.45), transparent 54%),
        linear-gradient(160deg, #fcf8fa 0%, #fdf2f7 52%, #fbf7f9 100%) !important;
      min-height: 100vh;
    }

    .bg-white,
    .bg-slate-50,
    .bg-slate-50\\/70 {
      background-color: rgba(255, 252, 254, 0.72) !important;
      backdrop-filter: blur(18px) saturate(150%);
      -webkit-backdrop-filter: blur(18px) saturate(150%);
      border-color: rgba(244, 114, 182, 0.22) !important;
    }

    .rounded-xl,
    .rounded-2xl,
    .rounded-3xl {
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
                  box-shadow 0.22s cubic-bezier(0.22, 1, 0.36, 1),
                  background-color 0.2s ease,
                  border-color 0.2s ease !important;
    }

    button:hover:not(:disabled),
    a:hover {
      transform: translateY(-1px);
    }

    button:active:not(:disabled) {
      transform: scale(0.97);
    }

    .bg-indigo-600 {
      background: linear-gradient(135deg, #ec4899 0%, #f472b6 100%) !important;
      box-shadow: 0 8px 20px -6px rgba(236, 72, 153, 0.42) !important;
    }

    .bg-indigo-600:hover {
      background: linear-gradient(135deg, #db2777 0%, #ec4899 100%) !important;
    }

    .text-indigo-600,
    .text-indigo-700,
    .text-indigo-800 {
      color: #be185d !important;
    }

    .bg-indigo-50,
    .bg-indigo-50\\/50,
    .bg-indigo-50\\/70 {
      background-color: rgba(252, 231, 243, 0.72) !important;
      border-color: rgba(249, 168, 212, 0.38) !important;
    }

    .border-indigo-200,
    .border-indigo-300,
    .border-indigo-400 {
      border-color: rgba(244, 114, 182, 0.45) !important;
    }

    .bg-emerald-50 {
      background: rgba(255, 241, 248, 0.85) !important;
      border-color: rgba(244, 114, 182, 0.38) !important;
    }

    .text-emerald-700 {
      color: #be185d !important;
    }

    .bg-emerald-500 {
      background-color: #ec4899 !important;
    }

    #chatWorkspace.wasal-chat-fullbleed {
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
      padding: 0 !important;
      border-radius: 0 !important;
      max-width: none !important;
      width: 100% !important;
      min-height: 74vh;
    }

    #chatWorkspace.wasal-chat-fullbleed > div {
      max-width: none !important;
      width: 100% !important;
    }

    #floatingConvMenu {
      background: rgba(255, 250, 253, 0.94) !important;
      backdrop-filter: blur(20px) saturate(160%);
      -webkit-backdrop-filter: blur(20px) saturate(160%);
      border-color: rgba(244, 114, 182, 0.3) !important;
      border-radius: 20px !important;
      box-shadow: 0 18px 38px -12px rgba(219, 39, 119, 0.25) !important;
    }
  `;
  document.head.appendChild(style);
}

function applyChatFullBleedLayout() {
  const chatSection = document.getElementById('chatWorkspace');
  const mainEl = chatSection?.closest('main') || chatSection?.parentElement || null;
  const isChat = appState.activeTab === 'chat';

  if (chatSection) {
    chatSection.classList.toggle('wasal-chat-fullbleed', isChat);
  }

  if (mainEl) {
    mainEl.style.maxWidth = isChat ? '100%' : '';
    mainEl.style.width = isChat ? '100%' : '';
  }

  const messagesContainer = document.getElementById('chatMessagesContainer');
  if (messagesContainer) {
    messagesContainer.style.maxWidth = isChat ? 'none' : '';
    messagesContainer.style.width = isChat ? '100%' : '';
    messagesContainer.style.minHeight = isChat ? '60vh' : '';
  }

  const chatBody = messagesContainer?.parentElement;
  if (chatBody) {
    chatBody.style.maxWidth = isChat ? 'none' : '';
    chatBody.style.width = isChat ? '100%' : '';
  }
}

function normalizeDisplayText(rawText) {
  let str = String(rawText || '');
  str = str.replace(/^\s*\?+\s*(.+)$/, (_, body) => {
    const cleanBody = body.trim();
    return cleanBody.endsWith('?') ? cleanBody : `${cleanBody}?`;
  });
  return str;
}

function setIsolatedText(el, text) {
  if (!el) return;
  const clean = normalizeDisplayText(text);
  el.textContent = clean;
  el.style.unicodeBidi = 'isolate';
  const hasArabic = /[\u0600-\u06FF]/.test(clean);
  const hasLatin = /[A-Za-z]/.test(clean);
  if (hasLatin && !hasArabic) {
    el.setAttribute('dir', 'ltr');
  } else if (hasArabic && !hasLatin) {
    el.setAttribute('dir', 'rtl');
  } else {
    el.setAttribute('dir', 'auto');
  }
}

function resetLiveDetectionDisplay() {
  appState.hasClearedText = true;
  appState.translatedText = '';
  appState.tokens = [];
  appState.confidence = null;
  appState.currentGesture = '';
  lastRecognizedId = null;

  const outEl = document.getElementById('translatedTextOutput');
  const confEl = document.getElementById('confidenceBadge');
  const gestEl = document.getElementById('currentSignGesture');

  if (outEl) outEl.textContent = '';
  if (confEl) confEl.textContent = `${t().confidencePrefix} --%`;
  if (gestEl) gestEl.textContent = '--';
  renderTokens();
}

function showToast(message) {
  let toast = document.getElementById('wasalToastBanner');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'wasalToastBanner';
    toast.className =
      'fixed bottom-6 left-1/2 -translate-x-1/2 z-[10000] px-4 py-2.5 rounded-full bg-slate-900 text-white text-xs font-extrabold shadow-xl border border-pink-300/40 transition-all duration-200 pointer-events-none';
    document.body.appendChild(toast);
  }

  setIsolatedText(toast, message);
  toast.classList.remove('opacity-0', 'translate-y-2');
  toast.classList.add('opacity-100', 'translate-y-0');

  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    toast.classList.remove('opacity-100', 'translate-y-0');
    toast.classList.add('opacity-0', 'translate-y-2');
  }, 2600);
}

function showFeedback(message) {
  showToast(message);

  const banner = document.getElementById('actionFeedbackBanner');
  const textEl = document.getElementById('actionFeedbackText');
  if (!banner || !textEl) return;

  setIsolatedText(textEl, message);
  banner.classList.remove('hidden');
  banner.classList.add('flex');

  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    banner.classList.add('hidden');
    banner.classList.remove('flex');
  }, 2800);
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const helper = document.createElement('textarea');
  helper.value = text;
  helper.setAttribute('readonly', '');
  helper.style.position = 'fixed';
  helper.style.opacity = '0';
  document.body.appendChild(helper);
  helper.select();
  const ok = document.execCommand('copy');
  helper.remove();
  return ok;
}

// --- Local-Storage Conversation History (No Accounts) ---
function createConversation(title = '') {
  const isAr = appState.lang === 'ar';
  return {
    id: `conv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: normalizeDisplayText(title) || (isAr ? 'محادثة جديدة' : 'New Conversation'),
    pinned: false,
    updatedAt: Date.now(),
    messages: [{ sender: 'bot', text: normalizeDisplayText(t().welcomeMsg) }]
  };
}

function saveConversations() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  } catch (err) {
    console.warn('Could not save conversations to localStorage:', err);
  }
}

function getShareableMessages(conv) {
  const all = Array.isArray(conv?.messages) ? conv.messages : [];
  return all.slice(-MAX_SHARED_TURNS).map((m) => ({
    sender: m.sender === 'user' ? 'user' : 'bot',
    text: normalizeDisplayText(m.text || '')
  }));
}

function encodeSharePayload(conv) {
  const jsonStr = JSON.stringify({
    title: conv.title,
    lang: appState.lang,
    messages: getShareableMessages(conv)
  });
  const bytes = new TextEncoder().encode(jsonStr);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return encodeURIComponent(btoa(binary));
}

function decodeSharePayload(hashStr) {
  if (!hashStr || !hashStr.includes('share=')) return null;
  const encoded = hashStr.split('share=')[1].split('&')[0];
  if (!encoded) return null;
  const binary = atob(decodeURIComponent(encoded));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const parsed = JSON.parse(new TextDecoder().decode(bytes));
  if (!Array.isArray(parsed?.messages) || !parsed.messages.length) return null;
  return parsed;
}

function importSharedConversationFromHash() {
  try {
    const shared = decodeSharePayload(window.location.hash || '');
    if (!shared) return false;
    const conv = createConversation(
      shared.title || (appState.lang === 'ar' ? 'محادثة مشتركة' : 'Shared Chat')
    );
    conv.messages = shared.messages.map((m) => ({
      sender: m.sender === 'user' ? 'user' : 'bot',
      text: normalizeDisplayText(m.text || '')
    }));
    conversations.unshift(conv);
    activeConversationId = conv.id;
    saveConversations();
    history.replaceState(null, '', window.location.pathname + window.location.search);
    return true;
  } catch (err) {
    console.warn('Invalid share link payload:', err);
    return false;
  }
}

function syncActiveConversationFromChatHistory() {
  const conv = conversations.find((c) => c.id === activeConversationId);
  if (!conv) return;
  conv.messages = chatHistory.map((m) => ({
    sender: m.sender,
    text: normalizeDisplayText(m.text)
  }));
  conv.updatedAt = Date.now();
  const firstUserMsg = conv.messages.find((m) => m.sender === 'user');
  if (
    firstUserMsg &&
    (conv.title === 'محادثة جديدة' || conv.title === 'New Conversation')
  ) {
    conv.title = normalizeDisplayText(firstUserMsg.text).slice(0, 36);
  }
  saveConversations();
  renderConversationsSidebar();
}

function loadConversation(convId) {
  const conv = conversations.find((c) => c.id === convId);
  if (!conv) return;
  activeConversationId = conv.id;
  openMenuState = null;

  const container = document.getElementById('chatMessagesContainer');
  chatHistory.length = 0;
  if (container) container.innerHTML = '';

  const msgs = conv.messages && conv.messages.length
    ? conv.messages
    : [{ sender: 'bot', text: normalizeDisplayText(t().welcomeMsg) }];

  msgs.forEach((m) => {
    const cleanText = normalizeDisplayText(m.text);
    chatHistory.push({ sender: m.sender, text: cleanText });
    appendChatBubble(m.sender, cleanText);
  });

  renderConversationsSidebar();
}

function startNewConversation() {
  const conv = createConversation();
  conversations.unshift(conv);
  activeConversationId = conv.id;
  openMenuState = null;
  saveConversations();
  loadConversation(conv.id);
}

function togglePinConversation(convId) {
  const conv = conversations.find((c) => c.id === convId);
  if (!conv) return;
  conv.pinned = !conv.pinned;
  openMenuState = null;
  saveConversations();
  renderConversationsSidebar();
}

function renameConversation(convId) {
  const conv = conversations.find((c) => c.id === convId);
  if (!conv) return;
  const promptMsg =
    appState.lang === 'ar' ? 'أدخل اسماً جديداً للمحادثة:' : 'Enter a new name for this conversation:';
  const nextTitle = window.prompt(promptMsg, conv.title);
  openMenuState = null;
  if (nextTitle && nextTitle.trim()) {
    conv.title = normalizeDisplayText(nextTitle.trim()).slice(0, 60);
    conv.updatedAt = Date.now();
    saveConversations();
    renderConversationsSidebar();
  }
}

function openShareChatModal(conv, shareUrl) {
  const existing = document.getElementById('wasalShareModal');
  if (existing) existing.remove();

  const isAr = appState.lang === 'ar';
  const msgCount = getShareableMessages(conv).length;

  const backdrop = document.createElement('div');
  backdrop.id = 'wasalShareModal';
  backdrop.dir = isAr ? 'rtl' : 'ltr';
  backdrop.className =
    'fixed inset-0 z-[9999] bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4';

  const card = document.createElement('div');
  card.className =
    'w-full max-w-md rounded-3xl bg-white border border-pink-200/80 shadow-2xl p-5 space-y-4 text-slate-800';

  const header = document.createElement('div');
  header.className = 'flex items-center justify-between gap-3';

  const title = document.createElement('h3');
  title.className = 'text-base font-extrabold text-slate-900';
  title.textContent = isAr ? 'مشاركة رابط المحادثة' : 'Share chat link';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className =
    'w-8 h-8 rounded-full text-slate-500 hover:text-slate-900 hover:bg-pink-50 flex items-center justify-center font-bold cursor-pointer';
  closeBtn.textContent = '✕';
  closeBtn.addEventListener('click', () => backdrop.remove());

  header.appendChild(title);
  header.appendChild(closeBtn);

  const desc = document.createElement('p');
  desc.className = 'text-xs text-slate-600 leading-relaxed';
  desc.textContent = isAr
    ? `أي شخص يفتح هذا الرابط سيشاهد نسخة من «${conv.title}» (${msgCount} رسالة وردودها) مباشرة على موقعك.`
    : `Anyone who opens this link will view a copy of “${conv.title}” (${msgCount} messages & replies) right on your site.`;

  const linkRow = document.createElement('div');
  linkRow.className =
    'flex items-center gap-2 rounded-2xl bg-pink-50/70 border border-pink-200/80 p-2';

  const input = document.createElement('input');
  input.type = 'text';
  input.readOnly = true;
  input.value = shareUrl;
  input.className =
    'flex-1 min-w-0 bg-transparent px-2 py-1.5 text-xs font-medium text-slate-700 focus:outline-none select-all';
  input.addEventListener('click', () => input.select());

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className =
    'px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold shrink-0 cursor-pointer';
  copyBtn.textContent = isAr ? 'نسخ الرابط' : 'Copy link';

  copyBtn.addEventListener('click', async () => {
    input.select();
    const copied = await copyTextToClipboard(shareUrl);
    if (copied) {
      copyBtn.textContent = isAr ? 'تم النسخ ✓' : 'Link copied ✓';
      showToast(isAr ? 'تم نسخ رابط المحادثة' : 'Link copied');
    } else {
      showToast(isAr ? 'حدد الرابط وانسخه يدوياً' : 'Select and copy the link');
    }
  });

  linkRow.appendChild(input);
  linkRow.appendChild(copyBtn);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.remove();
  });

  card.appendChild(header);
  card.appendChild(desc);
  card.appendChild(linkRow);
  backdrop.appendChild(card);
  document.body.appendChild(backdrop);
}

async function shareConversation(convId) {
  const targetId = convId || activeConversationId;
  const conv = conversations.find((c) => c.id === targetId);
  if (!conv) return;

  openMenuState = null;
  renderFloatingConversationMenu();

  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const shareUrl = `${baseUrl}#share=${encodeSharePayload(conv)}`;

  openShareChatModal(conv, shareUrl);

  try {
    const copied = await copyTextToClipboard(shareUrl);
    if (copied) {
      showToast(appState.lang === 'ar' ? 'تم نسخ رابط المحادثة' : 'Link copied');
    }
  } catch {
    // Modal remains open so the link can still be copied manually
  }
}

function deleteConversation(convId) {
  conversations = conversations.filter((c) => c.id !== convId);
  openMenuState = null;

  if (!conversations.length) {
    const fresh = createConversation();
    conversations.push(fresh);
    activeConversationId = fresh.id;
    saveConversations();
    loadConversation(fresh.id);
    return;
  }

  if (activeConversationId === convId) {
    activeConversationId = conversations[0].id;
    saveConversations();
    loadConversation(activeConversationId);
  } else {
    saveConversations();
    renderConversationsSidebar();
  }
}

function renderFloatingConversationMenu() {
  let menuEl = document.getElementById('floatingConvMenu');
  if (!openMenuState) {
    if (menuEl) menuEl.remove();
    return;
  }

  const conv = conversations.find((c) => c.id === openMenuState.id);
  if (!conv) {
    openMenuState = null;
    if (menuEl) menuEl.remove();
    return;
  }

  if (!menuEl) {
    menuEl = document.createElement('div');
    menuEl.id = 'floatingConvMenu';
    document.body.appendChild(menuEl);
  }

  const isAr = appState.lang === 'ar';
  menuEl.className =
    'fixed z-[9999] w-44 rounded-3xl bg-white border border-pink-200 shadow-xl py-2 text-xs font-bold text-slate-700';
  menuEl.innerHTML = '';

  const actions = [
    {
      label: isAr ? (conv.pinned ? 'إلغاء التثبيت' : 'تثبيت') : conv.pinned ? 'Unpin' : 'Pin',
      onClick: () => togglePinConversation(conv.id)
    },
    {
      label: isAr ? 'إعادة تسمية' : 'Rename',
      onClick: () => renameConversation(conv.id)
    },
    {
      label: isAr ? 'مشاركة الرابط' : 'Share link',
      onClick: () => shareConversation(conv.id)
    },
    {
      label: isAr ? 'حذف' : 'Delete',
      danger: true,
      onClick: () => deleteConversation(conv.id)
    }
  ];

  actions.forEach((act) => {
    const actBtn = document.createElement('button');
    actBtn.type = 'button';
    actBtn.className = `w-full text-start px-4 py-2 hover:bg-pink-50/80 transition cursor-pointer ${
      act.danger ? 'text-rose-600 hover:bg-rose-50' : ''
    }`;
    actBtn.textContent = act.label;
    actBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      act.onClick();
    });
    menuEl.appendChild(actBtn);
  });

  const rect = openMenuState.rect;
  const menuWidth = 176;
  const menuHeight = 156;
  const left = Math.min(
    window.innerWidth - menuWidth - 12,
    Math.max(12, rect.right - menuWidth)
  );
  const top = Math.min(
    window.innerHeight - menuHeight - 12,
    Math.max(12, rect.bottom + 6)
  );

  menuEl.style.left = `${left}px`;
  menuEl.style.top = `${top}px`;
}

function ensureConversationsSidebar() {
  const chatSection = document.getElementById('chatWorkspace');
  const messagesContainer = document.getElementById('chatMessagesContainer');
  if (!chatSection || !messagesContainer) return null;

  let sidebar = document.getElementById('chatHistorySidebar');
  if (sidebar) return sidebar;

  const chatBody = messagesContainer.parentElement;
  if (!chatBody) return null;

  sidebar = document.createElement('aside');
  sidebar.id = 'chatHistorySidebar';
  sidebar.className =
    'w-full md:w-80 shrink-0 rounded-3xl bg-white/75 border border-pink-200/70 p-4 flex flex-col gap-3 self-stretch min-h-[58vh] shadow-sm';

  chatBody.classList.add('flex', 'flex-col', 'md:flex-row', 'gap-5', 'items-stretch');
  messagesContainer.classList.add('flex-1', 'min-w-0');
  chatBody.insertBefore(sidebar, messagesContainer);

  document.addEventListener('click', (e) => {
    if (!openMenuState) return;
    const inMenu = e.target.closest('#floatingConvMenu');
    const inTrigger = e.target.closest('[data-conv-dots-btn]');
    if (!inMenu && !inTrigger) {
      openMenuState = null;
      renderFloatingConversationMenu();
    }
  });

  window.addEventListener('scroll', () => {
    if (openMenuState) {
      openMenuState = null;
      renderFloatingConversationMenu();
    }
  }, true);

  return sidebar;
}

function renderConversationsSidebar() {
  const sidebar = ensureConversationsSidebar();
  if (!sidebar) return;

  const isAr = appState.lang === 'ar';
  sidebar.innerHTML = '';

  const headerRow = document.createElement('div');
  headerRow.className = 'flex items-center justify-between gap-2 pb-2 border-b border-pink-100';

  const heading = document.createElement('p');
  heading.className = 'text-xs font-extrabold text-slate-700';
  heading.textContent = isAr ? 'المحادثات السابقة' : 'Previous Conversations';

  const newBtn = document.createElement('button');
  newBtn.type = 'button';
  newBtn.className =
    'text-xs font-extrabold px-3.5 py-1.5 rounded-full bg-indigo-600 text-white transition cursor-pointer shrink-0';
  newBtn.textContent = isAr ? '+ جديدة' : '+ New';
  newBtn.addEventListener('click', startNewConversation);

  headerRow.appendChild(heading);
  headerRow.appendChild(newBtn);
  sidebar.appendChild(headerRow);

  const sorted = [...conversations].sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    return (b.updatedAt || 0) - (a.updatedAt || 0);
  });

  const listEl = document.createElement('div');
  listEl.className = 'flex-1 flex flex-col gap-2';

  sorted.forEach((conv) => {
    const isActive = conv.id === activeConversationId;
    const itemWrap = document.createElement('div');
    itemWrap.className = `flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 border transition ${
      isActive
        ? 'bg-indigo-50 border-pink-300 text-pink-950 shadow-2xs'
        : 'bg-white/80 border-pink-100 hover:border-pink-200 text-slate-700'
    }`;

    const selectBtn = document.createElement('button');
    selectBtn.type = 'button';
    selectBtn.className = 'flex-1 min-w-0 text-start flex items-center gap-2 cursor-pointer';
    selectBtn.addEventListener('click', () => loadConversation(conv.id));

    if (conv.pinned) {
      const pinBadge = document.createElement('span');
      pinBadge.className = 'text-xs shrink-0';
      pinBadge.textContent = '📌';
      selectBtn.appendChild(pinBadge);
    }

    const titleSpan = document.createElement('span');
    titleSpan.className = 'text-xs font-bold leading-snug break-words';
    setIsolatedText(titleSpan, conv.title || (isAr ? 'محادثة' : 'Chat'));
    selectBtn.appendChild(titleSpan);

    const dotsBtn = document.createElement('button');
    dotsBtn.type = 'button';
    dotsBtn.setAttribute('data-conv-dots-btn', 'true');
    dotsBtn.setAttribute('aria-label', isAr ? 'خيارات المحادثة' : 'Conversation options');
    dotsBtn.className =
      'w-7 h-7 rounded-full text-sm font-extrabold text-pink-700 hover:bg-pink-100/80 flex items-center justify-center cursor-pointer shrink-0';
    dotsBtn.textContent = '⋮';
    dotsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const rect = dotsBtn.getBoundingClientRect();
      if (openMenuState && openMenuState.id === conv.id) {
        openMenuState = null;
      } else {
        openMenuState = { id: conv.id, rect };
      }
      renderFloatingConversationMenu();
    });

    itemWrap.appendChild(selectBtn);
    itemWrap.appendChild(dotsBtn);
    listEl.appendChild(itemWrap);
  });

  sidebar.appendChild(listEl);
  renderFloatingConversationMenu();
}

function initConversations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    conversations = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(conversations)) conversations = [];
  } catch {
    conversations = [];
  }

  const imported = importSharedConversationFromHash();
  if (!imported) {
    if (!conversations.length) {
      const initial = createConversation();
      conversations.push(initial);
      activeConversationId = initial.id;
      saveConversations();
    } else {
      activeConversationId = conversations[0].id;
    }
  }

  loadConversation(activeConversationId);
  if (imported) {
    switchTab('chat');
    showToast(
      appState.lang === 'ar'
        ? 'تم تحميل المحادثة المشتركة بنجاح'
        : 'Shared conversation loaded'
    );
  }
}

function speakCurrentText() {
  const outputEl = document.getElementById('translatedTextOutput');
  const btnLabel = document.getElementById('speakBtnLabel');
  const text = normalizeDisplayText(outputEl ? outputEl.textContent : appState.translatedText || '').trim();

  if (!text) {
    showFeedback(t().fbNothingToSpeak);
    return;
  }

  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    showFeedback(t().fbNoSpeechApi);
    return;
  }

  const synth = window.speechSynthesis;
  const voices = synth.getVoices() || [];
  const targetLang = appState.lang === 'ar' ? 'ar-SA' : 'en-US';
  const prefix = targetLang.slice(0, 2).toLowerCase();

  const exactOrLangVoice =
    voices.find((v) => v.lang && v.lang.toLowerCase() === targetLang.toLowerCase()) ||
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix)) ||
    null;

  const matchingVoice = exactOrLangVoice || voices[0] || null;

  if (!matchingVoice) {
    if (btnLabel) btnLabel.textContent = t().speakBtn;
    appState.isSpeaking = false;
    showFeedback(
      appState.lang === 'ar'
        ? 'لا يوجد صوت نطق مثبت في المتصفح أو النظام حالياً'
        : 'No speech voice is installed in your browser or OS'
    );
    return;
  }

  if (!exactOrLangVoice) {
    showFeedback(
      appState.lang === 'ar'
        ? `لا يوجد صوت عربي مثبت، يتم استخدام الصوت البديل: ${matchingVoice.name}`
        : `No matching voice found; using fallback voice: ${matchingVoice.name}`
    );
  } else {
    showFeedback(t().fbSpeaking);
  }

  if (appState.isSpeaking || synth.speaking) {
    synth.cancel();
    clearTimeout(speakResetTimer);
    appState.isSpeaking = false;
    if (btnLabel) btnLabel.textContent = t().speakBtn;
    return;
  }

  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = matchingVoice;
  utterance.lang = exactOrLangVoice ? matchingVoice.lang : targetLang;
  utterance.rate = 0.95;
  utterance.volume = 1;

  const resetSpeakState = () => {
    clearTimeout(speakResetTimer);
    appState.isSpeaking = false;
    if (btnLabel) btnLabel.textContent = t().speakBtn;
  };

  utterance.onstart = () => {
    appState.isSpeaking = true;
    if (btnLabel) btnLabel.textContent = t().speakingBtn;
  };

  utterance.onend = resetSpeakState;
  utterance.onerror = () => {
    resetSpeakState();
    showFeedback(t().fbNoSpeechApi);
  };

  appState.isSpeaking = true;
  if (btnLabel) btnLabel.textContent = t().speakingBtn;

  const estimatedMs = Math.max(2500, Math.min(15000, text.length * 120));
  speakResetTimer = setTimeout(resetSpeakState, estimatedMs);

  synth.resume();
  synth.speak(utterance);
}

async function initMediaPipeHands() {
  if (handLandmarker) return handLandmarker;

  try {
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
    );

    handLandmarker = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
        delegate: 'GPU'
      },
      runningMode: 'VIDEO',
      numHands: 2,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5
    });

    appState.mpReady = true;
    return handLandmarker;
  } catch (err) {
    console.error('MediaPipe HandLandmarker init error:', err);
    appState.mpReady = false;
    return null;
  }
}

function stopWebcamStream() {
  const videoEl = document.getElementById('webcamVideo');
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop());
    mediaStream = null;
  }
  if (videoEl) {
    videoEl.srcObject = null;
    videoEl.classList.add('hidden');
  }
  lastVideoTime = -1;
  prevWrist = null;
  appState.handsDetectedCount = 0;
}

async function startWebcamStream() {
  const videoEl = document.getElementById('webcamVideo');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showFeedback(t().fbCamBlocked);
    return false;
  }

  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });

    if (videoEl) {
      videoEl.srcObject = mediaStream;
      videoEl.classList.remove('hidden');
      await videoEl.play();
    }

    if (!handLandmarker) {
      await initMediaPipeHands();
    }

    return true;
  } catch (err) {
    console.error('Camera permission/stream error:', err);
    if (videoEl) {
      videoEl.classList.add('hidden');
    }
    showFeedback(t().fbCamBlocked);
    return false;
  }
}

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function extractHandFeatures(lm, now) {
  const wrist = lm[0];
  const palmScale = Math.max(0.06, dist2D(wrist, lm[9]));

  const indexExtended = dist2D(lm[8], wrist) > dist2D(lm[6], wrist) * 1.08;
  const middleExtended = dist2D(lm[12], wrist) > dist2D(lm[10], wrist) * 1.08;
  const ringExtended = dist2D(lm[16], wrist) > dist2D(lm[14], wrist) * 1.08;
  const pinkyExtended = dist2D(lm[20], wrist) > dist2D(lm[18], wrist) * 1.08;

  const thumbOut = dist2D(lm[4], lm[17]) > palmScale * 0.95;
  const thumbUp = thumbOut && lm[4].y < lm[3].y - 0.03;
  const pinch = dist2D(lm[8], lm[4]) < palmScale * 0.34;

  const curledCount = [indexExtended, middleExtended, ringExtended, pinkyExtended].filter((x) => !x).length;
  const fist = curledCount === 4;
  const openPalm = indexExtended && middleExtended && ringExtended && pinkyExtended && thumbOut;

  let wristVx = 0;
  let wristVy = 0;
  if (prevWrist && now > prevWrist.t) {
    const dt = Math.min(200, now - prevWrist.t);
    wristVx = (wrist.x - prevWrist.x) / (dt / 16.67);
    wristVy = (wrist.y - prevWrist.y) / (dt / 16.67);
  }
  prevWrist = { x: wrist.x, y: wrist.y, t: now };

  return {
    indexExtended,
    middleExtended,
    ringExtended,
    pinkyExtended,
    thumbOut,
    thumbUp,
    pinch,
    fist,
    openPalm,
    wristVx,
    wristVy
  };
}

function classifyForActiveSystem(lm, now) {
  if (!lm || lm.length < 21) return null;
  const features = extractHandFeatures(lm, now);
  const rules = SYSTEM_GESTURE_RULES[appState.lang] || SYSTEM_GESTURE_RULES.en;
  const matchedRule = rules.find((rule) => rule.match(features));
  if (!matchedRule) return null;

  const entry = getLexiconEntry(matchedRule.lexiconId);
  if (!entry) return null;

  return {
    id: entry.id,
    gesture: entry.gesture,
    token: entry.token,
    phrase: entry.phrase,
    confidence: matchedRule.confidenceOverride || entry.confidence
  };
}

function applyDetectedSign(detection, now) {
  if (!detection) return;

  setIsolatedText(document.getElementById('currentSignGesture'), detection.gesture);

  const isNewId = detection.id !== lastRecognizedId;
  if (!isNewId && now - lastRecognizedTime < 1400) return;

  lastRecognizedId = detection.id;
  lastRecognizedTime = now;
  appState.hasClearedText = false;
  appState.currentGesture = detection.gesture;
  appState.confidence = detection.confidence;

  if (!appState.tokens.includes(detection.token)) {
    appState.tokens = [...appState.tokens.slice(-3), detection.token];
  }

  appState.translatedText = appState.tokens.join(appState.lang === 'ar' ? ' • ' : ' — ');
  setIsolatedText(document.getElementById('translatedTextOutput'), detection.phrase);
  document.getElementById('confidenceBadge').textContent = `${t().confidencePrefix} ${detection.confidence}%`;
  renderTokens();
}

function renderTokens() {
  const container = document.getElementById('signTokensContainer');
  const countBadge = document.getElementById('tokensCountBadge');
  if (!container || !countBadge) return;

  container.innerHTML = '';
  if (!appState.tokens.length) {
    countBadge.textContent = `0 ${t().tokenCountSuffix}`;
    return;
  }

  countBadge.textContent = `${appState.tokens.length} ${t().tokenCountSuffix}`;
  appState.tokens.forEach((token) => {
    const chip = document.createElement('span');
    chip.className =
      'inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-indigo-50 text-pink-700 border border-pink-200';
    setIsolatedText(chip, token);
    container.appendChild(chip);
  });
}

function renderPhraseCards() {
  const container = document.getElementById('phraseCardsContainer');
  if (!container) return;

  const isAr = appState.lang === 'ar';
  container.innerHTML = '';

  const tipsBox = document.createElement('div');
  tipsBox.className =
    'col-span-full rounded-3xl bg-indigo-50/70 border border-pink-200/60 p-4 mb-2';

  const tipsTitle = document.createElement('p');
  tipsTitle.className = 'text-xs font-extrabold text-pink-800 mb-1.5';
  tipsTitle.textContent = isAr
    ? 'دليل تجربة الإشارات أمام الكاميرا:'
    : 'Camera Gesture Guide (Try Them on Camera):';

  const tipsList = document.createElement('ul');
  tipsList.className = isAr
    ? 'text-xs text-slate-700 space-y-1 list-disc pr-4'
    : 'text-xs text-slate-700 space-y-1 list-disc pl-4';

  const cameraTips = isAr
    ? [
        'تظهر هنا فقط الإشارات التي تعمل فعلياً مع الكاميرا مع وصف شكل اليد والأصابع.',
        'جرّب الإشارة بيدك أمام الكاميرا ليظهر النص ومستوى الثقة تلقائياً.'
      ]
    : [
        'Only gestures that work on the camera are shown here with exact hand and finger positions.',
        'Try the hand gesture in front of the camera so the live text and confidence appear automatically.'
      ];

  cameraTips.forEach((tipText) => {
    const li = document.createElement('li');
    li.textContent = tipText;
    tipsList.appendChild(li);
  });

  tipsBox.appendChild(tipsTitle);
  tipsBox.appendChild(tipsList);
  container.appendChild(tipsBox);

  const cleanGestures = [
    {
      id: 'welcome',
      gesture: isAr ? 'أهلاً' : 'Welcome',
      phrase: isAr ? 'أهلاً' : 'Welcome',
      token: isAr ? 'أهلاً' : 'WELCOME',
      confidence: 95,
      guide: isAr
        ? 'اجعل كفك مفتوحاً مع فرد الأصابع وحرّك يدك بسلاسة للأمام أو للداخل أمام الكاميرا.'
        : 'Hold your hand open with fingers extended and sweep your hand smoothly forward/inward in front of the camera.'
    },
    {
      id: 'how_are_you',
      gesture: isAr ? 'كيف حالك اليوم؟' : 'How are you doing today?',
      phrase: isAr ? 'كيف حالك اليوم؟' : 'How are you doing today?',
      token: isAr ? 'كيف حالك' : 'HOW_ARE_YOU',
      confidence: 94,
      guide: isAr
        ? 'ارفع إصبعي السبابة والوسطى للأعلى مع إبقاء الإبهام والبنصر والخنصر مغلقة.'
        : 'Keep your index and middle fingers raised up while keeping your thumb, ring, and pinky fingers closed.'
    },
    {
      id: 'thank_you',
      gesture: isAr ? 'شكراً' : 'Thank you',
      phrase: isAr ? 'شكراً' : 'Thank you',
      token: isAr ? 'شكراً' : 'THANK_YOU',
      confidence: 96,
      guide: isAr
        ? 'قرّب السبابة من الإبهام مع إبقاء الأصابع الوسطى والبنصر والخنصر مرفوعة للأعلى.'
        : 'Bring your index finger close to your thumb while keeping your middle, ring, and pinky fingers up.'
    },
    {
      id: 'asking_for_help',
      gesture: isAr ? 'طلب المساعدة' : 'Asking for help',
      phrase: isAr ? 'طلب المساعدة' : 'Asking for help',
      token: isAr ? 'مساعدة' : 'HELP',
      confidence: 93,
      guide: isAr
        ? 'اجعل إحدى اليدين مفتوحة للأعلى وضع اليد الأخرى أو الإبهام فوقها بوضوح أمام الكاميرا.'
        : 'Hold one hand open palm-up and place your other hand or thumb-up support on top in front of the camera.'
    },
    {
      id: 'understanding',
      gesture: isAr ? 'فهمت' : 'Understanding',
      phrase: isAr ? 'أفهم ما تقصده' : 'I understand what you mean',
      token: isAr ? 'فهمت' : 'UNDERSTANDING',
      confidence: 95,
      guide: isAr
        ? 'ارفع إصبع السبابة للأعلى واجعل باقي الأصابع مغلقة للأسفل لتوضيح أنك تفهم ما يقصده.'
        : 'Raise your index finger up with all the other fingers down to show understanding of what they mean.'
    },
    {
      id: 'wait',
      gesture: isAr ? 'انتظر' : 'Wait',
      phrase: isAr ? 'انتظر' : 'Wait',
      token: isAr ? 'انتظر' : 'WAIT',
      confidence: 94,
      guide: isAr
        ? 'قرّب السبابة والإبهام معاً أمام الكاميرا وثبّت يدك بوضوح لتجربة إشارة الانتظار.'
        : 'Bring your index finger and thumb together in front of the camera and hold steady to try the wait gesture.'
    }
  ];

  cleanGestures.forEach((item) => {
    const card = document.createElement('div');
    card.className =
      'text-start p-4 rounded-3xl border border-pink-200/70 bg-white/80 hover:border-pink-400 transition flex flex-col justify-between gap-2';

    const topBlock = document.createElement('div');

    const titleSpan = document.createElement('span');
    titleSpan.className = 'text-xs font-bold text-pink-700 block';
    setIsolatedText(titleSpan, item.gesture);

    const quoteP = document.createElement('p');
    quoteP.className = 'text-sm font-bold text-slate-800 mt-1';
    setIsolatedText(quoteP, `«${item.phrase}»`);

    topBlock.appendChild(titleSpan);
    topBlock.appendChild(quoteP);

    const cueP = document.createElement('p');
    cueP.className = 'text-xs text-slate-600 leading-relaxed mt-1';
    setIsolatedText(cueP, isAr ? `طريقة اليد: ${item.guide}` : `How to do it: ${item.guide}`);

    card.appendChild(topBlock);
    card.appendChild(cueP);
    container.appendChild(card);
  });
}

function renderPresetQuestions() {
  const bar = document.getElementById('presetQuestionsBar');
  if (!bar) return;

  bar.innerHTML = '';
  const label = document.createElement('span');
  label.className = 'text-xs font-bold text-slate-500';
  label.textContent = t().quickQuestionsLabel;
  bar.appendChild(label);

  (s().presetQuestions || []).forEach((q) => {
    const cleanQ = normalizeDisplayText(q);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      'text-xs font-bold px-3.5 py-1.5 rounded-full bg-white/80 hover:bg-pink-50 text-slate-700 hover:text-pink-700 border border-pink-200/80 transition cursor-pointer';
    setIsolatedText(btn, cleanQ);
    btn.addEventListener('click', () => {
      askQuestion(cleanQ);
    });
    bar.appendChild(btn);
  });
}

function formatChatMarkdown(text) {
  const escapeHtml = (str) =>
    String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const formatInline = (line) =>
    escapeHtml(line)
      .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\n]+)\*/g, '<em>$1</em>');

  const lines = String(normalizeDisplayText(text) || '').split(/\r?\n/);
  const html = [];
  let inList = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
      continue;
    }

    const headingMatch = line.match(/^#{1,4}\s*(.+)$/);
    if (headingMatch) {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
      html.push(`<h4 class="font-bold text-slate-900 mt-2 mb-1">${formatInline(headingMatch[1].replace(/^#+\s*/, ''))}</h4>`);
      continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (!inList) {
        html.push('<ul class="list-disc pl-5 space-y-1">');
        inList = true;
      }
      html.push(`<li>${formatInline(bulletMatch[1])}</li>`);
      continue;
    }

    if (inList) {
      html.push('</ul>');
      inList = false;
    }
    html.push(`<p>${formatInline(line)}</p>`);
  }

  if (inList) {
    html.push('</ul>');
  }

  return html.join('');
}

function appendChatBubble(sender, text) {
  const container = document.getElementById('chatMessagesContainer');
  if (!container) return;

  const cleanText = normalizeDisplayText(text);
  const row = document.createElement('div');
  row.className = 'flex items-start gap-3';

  const avatar = document.createElement('div');
  const bubble = document.createElement('div');
  const bodyP = document.createElement('p');

  if (sender === 'user') {
    avatar.className =
      'w-8 h-8 rounded-full bg-slate-800 text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5';
    avatar.textContent = t().userName;

    bubble.className = 'max-w-3xl rounded-3xl bg-indigo-600 text-white px-4 py-3 shadow-sm';
    bodyP.className = 'text-sm font-semibold leading-relaxed whitespace-pre-line';
    setIsolatedText(bodyP, cleanText);
    bubble.appendChild(bodyP);
  } else {
    avatar.className =
      'w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5';
    avatar.textContent = appState.lang === 'ar' ? 'و' : 'W';

    bubble.className = 'max-w-3xl rounded-3xl bg-white/80 border border-pink-200/70 px-4 py-3 shadow-2xs';
    bubble.style.unicodeBidi = 'isolate';
    bubble.setAttribute('dir', 'auto');
    const nameP = document.createElement('p');
    nameP.className = 'text-sm font-bold text-pink-700 mb-1';
    nameP.textContent = t().botName;

    bodyP.className = 'text-sm text-slate-700 leading-relaxed space-y-1.5';
    bodyP.innerHTML = formatChatMarkdown(cleanText);
    bubble.appendChild(nameP);
    bubble.appendChild(bodyP);
  }

  row.appendChild(avatar);
  row.appendChild(bubble);
  container.appendChild(row);
  container.scrollTop = container.scrollHeight;
  return row;
}

function resetChatWithWelcome() {
  const container = document.getElementById('chatMessagesContainer');
  if (!container) return;
  chatHistory.length = 0;
  container.innerHTML = '';
  const welcome = normalizeDisplayText(t().welcomeMsg);
  chatHistory.push({ sender: 'bot', text: welcome });
  appendChatBubble('bot', welcome);
  syncActiveConversationFromChatHistory();
}

async function fetchAIReply(history, userMessage) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);

  try {
    const response = await fetch(CHAT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: userMessage,
        history,
        lang: appState.lang
      }),
      signal: controller.signal
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data?.reply) {
      throw new Error(data?.error || `Backend HTTP ${response.status}`);
    }

    return data.reply;
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error(
        appState.lang === 'ar' ? 'انتهت مهلة الانتظار (20 ثانية)' : 'Request timed out after 20s'
      );
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function askQuestion(questionText) {
  const clean = normalizeDisplayText(questionText).trim();
  if (!clean || isAskingAI) return;

  const inputEl = document.getElementById('chatInputField');
  const sendBtn = document.getElementById('chatSendBtn');

  isAskingAI = true;
  appendChatBubble('user', clean);

  const historySnapshot = chatHistory.slice(-8);
  chatHistory.push({ sender: 'user', text: clean });
  syncActiveConversationFromChatHistory();

  if (inputEl) {
    inputEl.value = '';
    inputEl.disabled = true;
  }
  if (sendBtn) {
    sendBtn.disabled = true;
  }

  const thinkingRow = appendChatBubble(
    'bot',
    appState.lang === 'ar' ? 'جاري التفكير...' : 'Thinking...'
  );

  try {
    const reply = await fetchAIReply(historySnapshot, clean);
    thinkingRow?.remove();
    appendChatBubble('bot', reply);
    chatHistory.push({ sender: 'bot', text: normalizeDisplayText(reply) });
    syncActiveConversationFromChatHistory();
  } catch (err) {
    thinkingRow?.remove();
    const errMsg =
      appState.lang === 'ar'
        ? `تعذر الحصول على رد من مساعد الذكاء الاصطناعي حالياً: ${err?.message || 'خطأ غير متوقع'}`
        : `Could not get a response from the AI assistant right now: ${err?.message || 'Unexpected error'}`;
    appendChatBubble('bot', errMsg);
  } finally {
    isAskingAI = false;
    if (inputEl) {
      inputEl.disabled = false;
      inputEl.focus();
    }
    if (sendBtn) {
      sendBtn.disabled = false;
    }
  }
}

function syncCameraUI() {
  const statusBadge = document.getElementById('cameraStatusBadge');
  const statusDot = document.getElementById('cameraStatusDot');
  const statusText = document.getElementById('cameraStatusText');
  const offOverlay = document.getElementById('cameraOffOverlay');
  const pausedBanner = document.getElementById('cameraPausedBanner');
  const pauseBtn = document.getElementById('togglePauseBtn');
  const pauseLabel = document.getElementById('pauseBtnLabel');
  const fpsCounter = document.getElementById('fpsCounter');

  if (appState.cameraStatus === 'live') {
    statusBadge.className =
      'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-pink-50 text-pink-700 border border-pink-200';
    statusDot.className = 'w-2 h-2 rounded-full bg-pink-500 live-dot';
    statusText.textContent = t().statusLive;
    offOverlay.classList.add('hidden');
    pausedBanner.classList.add('hidden');
    pauseBtn.disabled = false;
    pauseBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    pauseLabel.textContent = t().pauseBtn;
  } else if (appState.cameraStatus === 'paused') {
    statusBadge.className =
      'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-amber-50 text-amber-800 border border-amber-200';
    statusDot.className = 'w-2 h-2 rounded-full bg-amber-500';
    statusText.textContent = t().statusPaused;
    offOverlay.classList.add('hidden');
    pausedBanner.classList.remove('hidden');
    pauseBtn.disabled = false;
    pauseBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    pauseLabel.textContent = t().resumeBtn;
    fpsCounter.textContent = '0 FPS';
  } else {
    statusBadge.className =
      'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-rose-50 text-rose-700 border border-rose-200';
    statusDot.className = 'w-2 h-2 rounded-full bg-rose-500';
    statusText.textContent = t().statusOff;
    offOverlay.classList.remove('hidden');
    pausedBanner.classList.add('hidden');
    pauseBtn.disabled = true;
    pauseBtn.classList.add('opacity-50', 'cursor-not-allowed');
    pauseLabel.textContent = t().pauseBtn;
    fpsCounter.textContent = '-- FPS';
  }
}

function applyAllLanguageTexts() {
  const tr = t();
  const sy = s();

  document.documentElement.lang = appState.lang;
  document.documentElement.dir = appState.lang === 'ar' ? 'rtl' : 'ltr';
  document.title = tr.docTitle;

  const btnKSA = document.getElementById('btnLangKSA');
  const btnUSA = document.getElementById('btnLangUSA');
  if (btnKSA && btnUSA) {
    if (appState.lang === 'ar') {
      btnKSA.className =
        'px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all bg-white text-pink-700 shadow-xs cursor-pointer';
      btnUSA.className =
        'px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all text-slate-500 hover:text-slate-800 cursor-pointer';
    } else {
      btnUSA.className =
        'px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all bg-white text-pink-700 shadow-xs cursor-pointer';
      btnKSA.className =
        'px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all text-slate-500 hover:text-slate-800 cursor-pointer';
    }
  }

  document.getElementById('brandTitle').textContent = tr.brandTitle;
  applyBrandLogo();
  document.getElementById('brandBadge').textContent = tr.brandBadge;
  document.getElementById('brandSubtitle').textContent = tr.brandSubtitle;
  document.getElementById('tabCameraTextLabel').textContent = tr.tabCamera;
  document.getElementById('tabExplanationChatLabel').textContent = tr.tabChat;
  document.getElementById('cameraCardTitle').textContent = tr.cameraCardTitle;
  document.getElementById('skeletonBtnLabel').textContent = appState.showSkeleton
    ? tr.skeletonEnabled
    : tr.skeletonHidden;
  document.getElementById('systemModeBadge').textContent = sy.systemBadge;
  document.getElementById('gestureLabelPrefix').textContent = tr.gesturePrefix;
  document.getElementById('cameraOffTitle').textContent = tr.cameraOffTitle;
  document.getElementById('cameraOffDesc').textContent = tr.cameraOffDesc;
  document.getElementById('pausedBannerText').textContent = tr.pausedBanner;
  document.getElementById('powerBtnLabel').textContent = tr.powerBtn;
  document.getElementById('simLabel').textContent = tr.simLabel;
  document.getElementById('transcriptHeading').textContent = tr.transcriptHeading;
  document.getElementById('tokensLabel').textContent = tr.tokensLabel;
  document.getElementById('speakBtnLabel').textContent = appState.isSpeaking ? tr.speakingBtn : tr.speakBtn;
  document.getElementById('copyBtnLabel').textContent = tr.copyBtn;
  document.getElementById('clearBtnLabel').textContent = tr.clearBtn;
  document.getElementById('chatTitle').textContent = tr.chatTitle;
  document.getElementById('chatSubtitle').textContent = tr.chatSubtitle;
  const shareLabelEl = document.getElementById('shareActiveChatLabel');
  if (shareLabelEl) {
    shareLabelEl.textContent = appState.lang === 'ar' ? 'مشاركة المحادثة' : 'Share Chat';
  }
  document.getElementById('backToCameraLabel').textContent = tr.backToCamera;
  document.getElementById('chatInputField').placeholder = tr.chatPlaceholder;
  document.getElementById('chatSendLabel').textContent = tr.sendBtn;
  document.getElementById('footerLeft').textContent = tr.footerLeft;
  document.getElementById('footerRight').textContent = tr.footerRight;

  if (appState.hasClearedText || !appState.translatedText) {
    document.getElementById('translatedTextOutput').textContent = '';
    document.getElementById('confidenceBadge').textContent = `${t().confidencePrefix} --%`;
    document.getElementById('currentSignGesture').textContent = '--';
  } else {
    setIsolatedText(document.getElementById('translatedTextOutput'), appState.translatedText);
    document.getElementById('confidenceBadge').textContent = `${t().confidencePrefix} ${appState.confidence ?? '--'}%`;
    setIsolatedText(document.getElementById('currentSignGesture'), appState.currentGesture);
  }

  syncCameraUI();
  renderPhraseCards();
  renderPresetQuestions();
  renderConversationsSidebar();
  applyChatFullBleedLayout();
}

function switchTab(tabName) {
  appState.activeTab = tabName;
  openMenuState = null;
  renderFloatingConversationMenu();

  const cameraSection = document.getElementById('cameraWorkspace');
  const chatSection = document.getElementById('chatWorkspace');
  const tabCameraBtn = document.getElementById('tabCameraText');
  const tabChatBtn = document.getElementById('tabExplanationChat');

  const activeClasses = ['bg-indigo-600', 'text-white', 'shadow-sm'];
  const inactiveClasses = ['text-slate-600', 'hover:text-slate-900', 'hover:bg-white/70'];

  if (tabName === 'camera') {
    cameraSection.classList.remove('hidden');
    chatSection.classList.add('hidden');
    tabCameraBtn.classList.add(...activeClasses);
    tabCameraBtn.classList.remove(...inactiveClasses);
    tabChatBtn.classList.remove(...activeClasses);
    tabChatBtn.classList.add(...inactiveClasses);
    applyChatFullBleedLayout();
    setTimeout(resizeHandCanvas, 30);
  } else {
    cameraSection.classList.add('hidden');
    chatSection.classList.remove('hidden');
    tabChatBtn.classList.add(...activeClasses);
    tabChatBtn.classList.remove(...inactiveClasses);
    tabCameraBtn.classList.remove(...activeClasses);
    tabCameraBtn.classList.add(...inactiveClasses);
    applyChatFullBleedLayout();
    renderConversationsSidebar();
  }
}

function setLanguage(newLang) {
  if (newLang !== 'ar' && newLang !== 'en') return;
  appState.lang = newLang;
  applyAllLanguageTexts();
  resetLiveDetectionDisplay();
  resetChatWithWelcome();
  showFeedback(newLang === 'en' ? t().fbSwitchedToEN : t().fbSwitchedToAR);
}

function resizeHandCanvas() {
  const canvas = document.getElementById('handTrackingCanvas');
  if (!canvas || !canvas.parentElement) return;
  const rect = canvas.parentElement.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawDetectedHands(ctx, width, height, landmarksList, labelText) {
  if (!appState.showSkeleton || !landmarksList || !landmarksList.length) return;

  landmarksList.forEach((handLandmarks) => {
    const pts = handLandmarks.map((pt) => ({
      x: (1 - pt.x) * width,
      y: pt.y * height
    }));

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 1.6;
    HAND_CONNECTIONS.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(pts[a].x, pts[a].y);
      ctx.lineTo(pts[b].x, pts[b].y);
      ctx.stroke();
    });

    pts.forEach((pt) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = '#f472b6';
      ctx.fill();
    });

    if (labelText && pts[0]) {
      ctx.font = '600 12px Cairo, Tajawal, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fillText(labelText, Math.min(width - 90, Math.max(12, pts[0].x - 24)), Math.min(height - 12, pts[0].y + 20));
    }
    ctx.restore();
  });
}

function processFrame(now) {
  try {
    const canvas = document.getElementById('handTrackingCanvas');
    const videoEl = document.getElementById('webcamVideo');
    const fpsCounter = document.getElementById('fpsCounter');

    if (canvas) {
      const ctx = canvas.getContext('2d');
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.clearRect(0, 0, width, height);

      if (appState.cameraStatus === 'live') {
        const dt = Math.max(1, now - lastFrameTimestamp);
        lastFrameTimestamp = now;
        const instantFps = Math.min(60, Math.round(1000 / dt));
        fpsSmooth = Math.round(fpsSmooth * 0.8 + instantFps * 0.2);
        if (fpsCounter) fpsCounter.textContent = `${fpsSmooth} FPS`;

        if (
          handLandmarker &&
          videoEl &&
          videoEl.readyState >= 2 &&
          videoEl.currentTime !== lastVideoTime
        ) {
          lastVideoTime = videoEl.currentTime;
          const results = handLandmarker.detectForVideo(videoEl, now);
          latestLandmarks = results.landmarks || [];
          appState.handsDetectedCount = latestLandmarks.length;

          if (latestLandmarks.length > 0) {
            const detection = classifyForActiveSystem(latestLandmarks[0], now);
            applyDetectedSign(detection, now);
          } else {
            lastRecognizedId = null;
            prevWrist = null;
          }
        }

        drawDetectedHands(
          ctx,
          width,
          height,
          latestLandmarks,
          latestLandmarks.length ? appState.currentGesture : ''
        );
      } else if (appState.cameraStatus === 'paused') {
        drawDetectedHands(ctx, width, height, latestLandmarks, appState.currentGesture);
      } else {
        latestLandmarks = [];
      }
    }
  } catch (err) {
    console.error('Frame processing error:', err);
  }

  requestAnimationFrame(processFrame);
}

function wireEvents() {
  document.getElementById('tabCameraText')?.addEventListener('click', () => switchTab('camera'));
  document.getElementById('tabExplanationChat')?.addEventListener('click', () => switchTab('chat'));
  document.getElementById('backToCameraBtn')?.addEventListener('click', () => switchTab('camera'));
  document.getElementById('shareActiveChatBtn')?.addEventListener('click', () => shareConversation(activeConversationId));

  document.getElementById('btnLangKSA')?.addEventListener('click', () => setLanguage('ar'));
  document.getElementById('btnLangUSA')?.addEventListener('click', () => setLanguage('en'));

  if ('speechSynthesis' in window) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', () => {
      window.speechSynthesis.getVoices();
    });
  }

  document.getElementById('togglePowerBtn')?.addEventListener('click', async () => {
    const videoEl = document.getElementById('webcamVideo');
    if (appState.cameraStatus === 'off') {
      appState.cameraStatus = 'live';
      syncCameraUI();
      await startWebcamStream();
      showFeedback(t().fbCamStarted);
    } else {
      stopWebcamStream();
      latestLandmarks = [];
      lastRecognizedId = null;
      appState.cameraStatus = 'off';
      syncCameraUI();
      showFeedback(t().fbCamStopped);
    }
    if (videoEl && appState.cameraStatus === 'off') {
      videoEl.classList.add('hidden');
    }
  });

  document.getElementById('togglePauseBtn')?.addEventListener('click', () => {
    if (appState.cameraStatus === 'off') return;
    const videoEl = document.getElementById('webcamVideo');
    if (appState.cameraStatus === 'live') {
      appState.cameraStatus = 'paused';
      if (videoEl && mediaStream) videoEl.pause();
      showFeedback(t().fbPaused);
    } else {
      appState.cameraStatus = 'live';
      if (videoEl && mediaStream) videoEl.play().catch(() => {});
      showFeedback(t().fbResumed);
    }
    syncCameraUI();
  });

  document.getElementById('toggleSkeletonBtn')?.addEventListener('click', () => {
    appState.showSkeleton = !appState.showSkeleton;
    document.getElementById('skeletonBtnLabel').textContent = appState.showSkeleton
      ? t().skeletonEnabled
      : t().skeletonHidden;
    showFeedback(appState.showSkeleton ? t().fbSkeletonOn : t().fbSkeletonOff);
  });

  document.getElementById('speakBtn')?.addEventListener('click', speakCurrentText);

  document.getElementById('copyBtn')?.addEventListener('click', async () => {
    const text = document.getElementById('translatedTextOutput').textContent.trim();
    if (!text) {
      showFeedback(t().fbNothingToCopy);
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showFeedback(t().fbCopied);
    } catch {
      showFeedback(t().fbCopyFailed);
    }
  });

  document.getElementById('clearBtn')?.addEventListener('click', () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      clearTimeout(speakResetTimer);
      appState.isSpeaking = false;
      document.getElementById('speakBtnLabel').textContent = t().speakBtn;
    }
    resetLiveDetectionDisplay();
    showFeedback(t().fbCleared);
  });

  document.getElementById('chatInputForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('chatInputField');
    if (!input) return;
    const text = normalizeDisplayText(input.value).trim();
    if (!text) return;
    input.value = '';
    askQuestion(text);
  });
}

window.addEventListener('resize', resizeHandCanvas);
window.addEventListener('DOMContentLoaded', async () => {
  injectSoftPinkBubbleTheme();
  wireEvents();
  resizeHandCanvas();
  applyAllLanguageTexts();
  resetLiveDetectionDisplay();
  initConversations();
  await startWebcamStream();
  requestAnimationFrame(processFrame);
});