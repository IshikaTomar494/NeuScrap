// 🌍 Language Detection
function detectLanguage(text) {
  const langGuess = {
    en: ['hello', 'hi', 'thanks'],
    hi: ['नमस्ते', 'धन्यवाद', 'कैसे', 'namaste']
  };

  text = text.toLowerCase();

  for (const [lang, words] of Object.entries(langGuess)) {
    for (const word of words) {
      if (text.includes(word)) return lang;
    }
  }

  return 'en';
}

// 🧠 Chat State
let chatState = {
  step: 'greeting',
  symptom: '',
  brand: '',
  language: 'en'
};

// 💡 Suggestions
const suggestions = {
  greeting: ["Hi", "Hello", "Hey"],
  symptom: [
    "My phone is not charging",
    "Laptop keeps crashing",
    "Screen is flickering"
  ],
  brand: ["Apple", "Samsung", "Dell", "HP", "Lenovo"],
  done: ["Thank you", "Another issue"]
};

// ⏱ Time
function getCurrentTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// 🧠 Prompt Generator
function generatePrompt() {
  return `
You are an AI assistant for electronic repair.

Problem: ${chatState.symptom}
Brand: ${chatState.brand}

Give:
1. Diagnosis
2. Steps to fix
3. Can it be reused?
4. Eco-friendly advice

Keep it simple.
`;
}

// 🚀 MAIN FUNCTION
async function askAI(selectedSuggestion = null) {
  const input = document.getElementById('question');
  const chatbox = document.getElementById('chatbox');

  let question = selectedSuggestion ?? input.value.trim();
  if (!question) return;

  if (chatState.step === 'greeting') {
    chatState.language = detectLanguage(question);
  }

  // USER MESSAGE
  const userBubble = document.createElement('div');
  userBubble.className = 'chat-message user';
  userBubble.innerHTML = `<div>${question}</div><small>${getCurrentTime()}</small>`;
  chatbox.appendChild(userBubble);

  input.value = '';

  // BOT LOADING
  const botBubble = document.createElement('div');
  botBubble.className = 'chat-message bot';
  botBubble.innerHTML = `<div>Thinking...</div>`;
  chatbox.appendChild(botBubble);

  chatbox.scrollTop = chatbox.scrollHeight;

  let prompt = "";

  if (chatState.step === 'greeting') {
    chatState.step = 'symptom';
    prompt = "Greet the user and ask what problem they are facing.";

  } else if (chatState.step === 'symptom') {
    chatState.symptom = question;
    chatState.step = 'brand';
    prompt = `User issue: ${question}. Ask for device brand.`;

  } else if (chatState.step === 'brand') {
    chatState.brand = question;
    chatState.step = 'done';
    prompt = generatePrompt();

  } else {
    prompt = question;
  }

  try {
    // 🔥 PUTER AI CALL (NO API KEY)
    const response = await puter.ai.chat(prompt);

    let answer = response || "No response.";

    botBubble.innerHTML = `<div>${answer}</div><small>${getCurrentTime()}</small>`;

    // Suggestions
    const currentSuggestions = suggestions[chatState.step] || [];

    if (currentSuggestions.length > 0) {
      const container = document.createElement('div');

      currentSuggestions.forEach(s => {
        const btn = document.createElement('button');
        btn.innerText = s;
        btn.onclick = () => askAI(s);
        container.appendChild(btn);
      });

      botBubble.appendChild(container);
    }

    chatbox.scrollTop = chatbox.scrollHeight;

  } catch (err) {
    botBubble.innerHTML = `<div>Error: ${err.message}</div>`;
  }
}

// INIT
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('chat-form').addEventListener('submit', e => {
    e.preventDefault();
    askAI();
  });
});