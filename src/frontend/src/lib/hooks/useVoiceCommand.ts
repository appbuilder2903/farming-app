import { useNavigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { useVoiceSearch } from "./useVoiceSearch";

interface VoiceCommandState {
  isListening: boolean;
  startListening: () => void;
  stopListening: () => void;
  lastCommand: string | null;
  isSupported: boolean;
}

type RouteKeyword = {
  keywords: string[];
  route: string;
};

const COMMAND_MAP: RouteKeyword[] = [
  {
    keywords: [
      "crop",
      "फसल",
      "बीमारी",
      "leaf",
      "रोग",
      "plant",
      "disease",
      "pest",
      "कीड़ा",
    ],
    route: "/crop-disease",
  },
  {
    keywords: [
      "price",
      "मंडी",
      "भाव",
      "rate",
      "दाम",
      "mandi",
      "market",
      "बाजार",
      "sell",
      "बेचना",
    ],
    route: "/mandi-prices",
  },
  {
    keywords: [
      "weather",
      "मौसम",
      "rain",
      "बारिश",
      "temperature",
      "तापमान",
      "forecast",
      "irrigation",
      "सिंचाई",
    ],
    route: "/weather",
  },
  {
    keywords: [
      "machine",
      "ट्रैक्टर",
      "tractor",
      "किराए",
      "rent",
      "rental",
      "tool",
      "equipment",
      "यंत्र",
    ],
    route: "/tool-rental",
  },
  {
    keywords: [
      "help",
      "मदद",
      "chat",
      "बात",
      "ask",
      "पूछना",
      "question",
      "सवाल",
      "chatbot",
      "assistant",
    ],
    route: "/chatbot",
  },
  {
    keywords: [
      "news",
      "खबर",
      "scheme",
      "योजना",
      "government",
      "सरकार",
      "update",
      "ताजा",
    ],
    route: "/news",
  },
  {
    keywords: [
      "satellite",
      "उपग्रह",
      "ndvi",
      "field",
      "खेत",
      "soil",
      "मिट्टी",
      "health",
    ],
    route: "/satellite",
  },
  {
    keywords: [
      "recommend",
      "सिफारिश",
      "suggest",
      "which crop",
      "कौन सी फसल",
      "advice",
    ],
    route: "/crop-recommendation",
  },
];

function matchRoute(transcript: string): string | null {
  const lower = transcript.toLowerCase();
  for (const { keywords, route } of COMMAND_MAP) {
    for (const kw of keywords) {
      if (lower.includes(kw.toLowerCase())) {
        return route;
      }
    }
  }
  return null;
}

export function useVoiceCommand(): VoiceCommandState {
  const navigate = useNavigate();
  const [lastCommand, setLastCommand] = useState<string | null>(null);

  const handleResult = useCallback(
    (transcript: string) => {
      setLastCommand(transcript);
      const route = matchRoute(transcript);
      if (route) {
        void navigate({ to: route });
      }
    },
    [navigate],
  );

  const { isListening, startListening, stopListening, isSupported } =
    useVoiceSearch({
      onResult: handleResult,
    });

  return {
    isListening,
    startListening,
    stopListening,
    lastCommand,
    isSupported,
  };
}
