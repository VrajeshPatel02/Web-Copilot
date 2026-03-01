# ⚡ GAS Copilot — Multi-Model AI for Google Apps Script

A powerful Chrome Extension that injects a sleek AI Copilot sidebar into the Google Apps Script editor. Switch between **Claude (Anthropic)**, **GPT-4o (OpenAI)**, and **Gemini 1.5 Pro (Google)** on the fly.

---

## ✨ Features

- 🤖 **3 AI Models** — Claude Sonnet, GPT-4o, Gemini 1.5 Pro
- ⚡ **Script Context Aware** — Automatically sends your current code to the AI
- 🎯 **Quick Action Chips** — Explain, Fix Bug, Optimize, Add Comments, Write Tests, Generate Docs
- 📋 **Copy Code Buttons** — Every code block has a 1-click copy button
- 💬 **Conversation History** — Multi-turn chat remembers context
- 🔐 **Secure Key Storage** — API keys stored locally in Chrome, never shared
- 🎨 **Beautiful Dark UI** — Designed to match the Apps Script editor aesthetic

---

## 🚀 Installation

### Step 1: Download / Clone
Download or unzip this folder to your computer.

### Step 2: Load in Chrome
1. Open Chrome and go to `chrome://extensions`
2. Enable **Developer Mode** (toggle in top-right corner)
3. Click **"Load unpacked"**
4. Select this `gas-copilot` folder

### Step 3: Add API Keys
1. Click the extension icon (⚡) in your Chrome toolbar
2. Enter your API keys for the models you want to use:
   - **Anthropic (Claude):** https://console.anthropic.com/keys
   - **OpenAI (GPT-4o):** https://platform.openai.com/api-keys
   - **Google (Gemini):** https://aistudio.google.com/app/apikey
3. Click **"Save API Keys"**

### Step 4: Use It!
1. Open any project at https://script.google.com
2. Look for the **"AI COPILOT"** tab on the right edge of your screen
3. Click it to open the sidebar
4. Start chatting!

---

## 💡 Usage Tips

| Action | How |
|--------|-----|
| Open/Close sidebar | Click the **AI COPILOT** tab on the right edge |
| Switch models | Click **Claude / GPT-4o / Gemini** buttons at the top |
| Send a message | Type and press **Enter** |
| New line in message | **Shift + Enter** |
| Use quick actions | Click any chip (Explain, Fix Bug, etc.) |
| Include your code | Leave "Include script context" checked (default) |
| Copy AI code | Click **Copy** button on any code block |
| Clear history | Click **Clear chat** at the bottom |

---

## 📁 File Structure

```
gas-copilot/
├── manifest.json       ← Extension configuration
├── background.js       ← Service worker (API calls, key storage)
├── content.js          ← Sidebar UI injected into Apps Script
├── popup.html          ← Settings page (API keys)
├── popup.js            ← Settings logic
├── icon16.png          ← Extension icons
├── icon48.png
└── icon128.png
```

---

## 🔒 Security & Privacy

- API keys are stored **only in your local Chrome storage** (`chrome.storage.local`)
- Keys are **never sent to any third-party server** — only directly to the respective AI APIs
- Your code is sent to the AI API you choose when "Include script context" is enabled
- You can disable context sending by unchecking the toggle

---

## 🛠 Troubleshooting

**Sidebar doesn't appear?**
- Refresh the Apps Script page after installing the extension
- Make sure you're on `script.google.com`

**API errors?**
- Check your API key is correct and has sufficient credits
- Ensure the key has proper permissions for the model

**Code not being read?**
- The extension uses multiple selectors to read the Monaco editor — if it fails, try scrolling through your code and retrying

---

## 📝 Customization

To add more quick action prompts, edit the `PROMPT_TEMPLATES` array in `content.js`:

```javascript
const PROMPT_TEMPLATES = [
  { label: '🔍 Explain Code', prompt: 'Explain what this script does...' },
  // Add your own here!
  { label: '🔄 Refactor', prompt: 'Refactor this code to be cleaner...' },
];
```
