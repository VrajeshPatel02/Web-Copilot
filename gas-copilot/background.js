// background.js — Service Worker
// Handles secure API key storage and cross-origin fetch requests

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'FETCH_AI') {
    handleAIFetch(message.payload)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true; // Keep message channel open for async response
  }

  if (message.type === 'GET_KEYS') {
    chrome.storage.local.get(['anthropicKey', 'openaiKey', 'geminiKey'], (keys) => {
      sendResponse(keys);
    });
    return true;
  }

  if (message.type === 'SAVE_KEYS') {
    chrome.storage.local.set(message.payload, () => {
      sendResponse({ success: true });
    });
    return true;
  }
});

async function handleAIFetch({ model, systemPrompt, messages, apiKey }) {
  switch (model) {
    case 'claude':
      return await callClaude(systemPrompt, messages, apiKey);
    case 'gpt4':
      return await callOpenAI(systemPrompt, messages, apiKey);
    case 'gemini':
      return await callGemini(systemPrompt, messages, apiKey);
    default:
      throw new Error('Unknown model: ' + model);
  }
}

async function callClaude(systemPrompt, messages, apiKey) {
  if (!apiKey) throw new Error('Anthropic API key not set. Please configure it in the extension settings.');

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      system: systemPrompt,
      messages: messages
    })
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || `Claude API error: ${response.status}`);
  }

  const data = await response.json();
  return data.content[0].text;
}

async function callOpenAI(systemPrompt, messages, apiKey) {
  if (!apiKey) throw new Error('OpenAI API key not set. Please configure it in the extension settings.');

  const formattedMessages = [
    { role: 'system', content: systemPrompt },
    ...messages
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: formattedMessages,
      max_tokens: 2048
    })
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || `OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

async function callGemini(systemPrompt, messages, apiKey) {
  if (!apiKey) throw new Error('Gemini API key not set. Configure it in extension settings.');

  // Use gemini-2.5-flash-lite — best Free Tier model in 2026
  const MODEL_NAME = "gemini-2.5-flash-lite";
  const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${apiKey}`;

  // Build conversation history (no manual system message injection needed)
  const contents = messages.map(m => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }]
  }));

  const payload = {
    contents,
    // Use dedicated system_instruction parameter (correct Gemini API approach)
    system_instruction: {
      parts: [{ text: systemPrompt }]
    },
    generationConfig: {
      maxOutputTokens: 2048,
      temperature: 0.7
    }
  };

  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const err = await response.json();
    // Specific 429 handling for Free Tier rate limits
    if (response.status === 429) {
      throw new Error("Free Tier rate limit reached. Please wait a minute before trying again.");
    }
    throw new Error(err.error?.message || `Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
}
