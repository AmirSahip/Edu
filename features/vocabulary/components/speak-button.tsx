"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** TTS stub — uses browser speechSynthesis now, swap for cloud TTS later. */
export function SpeakButton({ text }: { text: string }) {
  const [speaking, setSpeaking] = useState(false);

  function speak() {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  }

  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      aria-label={`Произнести ${text}`}
      onClick={speak}
      className={speaking ? "text-teal-600" : ""}
    >
      <Volume2 className="h-4 w-4" />
    </Button>
  );
}
