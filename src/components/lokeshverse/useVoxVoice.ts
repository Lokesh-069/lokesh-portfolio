import { useEffect, useRef, useState } from "react";
import { translate, type Lang } from "../lab/vox";

interface Recognition {
  lang: string;
  start(): void;
  abort(): void;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onend: () => void;
  onerror: () => void;
}
type Constructor = new () => Recognition;
const locales = { en: "en-IN", hi: "hi-IN", bn: "bn-IN" };
export function useVoxVoice(lang: Lang, setDraft: (s: string) => void) {
  const t = translate(lang);
  const browser =
    typeof window === "undefined"
      ? undefined
      : (window as Window & {
          SpeechRecognition?: Constructor;
          webkitSpeechRecognition?: Constructor;
        });
  const Recognizer = browser?.SpeechRecognition ?? browser?.webkitSpeechRecognition;
  const [enabled, setEnabled] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [note, setNote] = useState("");
  const mic = useRef<Recognition | null>(null);
  const active = useRef<SpeechSynthesisUtterance | null>(null);
  function stop() {
    const source = mic.current;
    mic.current = null;
    source?.abort();
    if (active.current) {
      active.current = null;
      browser?.speechSynthesis?.cancel();
    }
    setListening(false);
    setSpeaking(false);
    setNote("");
  }
  useEffect(
    () => () => {
      mic.current?.abort();
      if (active.current) window.speechSynthesis?.cancel();
    },
    [],
  );
  function say(text: string, language: Lang, force = false) {
    if (!(force || enabled) || !browser?.speechSynthesis) return;
    stop();
    const message = new SpeechSynthesisUtterance(text);
    message.lang = locales[language];
    active.current = message;
    message.onstart = () => {
      if (active.current === message) setSpeaking(true);
    };
    message.onend = () => {
      if (active.current === message) {
        active.current = null;
        setSpeaking(false);
      }
    };
    message.onerror = () => {
      if (active.current === message) {
        setSpeaking(false);
        setNote(
          t(
            "No voice available. Try another language.",
            "आवाज़ उपलब्ध नहीं है।",
            "কণ্ঠস্বর পাওয়া যায়নি।",
          ),
        );
      }
    };
    browser.speechSynthesis.speak(message);
  }
  function toggle(text: string) {
    stop();
    if (!browser?.speechSynthesis) {
      setNote(
        t("Read aloud is unavailable here.", "आवाज़ उपलब्ध नहीं है।", "কণ্ঠস্বর পাওয়া যায়নি।"),
      );
      return;
    }
    setEnabled(!enabled);
    if (!enabled) say(text, lang, true);
  }
  function dictate() {
    stop();
    if (listening) return;
    if (!Recognizer) {
      setNote(
        t(
          "Dictation unavailable in this browser. You can still type.",
          "यहाँ बोलने की सुविधा नहीं है। टाइप करें।",
          "এখানে কথা বলার সুবিধা নেই। লিখুন।",
        ),
      );
      return;
    }
    const fail = () => {
      setListening(false);
      setNote(
        t(
          "Check microphone permission or type your question.",
          "माइक की अनुमति जाँचें या टाइप करें।",
          "মাইকের অনুমতি দেখুন বা প্রশ্ন লিখুন।",
        ),
      );
    };
    try {
      const source = new Recognizer();
      mic.current = source;
      source.lang = locales[lang];
      source.onresult = (e) => {
        if (mic.current === source) setDraft(e.results[0][0].transcript.slice(0, 180));
      };
      source.onerror = () => {
        if (mic.current === source) fail();
      };
      source.onend = () => {
        if (mic.current === source) {
          mic.current = null;
          setListening(false);
        }
      };
      setListening(true);
      source.start();
    } catch {
      mic.current = null;
      fail();
    }
  }
  return { enabled, listening, speaking, note, say, stop, toggle, dictate };
}
