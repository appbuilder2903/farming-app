import type { AIModel } from "@/lib/api/groq";

export type ModelCategory = "chat" | "search";

export type AppModel = {
  id: AIModel;
  displayName: string;
  description: string;
  provider: "groq" | "openrouter" | "faq";
  category: ModelCategory[];
};

export const ALL_MODELS: AppModel[] = [
  {
    id: "llama-3.3-70b-versatile",
    displayName: "Groq Llama 3.3 70B",
    description: "Fast general-purpose reasoning for farming help",
    provider: "groq",
    category: ["chat"],
  },
  {
    id: "mixtral-8x7b-32768",
    displayName: "Groq Mixtral 8x7B",
    description: "Lightweight Groq model for faster responses",
    provider: "groq",
    category: ["chat"],
  },
  {
    id: "meta-llama/llama-4-scout",
    displayName: "OpenRouter Llama 4 Scout",
    description: "Balanced quality model via OpenRouter",
    provider: "openrouter",
    category: ["chat"],
  },
  {
    id: "perplexity/sonar-online",
    displayName: "Perplexity Sonar Online",
    description: "Live web-search style answers",
    provider: "openrouter",
    category: ["chat", "search"],
  },
  {
    id: "faq-mode",
    displayName: "Offline FAQ",
    description: "Fallback mode without external API keys",
    provider: "faq",
    category: ["chat"],
  },
];
