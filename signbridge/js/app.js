import { interpretSignKey } from './signInterpreter.js';
import { getSignExplanation } from './signChat.js';

const tabs = document.querySelectorAll('.nav-btn');
const views = document.querySelectorAll('.view');
const transcriptEl = document.getElementById('transcript-output');
const tokensEl = document.getElementById('sign-tokens');
const confidenceEl = document.getElementById('confidence-badge');
const btnToggleCam = document.getElementById('btn-toggle-cam');
const btnPauseCam = document.getElementById('btn-pause-cam');
const statusEl = document.getElementById('camera-status');
const videoEl = document.getElementById('webcam');

let stream = null;
let isPaused = false;
let currentLang = 'ar';

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((t) => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    views.forEach((v) => v.classList.remove('active'));

    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    document.getElementById(tab.dataset.view)?.classList.add('active');
  });
});

function applyTranslation({ transcript, signs, confidence }) {
  transcriptEl.textContent = `"${transcript}"`;
  confidenceEl.textContent = `${confidence}%`;
  tokensEl.innerHTML = signs
    .map((s) => `<span class="token">${s}</span>`)
    .join('');
}

document.querySelectorAll('[data-demo-phrase]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const result = interpretSignKey(btn.dataset.demoPhrase);
    if (result) applyTranslation(result);
  });
});

btnToggleCam.addEventListener('click', async () => {
  if (!stream) {
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 1280, height: 720 },
        audio: false,
      });
      videoEl.srcObject = stream;
      await videoEl.play();
      isPaused = false;
      btnToggleCam.textContent = currentLang === 'ar' ? 'إيقاف الكاميرا' : 'Stop Camera';
      btnPauseCam.disabled = false;
      statusEl.textContent = currentLang === 'ar' ? 'البث المباشر نشط' : 'Live camera active';
    } catch (err) {
      statusEl.textContent =
        currentLang === 'ar'
          ? 'تعذر الوصول للكاميرا — تحقق من الصلاحيات'
          : 'Camera access denied — check permissions';
    }
  } else {
    stream.getTracks().forEach((track) => track.stop());
    stream = null;
    videoEl.srcObject = null;
    btnToggleCam.textContent = currentLang === 'ar' ? 'تشغيل الكاميرا' : 'Start Camera';
    btnPauseCam.disabled = true;
    statusEl.textContent = currentLang === 'ar' ? 'الكاميرا متوقفة' : 'Camera stopped';
  }
});

btnPauseCam.addEventListener('click', () => {
  if (!stream) return;
  isPaused = !isPaused;
  if (isPaused) {
    videoEl.pause();
    btnPauseCam.textContent = currentLang === 'ar' ? 'استئناف' : 'Resume';
    statusEl.textContent = currentLang === 'ar' ? 'متوقف مؤقتاً' : 'Paused';
  } else {
    videoEl.play();
    btnPauseCam.textContent = currentLang === 'ar' ? 'إيقاف مؤقت' : 'Pause';
    statusEl.textContent = currentLang === 'ar' ? 'البث المباشر نشط' : 'Live camera active';
  }
});

document.getElementById('btn-speak').addEventListener('click', () => {
  const text = transcriptEl.textContent.replaceAll('"', '').trim();
  if (!text || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ar-SA';
  window.speechSynthesis.speak(utterance);
});

document.getElementById('btn-copy').addEventListener('click', async () => {
  const text = transcriptEl.textContent.replaceAll('"', '').trim();
  if (!text) return;
  await navigator.clipboard.writeText(text);
  statusEl.textContent = currentLang === 'ar' ? 'تم نسخ النص' : 'Copied to clipboard';
});

document.getElementById('btn-clear').addEventListener('click', () => {
  transcriptEl.textContent = '';
  tokensEl.innerHTML = '';
  confidenceEl.textContent = '--%';
});

const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');

function appendMessage(role, htmlText) {
  const div = document.createElement('div');
  div.className = `msg ${role}`;
  div.innerHTML = htmlText;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = chatInput.value.trim();
  if (!q) return;
  appendMessage('user', q);
  chatInput.value = '';
  const reply = getSignExplanation(q).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  appendMessage('bot', reply);
});

document.getElementById('lang-toggle').addEventListener('click', () => {
  currentLang = currentLang === 'ar' ? 'en' : 'ar';
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
});