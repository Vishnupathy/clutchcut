import { Camera, Mic, MonitorUp, Play, Upload, Video } from "lucide-react";
import { useRef, useState } from "react";

export function RecorderPanel({ onAnalyze, busy }) {
  const [faceCamEnabled, setFaceCamEnabled] = useState(true);
  const [gameplay, setGameplay] = useState(null);
  const [webcam, setWebcam] = useState(null);
  const [soundtrack, setSoundtrack] = useState(null);
  const [recording, setRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const mediaRecorder = useRef(null);
  const webcamRecorder = useRef(null);
  const chunks = useRef([]);
  const webcamChunks = useRef([]);

  async function startRecording() {
    const displayStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    const micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: faceCamEnabled });
    const tracks = [...displayStream.getVideoTracks(), ...displayStream.getAudioTracks(), ...micStream.getAudioTracks()];
    const stream = new MediaStream(tracks);
    mediaRecorder.current = new MediaRecorder(stream, { mimeType: "video/webm" });
    chunks.current = [];
    mediaRecorder.current.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.current.push(event.data);
    };
    mediaRecorder.current.onstop = () => {
      const blob = new Blob(chunks.current, { type: "video/webm" });
      const file = new File([blob], "clutchcut-recording.webm", { type: "video/webm" });
      setRecordedBlob(file);
      setGameplay(file);
      stream.getTracks().forEach((track) => track.stop());
    };
    if (faceCamEnabled && micStream.getVideoTracks().length > 0) {
      const webcamStream = new MediaStream([...micStream.getVideoTracks()]);
      webcamRecorder.current = new MediaRecorder(webcamStream, { mimeType: "video/webm" });
      webcamChunks.current = [];
      webcamRecorder.current.ondataavailable = (event) => {
        if (event.data.size > 0) webcamChunks.current.push(event.data);
      };
      webcamRecorder.current.onstop = () => {
        const blob = new Blob(webcamChunks.current, { type: "video/webm" });
        setWebcam(new File([blob], "clutchcut-facecam.webm", { type: "video/webm" }));
        webcamStream.getTracks().forEach((track) => track.stop());
      };
      webcamRecorder.current.start();
    }
    mediaRecorder.current.start();
    setRecording(true);
  }

  function stopRecording() {
    webcamRecorder.current?.stop();
    mediaRecorder.current?.stop();
    setRecording(false);
  }

  return (
    <section className="border-b border-line bg-panel">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-md bg-ink text-white">
              <Video size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-normal">ClutchCut Studio</h1>
              <p className="text-sm text-ink/65">Event-driven highlights with adaptive social framing.</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={recording ? stopRecording : startRecording}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 font-bold text-white ${
                recording ? "bg-coral" : "bg-ink"
              }`}
            >
              <MonitorUp size={18} />
              {recording ? "Stop recording" : "Record screen + mic"}
            </button>
            <button
              type="button"
              onClick={() => onAnalyze({ gameplay, webcam, soundtrack, faceCamEnabled })}
              disabled={busy || !gameplay}
              className="inline-flex items-center gap-2 rounded-md border border-ink bg-lime px-4 py-2 font-bold disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Play size={18} />
              Analyze highlights
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="rounded-md border border-line bg-white p-3">
            <span className="mb-2 flex items-center gap-2 text-sm font-bold"><Upload size={16} />Gameplay</span>
            <input className="w-full text-sm" type="file" accept="video/*" onChange={(e) => setGameplay(e.target.files?.[0] ?? recordedBlob)} />
          </label>
          <label className="rounded-md border border-line bg-white p-3">
            <span className="mb-2 flex items-center gap-2 text-sm font-bold"><Camera size={16} />Webcam</span>
            <input className="w-full text-sm" type="file" accept="video/*" onChange={(e) => setWebcam(e.target.files?.[0] ?? null)} />
          </label>
          <label className="flex items-center gap-3 rounded-md border border-line bg-white p-3 text-sm font-bold">
            <input type="checkbox" checked={faceCamEnabled} onChange={(e) => setFaceCamEnabled(e.target.checked)} />
            Enable face cam
          </label>
          <label className="rounded-md border border-line bg-white p-3">
            <span className="mb-2 flex items-center gap-2 text-sm font-bold"><Mic size={16} />Soundtrack</span>
            <input className="w-full text-sm" type="file" accept="audio/*" onChange={(e) => setSoundtrack(e.target.files?.[0] ?? null)} />
          </label>
        </div>
      </div>
    </section>
  );
}
