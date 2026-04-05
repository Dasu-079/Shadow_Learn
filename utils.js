// ==========================================
//  ShadowLearn — UI Helpers & Toast System
// ==========================================

// ---- Toast ----
let toastContainer = null;
export function toast(msg, type = 'info', duration = 3500) {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span class="toast-icon">${icons[type] || 'ℹ️'}</span><span class="toast-msg">${msg}</span>`;
  toastContainer.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(100%)'; el.style.transition = '0.3s ease'; setTimeout(() => el.remove(), 300); }, duration);
}

// ---- Modal ----
export function showModal({ title, subtitle, content, actions }) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal-box">
      <div class="modal-title">${title}</div>
      ${subtitle ? `<div class="modal-subtitle">${subtitle}</div>` : ''}
      ${content || ''}
      <div class="modal-actions">${actions}</div>
    </div>`;
  document.body.appendChild(overlay);
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
  return overlay;
}

// ---- Time Format ----
export function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

// ---- Random Avatar Color ----
const COLORS = ['#8b5cf6','#06b6d4','#f472b6','#4ade80','#fb923c','#facc15'];
export function avatarColor(str) {
  return COLORS[str.charCodeAt(0) % COLORS.length];
}

// ---- Escape HTML ----
export function esc(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ---- Difficulty Badge ----
export function diffBadge(d) {
  const map = { easy: 'tag-green', medium: 'tag-yellow', hard: 'tag-pink' };
  return `<span class="tag ${map[d] || 'tag-purple'}">${d?.toUpperCase()}</span>`;
}

// ---- Particles ----
export function initParticles() {
  const container = document.getElementById('particles-bg');
  if (!container) return;
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = 2 + Math.random() * 4;
    const colors = ['#8b5cf6','#06b6d4','#f472b6','#4ade80'];
    p.style.cssText = `
      width:${size}px; height:${size}px;
      background:${colors[Math.floor(Math.random()*colors.length)]};
      left:${Math.random()*100}%;
      animation-duration:${8+Math.random()*15}s;
      animation-delay:${Math.random()*10}s;
      opacity:0;
    `;
    container.appendChild(p);
  }
}

// ---- Subject Icons ----
export function subjectIcon(subject) {
  const map = { 'DSA':'🔢', 'Computer Science':'💻', 'Networks':'🌐', 'Database':'🗄️', 'OS':'⚙️', 'Math':'📐', 'Career':'🎯', 'Web':'🌍', 'AI':'🤖', 'General':'📚' };
  return map[subject] || '📚';
}

// ---- Render Markdown-like formatting ----
export function renderMarkdown(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code style="background:rgba(0,0,0,0.3);padding:1px 4px;border-radius:4px;font-size:0.85em;color:#22d3ee">$1</code>')
    .replace(/\n/g, '<br>');
}
// ---- Voice Assistant ----
let synth = window.speechSynthesis;
export function speak(text) {
  if (!synth) return;
  // Cancel current speech if any
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.pitch = 1;
  utterance.volume = 1;
  synth.speak(utterance);
}

export function listen(onResult, onEnd) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    toast('Speech Recognition not supported in this browser.', 'error');
    return null;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const speechToText = event.results[0][0].transcript;
    if (onResult) onResult(speechToText);
  };
  recognition.onerror = (event) => {
    toast('Voice recognition error: ' + event.error, 'error');
    if (onEnd) onEnd();
  };
  recognition.onend = () => {
    if (onEnd) onEnd();
  };
  recognition.start();
  return recognition;
}

// ---- Clipboard ----
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Copied to clipboard!', 'success');
  } catch (err) {
    toast('Failed to copy text', 'error');
  }
}
