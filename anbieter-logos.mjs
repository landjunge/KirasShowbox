// 20 KI-Anbieter als eigene, stark vereinfachte Nachzeichnungen (Strichgrafik, 100 x 100).
// Das sind keine offiziellen Logos. Marken und Zeichen gehören ihren Inhabern.

export const EFFECTS = ["zeichnen", "pulsieren", "kreisen", "abtasten", "drehen", "schweben"];

const p = d => ({ t: "path", d });
const c = (cx, cy, r) => ({ t: "circle", cx, cy, r });
const r = (x, y, w, h, rx = 0) => ({ t: "rect", x, y, w, h, rx });
const petal = angle => ({ t: "path", d: "M50 50 C40 38 42 20 50 14 C58 20 60 38 50 50", rotate: angle });

export const PROVIDERS = [
  { id: "anthropic", name: "Anthropic", shapes: [p("M22 82 L50 18 L78 82"), p("M34 60 H66")] },
  { id: "openai", name: "OpenAI", shapes: [0, 60, 120, 180, 240, 300].map(petal) },
  { id: "google-gemini", name: "Google Gemini", shapes: [p("M50 10 C54 36 64 46 90 50 C64 54 54 64 50 90 C46 64 36 54 10 50 C36 46 46 36 50 10 Z")] },
  { id: "meta", name: "Meta Llama", shapes: [p("M50 50 C38 30 14 30 14 50 C14 70 38 70 50 50 C62 30 86 30 86 50 C86 70 62 70 50 50 Z")] },
  { id: "mistral", name: "Mistral", shapes: [p("M20 80 V22 L50 52 L80 22 V80"), r(14, 84, 12, 6), r(74, 84, 12, 6)] },
  { id: "xai", name: "xAI Grok", shapes: [p("M24 24 L76 76"), p("M76 24 L58 42"), p("M42 58 L24 76")] },
  { id: "deepseek", name: "DeepSeek", shapes: [p("M16 56 C20 36 44 28 64 36 C76 40 84 50 84 50 C78 50 74 54 70 58 C58 70 30 72 16 56 Z"), c(64, 46, 3), p("M84 50 L92 40")] },
  { id: "qwen", name: "Qwen", shapes: [c(50, 48, 28), p("M62 62 L82 82"), p("M36 48 H64")] },
  { id: "cohere", name: "Cohere", shapes: [c(38, 42, 16), c(62, 42, 16), c(50, 62, 16)] },
  { id: "perplexity", name: "Perplexity", shapes: [p("M50 12 V88"), p("M18 30 L82 70"), p("M82 30 L18 70"), p("M30 22 L50 40 L70 22")] },
  { id: "huggingface", name: "Hugging Face", shapes: [c(50, 50, 32), c(40, 44, 3), c(60, 44, 3), p("M36 60 C44 72 56 72 64 60")] },
  { id: "stability", name: "Stability AI", shapes: [p("M20 62 C34 26 66 70 80 34"), p("M20 80 C34 44 66 88 80 52")] },
  { id: "copilot", name: "Microsoft Copilot", shapes: [r(20, 20, 28, 28, 10), r(52, 20, 28, 28, 10), r(20, 52, 28, 28, 10), r(52, 52, 28, 28, 10)] },
  { id: "bedrock", name: "Amazon Bedrock", shapes: [p("M14 40 L50 20 L86 40 L50 60 Z"), p("M14 56 L50 76 L86 56"), p("M14 70 L50 90 L86 70")] },
  { id: "nvidia", name: "NVIDIA", shapes: [p("M10 50 C28 24 72 24 90 50 C72 76 28 76 10 50 Z"), c(50, 50, 12)] },
  { id: "ollama", name: "Ollama", shapes: [p("M30 82 V50 C30 34 38 28 50 28 C62 28 70 34 70 50 V82 Z"), p("M34 34 L32 14 L44 28"), p("M66 34 L68 14 L56 28"), c(42, 52, 2.5), c(58, 52, 2.5)] },
  { id: "openrouter", name: "OpenRouter", shapes: [p("M16 62 H40 C56 62 56 38 72 38 H84"), p("M76 30 L84 38 L76 46"), p("M16 38 H40 C56 38 56 62 72 62 H84"), p("M76 54 L84 62 L76 70")] },
  { id: "groq", name: "Groq", shapes: [c(50, 50, 32), p("M62 44 C58 36 40 34 36 50 C34 64 52 70 62 58 V52 H50")] },
  { id: "together", name: "Together AI", shapes: [c(38, 50, 22), c(62, 50, 22)] },
  { id: "kimi", name: "Moonshot Kimi", shapes: [p("M64 18 C36 22 26 56 42 76 C54 90 76 84 84 72 C58 76 46 52 64 18 Z"), c(72, 30, 4)] },
].map((provider, index) => ({
  ...provider,
  hue: (index * 18 + 200) % 360,
  effect: EFFECTS[index % EFFECTS.length],
}));
