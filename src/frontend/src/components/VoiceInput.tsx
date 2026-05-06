import { useAppStore } from "@/lib/store";
import { Mic, MicOff, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function VoiceInput({ onTranscript, placeholder = "Tap to speak", disabled = false }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<any>(null);
  const lang = useAppStore((s) => s.lang);

  useEffect(() => {
    // Check if speech recognition is supported
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      setIsSupported(true);
      
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      
      // Set language based on current app language
      const langMap: Record<string, string> = {
        'en': 'en-US',
        'hi': 'hi-IN',
        'ta': 'ta-IN',
        'te': 'te-IN',
        'kn': 'kn-IN',
        'bn': 'bn-IN',
        'gu': 'gu-IN',
        'mr': 'mr-IN',
        'pa': 'pa-IN',
        'ml': 'ml-IN',
        'or': 'or-IN',
        'as': 'as-IN',
        'ur': 'ur-IN',
        'ne': 'ne-NP',
      };
      
      recognition.lang = langMap[lang] || 'en-US';
      
      recognition.onstart = () => {
        setIsListening(true);
        setTranscript("");
      };
      
      recognition.onresult = (event: any) => {
        let interimTranscript = "";
        let finalTranscript = "";
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            finalTranscript += result[0].transcript;
          } else {
            interimTranscript += result[0].transcript;
          }
        }
        
        setTranscript(finalTranscript || interimTranscript);
        
        if (finalTranscript) {
          onTranscript(finalTranscript.trim());
          stopListening();
        }
      };
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        
        // Handle specific errors
        if (event.error === 'no-speech') {
          setTranscript("No speech detected. Try again.");
        } else if (event.error === 'not-allowed') {
          setTranscript("Microphone access denied.");
        } else if (event.error === 'network') {
          setTranscript("Network error. Check connection.");
        } else {
          setTranscript("Error occurred. Try again.");
        }
        
        setTimeout(() => setTranscript(""), 3000);
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognitionRef.current = recognition;
    } else {
      setIsSupported(false);
    }
  }, [lang, onTranscript]);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening && !disabled) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        console.error('Failed to start recognition:', error);
      }
    }
  }, [isListening, disabled]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  }, [isListening]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  if (!isSupported) {
    return (
      <button
        type="button"
        disabled
        className="flex items-center gap-2 px-4 py-2 bg-muted text-muted-foreground rounded-lg cursor-not-allowed"
      >
        <MicOff size={20} />
        <span>Voice not supported</span>
      </button>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={toggleListening}
        disabled={disabled}
        className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-all transform active:scale-95
          ${isListening 
            ? "bg-red-500 text-white animate-pulse" 
            : disabled 
              ? "bg-muted text-muted-foreground cursor-not-allowed"
              : "bg-primary text-primary-foreground hover:scale-105 hover:shadow-lg"
          }`}
      >
        {isListening ? (
          <>
            <MicOff size={24} />
            <span>Stop</span>
          </>
        ) : (
          <>
            <Mic size={24} />
            <span>{placeholder}</span>
          </>
        )}
      </button>
      
      {transcript && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground animate-fade-in">
          <Volume2 size={16} />
          <span>"{transcript}"</span>
        </div>
      )}
      
      {isListening && (
        <div className="flex items-center gap-2 text-xs text-primary animate-pulse">
          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
          <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
          <span>Listening...</span>
        </div>
      )}
    </div>
  );
}
