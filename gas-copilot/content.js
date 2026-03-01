// content.js — Injected into script.google.com
// GAS Copilot v2 — code/text separation, insert-to-editor, dark/light mode

(function () {
  'use strict';

  // ─── State ────────────────────────────────────────────────
  let conversationHistory = [];
  let currentModel = 'claude';
  let isOpen = false;
  let isLoading = false;

  const MODEL_CONFIG = {
    claude: { label: 'Claude',  badge: 'ANT', color: '#D97706' },
    gpt4:   { label: 'GPT-4o', badge: 'OAI', color: '#10A37F' },
    gemini: { label: 'Gemini', badge: 'GGL', color: '#4285F4' }
  };

  const PROMPT_TEMPLATES = [
    { label: '🔍 Explain',      prompt: 'Explain what this script does in simple terms.' },
    { label: '🐛 Fix Bug',      prompt: 'Find and fix any bugs in this script.' },
    { label: '⚡ Optimize',     prompt: 'Optimize this script for better performance.' },
    { label: '💬 Add Comments', prompt: 'Add clear, helpful comments to this script.' },
    { label: '🧪 Write Tests',  prompt: 'Write unit tests for the functions in this script.' },
    { label: '📝 Gen Docs',     prompt: 'Generate JSDoc documentation for all functions.' }
  ];

  // ─── Styles ───────────────────────────────────────────────
  function injectStyles() {
    if (document.getElementById('gas-copilot-styles')) return;
    const style = document.createElement('style');
    style.id = 'gas-copilot-styles';
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Syne:wght@400;600;700;800&display=swap');

      #gas-copilot-panel[data-theme="dark"] {
        --bg:          #0D0D0F;
        --surface:     #141416;
        --surface2:    #1C1C20;
        --border:      #2A2A30;
        --text:        #E8E8F0;
        --muted:       #6B6B80;
        --accent:      #7C6AF7;
        --accent2:     #F7916A;
        --success:     #4ADE80;
        --error:       #F87171;
        --code-bg:     #0A0A0C;
        --code-fg:     #A78BFA;
        --code-border: #2A2A40;
        --code-header: #141420;
      }
      #gas-copilot-panel[data-theme="light"] {
        --bg:          #F0F0F5;
        --surface:     #FFFFFF;
        --surface2:    #E8E8F0;
        --border:      #D0D0DC;
        --text:        #1A1A2E;
        --muted:       #7070A0;
        --accent:      #5B4BE8;
        --accent2:     #E8733A;
        --success:     #16A34A;
        --error:       #DC2626;
        --code-bg:     #1E1E2E;
        --code-fg:     #C4B5FD;
        --code-border: #3A3A5C;
        --code-header: #161625;
      }

      #gas-copilot-toggle {
        position: fixed; right: 0; top: 50%; transform: translateY(-50%);
        z-index: 999999; background: #7C6AF7; color: white; border: none;
        border-radius: 10px 0 0 10px; padding: 14px 10px; cursor: pointer;
        font-family: 'Syne', sans-serif; font-weight: 700; font-size: 11px;
        letter-spacing: 2px; writing-mode: vertical-rl; outline: none;
        box-shadow: -4px 0 24px rgba(124,106,247,0.45);
        transition: all 0.25s ease;
      }
      #gas-copilot-toggle:hover { padding-right: 14px; box-shadow: -4px 0 32px rgba(124,106,247,0.65); }

      #gas-copilot-panel {
        position: fixed; right: -460px; top: 0; width: 440px; height: 100vh;
        z-index: 999998; background: var(--bg); border-left: 1px solid var(--border);
        display: flex; flex-direction: column;
        transition: right 0.35s cubic-bezier(0.4,0,0.2,1);
        font-family: 'Syne', sans-serif; overflow: hidden;
        box-shadow: -8px 0 48px rgba(0,0,0,0.5);
      }
      #gas-copilot-panel.open { right: 0; }

      /* Header */
      .cop-header {
        padding: 14px 16px 12px; background: var(--surface);
        border-bottom: 1px solid var(--border); flex-shrink: 0;
      }
      .cop-header-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
      .cop-logo { display: flex; align-items: center; gap: 10px; }
      .cop-logo-icon {
        width: 30px; height: 30px;
        background: linear-gradient(135deg, var(--accent), var(--accent2));
        border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 15px;
      }
      .cop-logo-text { font-size: 14px; font-weight: 800; color: var(--text); }
      .cop-logo-sub  { font-size: 9px; color: var(--muted); letter-spacing: 1px; text-transform: uppercase; }
      .cop-header-actions { display: flex; align-items: center; gap: 6px; }

      /* Theme toggle pill */
      .cop-theme-pill {
        display: flex; align-items: center;
        background: var(--surface2); border: 1px solid var(--border);
        border-radius: 20px; padding: 3px; gap: 2px;
        transition: border-color 0.2s;
      }
      .cop-theme-pill:hover { border-color: var(--accent); }
      .cop-theme-btn {
        width: 26px; height: 22px; border-radius: 14px; border: none;
        background: transparent; cursor: pointer; font-size: 13px;
        display: flex; align-items: center; justify-content: center;
        transition: background 0.2s; color: var(--muted);
      }
      .cop-theme-btn.active { background: var(--accent); color: white; }

      .cop-close {
        background: var(--surface2); border: 1px solid var(--border);
        color: var(--muted); width: 26px; height: 26px; border-radius: 6px;
        cursor: pointer; font-size: 13px; display: flex; align-items: center;
        justify-content: center; transition: all 0.15s;
      }
      .cop-close:hover { color: var(--text); border-color: var(--accent); }

      /* Model selector */
      .cop-model-selector { display: flex; gap: 5px; }
      .cop-model-btn {
        flex: 1; padding: 7px 4px; border-radius: 7px;
        border: 1px solid var(--border); background: var(--bg);
        color: var(--muted); cursor: pointer; font-family: 'Syne', sans-serif;
        font-size: 11px; font-weight: 600; transition: all 0.2s; text-align: center;
      }
      .cop-model-btn:hover { border-color: var(--accent); color: var(--text); }
      .cop-model-btn.active {
        border-color: var(--model-color, var(--accent)); color: var(--text);
        background: color-mix(in srgb, var(--model-color, var(--accent)) 12%, transparent);
      }
      .cop-model-dot {
        display: inline-block; width: 6px; height: 6px; border-radius: 50%;
        background: var(--model-color, var(--muted)); margin-right: 4px; vertical-align: middle;
      }

      /* Messages */
      .cop-messages {
        flex: 1; overflow-y: auto; padding: 14px;
        display: flex; flex-direction: column; gap: 14px;
        scrollbar-width: thin; scrollbar-color: var(--border) transparent;
      }
      .cop-messages::-webkit-scrollbar { width: 3px; }
      .cop-messages::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

      .cop-welcome { text-align: center; padding: 28px 16px; color: var(--muted); }
      .cop-welcome-icon { font-size: 36px; margin-bottom: 10px; display: block; }
      .cop-welcome h3 { font-size: 15px; font-weight: 700; color: var(--text); margin: 0 0 6px; }
      .cop-welcome p  { font-size: 12px; line-height: 1.65; margin: 0; }

      /* Quick chips */
      .cop-templates {
        display: flex; flex-wrap: wrap; gap: 5px;
        padding: 0 14px 10px; flex-shrink: 0;
        border-bottom: 1px solid var(--border);
      }
      .cop-chip {
        padding: 4px 10px; border-radius: 20px;
        border: 1px solid var(--border); background: var(--surface2);
        color: var(--muted); font-family: 'Syne', sans-serif;
        font-size: 11px; font-weight: 600; cursor: pointer;
        transition: all 0.15s; white-space: nowrap;
      }
      .cop-chip:hover {
        border-color: var(--accent); color: var(--text);
        background: color-mix(in srgb, var(--accent) 10%, transparent);
      }

      /* Message row */
      .cop-msg { display: flex; flex-direction: column; gap: 5px; animation: msgIn 0.22s ease; }
      @keyframes msgIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }

      .cop-msg-meta {
        display: flex; align-items: center; gap: 6px;
        font-size: 10px; color: var(--muted); font-weight: 600;
        letter-spacing: 0.5px; text-transform: uppercase;
      }
      .cop-msg-avatar {
        width: 18px; height: 18px; border-radius: 4px;
        display: flex; align-items: center; justify-content: center;
        font-size: 8px; font-weight: 800;
      }
      .cop-msg.user      .cop-msg-avatar { background: var(--accent); color: white; }
      .cop-msg.assistant .cop-msg-avatar { background: var(--surface2); color: var(--accent); border: 1px solid var(--border); }

      /* Content wrapper holds multiple blocks */
      .cop-msg-content { display: flex; flex-direction: column; gap: 6px; }

      /* ── Plain text block ── */
      .cop-text-block {
        padding: 10px 13px; border-radius: 9px;
        font-size: 13px; line-height: 1.7; color: var(--text);
      }
      .cop-msg.user      .cop-text-block {
        background: color-mix(in srgb, var(--accent) 12%, transparent);
        border: 1px solid color-mix(in srgb, var(--accent) 28%, transparent);
        margin-left: 22px;
      }
      .cop-msg.assistant .cop-text-block { background: var(--surface); border: 1px solid var(--border); }
      .cop-msg.error     .cop-text-block {
        background: color-mix(in srgb, var(--error) 10%, transparent);
        border: 1px solid color-mix(in srgb, var(--error) 30%, transparent);
        color: var(--error);
      }
      .cop-text-block code {
        font-family: 'JetBrains Mono', monospace; font-size: 11px;
        background: color-mix(in srgb, var(--accent) 14%, transparent);
        color: var(--accent); padding: 1px 5px; border-radius: 3px;
      }
      .cop-text-block strong { color: var(--text); font-weight: 700; }
      .cop-text-block em    { font-style: italic; }

      /* ── Code block ── */
      .cop-code-block {
        border-radius: 9px; border: 1px solid var(--code-border); overflow: hidden;
      }
      .cop-code-header {
        display: flex; align-items: center; justify-content: space-between;
        padding: 7px 12px; background: var(--code-header);
        border-bottom: 1px solid var(--code-border);
      }
      .cop-code-lang {
        font-family: 'JetBrains Mono', monospace; font-size: 10px; font-weight: 700;
        color: var(--code-fg); letter-spacing: 1px; text-transform: uppercase;
      }
      .cop-code-actions { display: flex; gap: 5px; }

      .cop-code-btn {
        padding: 3px 10px; border-radius: 5px;
        font-family: 'Syne', sans-serif; font-size: 10px; font-weight: 700;
        cursor: pointer; transition: all 0.15s; border: 1px solid;
        display: flex; align-items: center; gap: 3px;
        white-space: nowrap;
      }
      .cop-copy-btn {
        background: color-mix(in srgb, var(--accent) 12%, transparent);
        border-color: color-mix(in srgb, var(--accent) 35%, transparent);
        color: var(--accent);
      }
      .cop-copy-btn:hover { background: color-mix(in srgb, var(--accent) 22%, transparent); }

      .cop-code-btn.done {
        background: color-mix(in srgb, var(--success) 15%, transparent);
        border-color: var(--success); color: var(--success);
      }

      pre.cop-code-pre {
        margin: 0; padding: 13px 14px; overflow-x: auto;
        background: var(--code-bg);
        font-family: 'JetBrains Mono', monospace;
        font-size: 12px; line-height: 1.6; color: var(--code-fg);
      }
      pre.cop-code-pre::-webkit-scrollbar { height: 4px; }
      pre.cop-code-pre::-webkit-scrollbar-thumb { background: var(--code-border); border-radius: 2px; }

      /* Loading */
      .cop-loading {
        display: flex; align-items: center; gap: 10px; padding: 10px 13px;
        background: var(--surface); border: 1px solid var(--border);
        border-radius: 9px; color: var(--muted); font-size: 12px;
      }
      .cop-dots { display: flex; gap: 4px; }
      .cop-dots span {
        width: 6px; height: 6px; border-radius: 50%; background: var(--accent);
        animation: bounce 1.2s infinite ease-in-out;
      }
      .cop-dots span:nth-child(2) { animation-delay: .2s; }
      .cop-dots span:nth-child(3) { animation-delay: .4s; }
      @keyframes bounce { 0%,80%,100%{transform:scale(.6);opacity:.4} 40%{transform:scale(1);opacity:1} }

      /* Input */
      .cop-input-area {
        padding: 12px 14px; background: var(--surface);
        border-top: 1px solid var(--border); flex-shrink: 0;
      }
      .cop-context-row {
        display: flex; align-items: center; gap: 8px;
        padding: 6px 10px; background: var(--surface2);
        border-radius: 7px; margin-bottom: 8px;
        cursor: pointer; border: 1px solid var(--border); transition: border-color 0.2s;
      }
      .cop-context-row:hover { border-color: var(--accent); }
      .cop-context-row input[type=checkbox] { accent-color: var(--accent); width: 13px; height: 13px; }
      .cop-context-label { font-size: 11px; color: var(--muted); font-weight: 600; }
      .cop-context-label span { color: var(--success); }

      .cop-input-row { display: flex; gap: 7px; align-items: flex-end; }
      .cop-textarea {
        flex: 1; background: var(--bg); border: 1px solid var(--border);
        color: var(--text); border-radius: 9px; padding: 9px 11px;
        font-family: 'Syne', sans-serif; font-size: 13px; resize: none;
        min-height: 40px; max-height: 110px; overflow-y: auto; outline: none;
        transition: border-color 0.2s; line-height: 1.5;
      }
      .cop-textarea:focus { border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent); }
      .cop-textarea::placeholder { color: var(--muted); }

      .cop-send {
        width: 40px; height: 40px; border-radius: 9px; background: var(--accent);
        border: none; color: white; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        font-size: 17px; transition: all 0.2s; flex-shrink: 0;
      }
      .cop-send:hover { opacity: .85; transform: scale(1.05); }
      .cop-send:active { transform: scale(.95); }
      .cop-send:disabled { background: var(--surface2); color: var(--muted); cursor: not-allowed; transform: none; }

      .cop-input-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 7px; }
      .cop-context-info {
        margin-left: auto; font-size: 12px; color: var(--muted);
        cursor: help;
      }

      .cop-hint { font-size: 10px; color: var(--muted); }
      .cop-clear { font-size: 10px; color: var(--muted); background: none; border: none; cursor: pointer; font-family: 'Syne', sans-serif; transition: color .15s; }
      .cop-clear:hover { color: var(--error); }
    `;
    document.head.appendChild(style);
  }

  // ─── Build Panel ───────────────────────────────────────────
  function buildPanel() {
    // Floating tab
    const toggle = document.createElement('button');
    toggle.id = 'gas-copilot-toggle';
    toggle.textContent = 'AI COPILOT';
    toggle.onclick = () => togglePanel();
    document.body.appendChild(toggle);

    // Panel
    const panel = document.createElement('div');
    panel.id = 'gas-copilot-panel';
    panel.setAttribute('data-theme', 'dark');
    panel.innerHTML = `
      <div class="cop-header">
        <div class="cop-header-top">
          <div class="cop-logo">
            <div class="cop-logo-icon">⚡</div>
            <div>
              <div class="cop-logo-text">GAS Copilot</div>
              <div class="cop-logo-sub">Multi-Model AI</div>
            </div>
          </div>
          <div class="cop-header-actions">
            <div class="cop-theme-pill" id="theme-toggle">
              <button class="cop-theme-btn active" data-theme="dark" title="Dark mode">🌙</button>
              <button class="cop-theme-btn" data-theme="light" title="Light mode">☀️</button>
            </div>
            <button class="cop-close" id="copilot-close" title="Close">✕</button>
          </div>
        </div>
        <div class="cop-model-selector" id="model-selector">
          ${Object.entries(MODEL_CONFIG).map(([key, cfg]) => `
            <button class="cop-model-btn ${key === currentModel ? 'active' : ''}"
              data-model="${key}" style="--model-color:${cfg.color}">
              <span class="cop-model-dot" style="background:${cfg.color}"></span>${cfg.label}
            </button>`).join('')}
        </div>
      </div>

      <div class="cop-messages" id="copilot-messages">
        <div class="cop-welcome">
          <span class="cop-welcome-icon">⚡</span>
          <h3>Your AI Apps Script Copilot</h3>
          <p>
            Ask about your script or tap a quick action.<br>
            Code responses are <strong>separated</strong> from explanations<br>
            with a one-click <strong>Copy</strong> button on every block.
          </p>
        </div>
      </div>

      <div class="cop-templates" id="copilot-templates">
        ${PROMPT_TEMPLATES.map(t =>
          `<button class="cop-chip" data-prompt="${t.prompt}">${t.label}</button>`).join('')}
      </div>

      <div class="cop-input-area">
        <label class="cop-context-row" title="When checked, your current script code is automatically sent to the AI with every message. This lets the AI understand your existing code and give you accurate, relevant answers. Uncheck if you want to ask general questions without sharing your code.">
          <input type="checkbox" id="include-context" checked>
          <span class="cop-context-label">Send script context <span>(recommended)</span></span>
          <span class="cop-context-info">ⓘ</span>
        </label>
        <div class="cop-input-row">
          <textarea class="cop-textarea" id="copilot-input"
            placeholder="Ask anything about your Apps Script..." rows="1"></textarea>
          <button class="cop-send" id="copilot-send">↑</button>
        </div>
        <div class="cop-input-footer">
          <span class="cop-hint">Enter to send · Shift+Enter for new line</span>
          <button class="cop-clear" id="copilot-clear">Clear chat</button>
        </div>
      </div>
    `;
    document.body.appendChild(panel);
    attachEvents();
  }

  // ─── Attach events ─────────────────────────────────────────
  function attachEvents() {
    document.getElementById('copilot-close').onclick  = () => togglePanel(false);
    document.getElementById('copilot-clear').onclick  = clearChat;
    document.getElementById('copilot-send').onclick   = sendMessage;

    // Theme pill
    document.getElementById('theme-toggle').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme]');
      if (!btn) return;
      const theme = btn.dataset.theme;
      document.getElementById('gas-copilot-panel').setAttribute('data-theme', theme);
      document.querySelectorAll('.cop-theme-btn').forEach(b =>
        b.classList.toggle('active', b.dataset.theme === theme));
    });

    // Model switcher
    document.getElementById('model-selector').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-model]');
      if (!btn) return;
      currentModel = btn.dataset.model;
      document.querySelectorAll('.cop-model-btn').forEach(b =>
        b.classList.toggle('active', b.dataset.model === currentModel));
    });

    // Quick chips
    document.getElementById('copilot-templates').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-prompt]');
      if (!chip) return;
      document.getElementById('copilot-input').value = chip.dataset.prompt;
      sendMessage();
    });

    // Textarea auto-resize + Enter key
    const ta = document.getElementById('copilot-input');
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    });
    ta.addEventListener('input', () => {
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight, 110) + 'px';
    });
  }

  // ─── Toggle panel ──────────────────────────────────────────
  function togglePanel(force) {
    isOpen = force !== undefined ? force : !isOpen;
    document.getElementById('gas-copilot-panel').classList.toggle('open', isOpen);
    document.getElementById('gas-copilot-toggle').style.right = isOpen ? '440px' : '0';
  }

  // ─── Read code from editor ─────────────────────────────────
  function getEditorCode() {
    try {
      for (const sel of ['.view-lines .view-line', '.ace_line', '.CodeMirror-line']) {
        const lines = document.querySelectorAll(sel);
        if (lines.length) return Array.from(lines).map(l => l.textContent).join('\n').trim();
      }
    } catch (_) {}
    return null;
  }

  // ─── Send message to AI ────────────────────────────────────
  async function sendMessage() {
    const ta = document.getElementById('copilot-input');
    const userText = ta.value.trim();
    if (!userText || isLoading) return;

    ta.value = '';
    ta.style.height = 'auto';

    const code = document.getElementById('include-context').checked ? getEditorCode() : null;

    const systemPrompt = `You are an expert Google Apps Script developer and assistant.
