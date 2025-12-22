import React, { useEffect } from "react";

function ElevenLabs() {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://unpkg.com/@elevenlabs/convai-widget-embed";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  return (
    <div>
      <elevenlabs-convai agent-id="agent_7101kcxne7erfxgvxpvcfwtaqfms"></elevenlabs-convai>
    </div>
  );
}

export default ElevenLabs;
