"use client";

import { useEffect } from "react";

interface ElevenLabsWidgetProps {
  agentId?: string;
}

export default function ElevenLabsWidget({ agentId }: ElevenLabsWidgetProps) {
  useEffect(() => {
    if (!agentId) return;

    // Dynamically append ElevenLabs Conversational AI custom web component script
    const existingScript = document.getElementById("elevenlabs-convai-script");
    if (!existingScript) {
      const script = document.createElement("script");
      script.id = "elevenlabs-convai-script";
      script.src = "https://elevenlabs.io/convai-widget/index.js";
      script.async = true;
      script.type = "text/javascript";
      document.body.appendChild(script);
    }
  }, [agentId]);

  if (!agentId) return null;

  return (
    // @ts-ignore - custom web component
    <elevenlabs-convai agent-id={agentId}></elevenlabs-convai>
  );
}