Help users write, debug, optimize, and understand Google Apps Script code.
Be concise, practical, and always provide complete working code.
Wrap ALL code in \`\`\`javascript ... \`\`\` code blocks, even short snippets.
${code ? `\n## User's Current Script:\n\`\`\`javascript\n${code.substring(0, 4000)}\n\`\`\`` : ''}`;

    appendMessage('user', userText);
    conversationHistory.push({ role: 'user', content: userText });

    const loadEl = showLoading();
    isLoading = true;
    document.getElementById('copilot-send').disabled = true;

    try {
      const keys = await new Promise(r => chrome.runtime.sendMessage({ type: 'GET_KEYS' }, r));
      const keyMap = { claude: keys.anthropicKey, gpt4: keys.openaiKey, gemini: keys.geminiKey };

      const result = await new Promise((resolve, reject) => {
        chrome.runtime.sendMessage({
          type: 'FETCH_AI',
          payload: { model: currentModel, systemPrompt, messages: conversationHistory, apiKey: keyMap[currentModel] }
        }, (res) => res.success ? resolve(res.data) : reject(new Error(res.error)));
      });

      loadEl.remove();
      conversationHistory.push({ role: 'assistant', content: result });
      appendMessage('assistant', result);

    } catch (err) {
      loadEl.remove();
      appendMessage('assistant', err.message, true);
    } finally {
      isLoading = false;
      document.getElementById('copilot-send').disabled = false;
    }
  }

  // ─── Parse text into blocks of { type, content, lang } ────
  function parseBlocks(text) {
    const blocks = [];
    const RE = /```(\w*)\n?([\s\S]*?)```/g;
    let last = 0, m;

    while ((m = RE.exec(text)) !== null) {
      const before = text.slice(last, m.index).trim();
      if (before) blocks.push({ type: 'text', content: before });
      blocks.push({ type: 'code', lang: m[1] || 'javascript', content: m[2].trim() });
      last = m.index + m[0].length;
    }

    const after = text.slice(last).trim();
    if (after) blocks.push({ type: 'text', content: after });
    if (!blocks.length) blocks.push({ type: 'text', content: text });
    return blocks;
  }

  // ─── Format plain text safely ──────────────────────────────
  function formatText(raw) {
    return raw
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/`([^`\n]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  }

  // ─── Append message to chat ────────────────────────────────
  function appendMessage(role, text, isError = false) {
    const container = document.getElementById('copilot-messages');
    container.querySelector('.cop-welcome')?.remove();

    const cfg = MODEL_CONFIG[currentModel];
    const wrap = document.createElement('div');
    wrap.className = `cop-msg ${role}${isError ? ' error' : ''}`;
    wrap.innerHTML = `
      <div class="cop-msg-meta">
        <div class="cop-msg-avatar">${role === 'user' ? 'YOU' : cfg.badge}</div>
        ${role === 'user' ? 'You' : cfg.label}
      </div>
      <div class="cop-msg-content"></div>`;

    const content = wrap.querySelector('.cop-msg-content');

    if (role === 'user' || isError) {
      const div = document.createElement('div');
      div.className = 'cop-text-block';
      div.innerHTML = formatText(text);
      content.appendChild(div);
    } else {
      // Split into text + code blocks
      parseBlocks(text).forEach(block => {
        if (block.type === 'text') {
          const div = document.createElement('div');
          div.className = 'cop-text-block';
          div.innerHTML = formatText(block.content);
          content.appendChild(div);
        } else {
          // ── Styled code block with Copy button only ──
          const codeWrap = document.createElement('div');
          codeWrap.className = 'cop-code-block';

          const header = document.createElement('div');
          header.className = 'cop-code-header';
          header.innerHTML = `
            <span class="cop-code-lang">${block.lang}</span>
            <div class="cop-code-actions">
              <button class="cop-code-btn cop-copy-btn">⎘ Copy</button>
            </div>`;

          const pre = document.createElement('pre');
          pre.className = 'cop-code-pre';
          pre.textContent = block.content;   // textContent prevents XSS

          codeWrap.appendChild(header);
          codeWrap.appendChild(pre);

          // Wire up Copy
          header.querySelector('.cop-copy-btn').addEventListener('click', function () {
            navigator.clipboard.writeText(block.content).then(() => {
              this.textContent = '✓ Copied!';
              this.classList.add('done');
              setTimeout(() => { this.textContent = '⎘ Copy'; this.classList.remove('done'); }, 1800);
            });
          });

          content.appendChild(codeWrap);
        }
      });
    }

    container.appendChild(wrap);
    container.scrollTop = container.scrollHeight;
  }

  // ─── Loading spinner ───────────────────────────────────────
  function showLoading() {
    const container = document.getElementById('copilot-messages');
    const el = document.createElement('div');
    el.className = 'cop-loading';
    el.innerHTML = `<div class="cop-dots"><span></span><span></span><span></span></div>
      <span>${MODEL_CONFIG[currentModel].label} is thinking...</span>`;
    container.appendChild(el);
    container.scrollTop = container.scrollHeight;
    return el;
  }

  // ─── Clear chat ────────────────────────────────────────────
  function clearChat() {
    conversationHistory = [];
    document.getElementById('copilot-messages').innerHTML = `
      <div class="cop-welcome">
        <span class="cop-welcome-icon">⚡</span>
        <h3>Chat cleared</h3>
        <p>Start a fresh conversation with your AI Copilot.</p>
      </div>`;
  }

  // ─── Init ──────────────────────────────────────────────────
  function init() {
    if (document.getElementById('gas-copilot-panel')) return;
    injectStyles();
    buildPanel();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    setTimeout(init, 1500);
  }
})();
