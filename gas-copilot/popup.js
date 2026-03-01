// popup.js — Settings page logic

document.addEventListener('DOMContentLoaded', () => {
  // Load saved keys
  chrome.storage.local.get(['anthropicKey', 'openaiKey', 'geminiKey'], (keys) => {
    if (keys.anthropicKey) {
      document.getElementById('anthropic-key').value = keys.anthropicKey;
      document.getElementById('status-anthropic').classList.add('set');
    }
    if (keys.openaiKey) {
      document.getElementById('openai-key').value = keys.openaiKey;
      document.getElementById('status-openai').classList.add('set');
    }
    if (keys.geminiKey) {
      document.getElementById('gemini-key').value = keys.geminiKey;
      document.getElementById('status-gemini').classList.add('set');
    }
  });

  // Toggle password visibility
  document.querySelectorAll('.toggle-vis').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      input.type = input.type === 'password' ? 'text' : 'password';
      btn.textContent = input.type === 'password' ? '👁' : '🙈';
    });
  });

  // Live status dots
  ['anthropic-key', 'openai-key', 'gemini-key'].forEach(id => {
    const input = document.getElementById(id);
    const statusId = 'status-' + id.replace('-key', '');
    input.addEventListener('input', () => {
      document.getElementById(statusId).classList.toggle('set', input.value.length > 10);
    });
  });

  // Save keys
  document.getElementById('save-btn').addEventListener('click', () => {
    const anthropicKey = document.getElementById('anthropic-key').value.trim();
    const openaiKey = document.getElementById('openai-key').value.trim();
    const geminiKey = document.getElementById('gemini-key').value.trim();

    if (!anthropicKey && !openaiKey && !geminiKey) {
      showStatus('Please enter at least one API key.', 'error');
      return;
    }

    chrome.runtime.sendMessage({
      type: 'SAVE_KEYS',
      payload: { anthropicKey, openaiKey, geminiKey }
    }, (response) => {
      if (response.success) {
        showStatus('✓ Keys saved securely!', 'success');
      } else {
        showStatus('Failed to save keys. Try again.', 'error');
      }
    });
  });

  function showStatus(message, type) {
    const bar = document.getElementById('status-bar');
    bar.textContent = message;
    bar.className = `status-bar ${type}`;
    setTimeout(() => bar.className = 'status-bar', 3000);
  }
});
