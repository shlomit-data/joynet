"use client";

import { Mic, Square } from "lucide-react";
import { useRef, useState } from "react";
import { transcribeAudio } from "@/lib/ai";

export function VoiceRecorder({
  onAudioReady
}: {
  onAudioReady: (payload: { audioUrl: string; transcript: string }) => void;
}) {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");
  const [error, setError] = useState("");

  async function startRecording() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const dataUrl = await blobToDataUrl(blob);
        const transcript = await transcribeAudio(blob);
        stream.getTracks().forEach((track) => track.stop());
        setAudioUrl(dataUrl);
        onAudioReady({ audioUrl: dataUrl, transcript });
      };

      recorder.start();
      setRecording(true);
    } catch {
      setError("לא ניתן לפתוח הקלטה בדפדפן הזה.");
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
    setRecording(false);
  }

  return (
    <div className="form-grid">
      <div className="toolbar">
        {!recording ? (
          <button className="button button-secondary" onClick={startRecording} type="button">
            <Mic size={18} aria-hidden="true" />
            הקלטה
          </button>
        ) : (
          <button className="button button-primary" onClick={stopRecording} type="button">
            <Square size={18} aria-hidden="true" />
            עצירה
          </button>
        )}
        {recording ? <span className="recording-light">מקליטה</span> : null}
      </div>

      {audioUrl ? (
        <div className="preview-frame" style={{ minHeight: 96, padding: 16 }}>
          <audio controls src={audioUrl} />
        </div>
      ) : null}

      {error ? <p className="memory-card-copy">{error}</p> : null}
    </div>
  );
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
