import { Camera, FileVideo, MonitorUp, Play, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { useEditorStore } from "../store/editorStore";

export function HomePage({ onAnalyze }) {
  const inputRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const [recording, setRecording] = useState(false);
  const { videoFile, videoUrl, setVideoFile, status } = useEditorStore();

  async function startRecording() {
    const screen = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
    const stream = new MediaStream([...screen.getVideoTracks(), ...screen.getAudioTracks(), ...mic.getAudioTracks()]);
    chunksRef.current = [];
    recorderRef.current = new MediaRecorder(stream, { mimeType: "video/webm" });
    recorderRef.current.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorderRef.current.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "video/webm" });
      setVideoFile(new File([blob], "clutchcut-recording.webm", { type: "video/webm" }));
      stream.getTracks().forEach((track) => track.stop());
    };
    recorderRef.current.start();
    setRecording(true);
  }

  function stopRecording() {
    recorderRef.current?.stop();
    setRecording(false);
  }

  return (
    <section className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_0%,rgba(78,205,196,.18),transparent_34%),#080a0f] p-5">
      <div className="w-full max-w-6xl">
        <div className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan text-ink">
              <Camera size={22} />
            </div>
            <div>
              <h1 className="text-xl font-black">ClutchCut Studio</h1>
              <p className="text-sm text-white/45">AI highlight editing for long gameplay sessions.</p>
            </div>
          </div>
          <span className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-bold text-white/55">Real API mode</span>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_420px]">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-white/10 bg-white/[0.055] p-8 shadow-[0_30px_100px_rgba(0,0,0,.35)] backdrop-blur-xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-cyan">Ingest</p>
            <h2 className="max-w-2xl text-4xl font-black leading-tight">Turn long recordings into editable, event-based highlight timelines.</h2>
            <p className="mt-4 max-w-2xl text-white/55">
              Upload or record one long video. The backend analyzes audio, facial expression signals, and gameplay intensity in chunks, then returns variable highlight timestamps.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => inputRef.current?.click()} className="rounded-xl border border-white/10 bg-black/25 p-5 text-left hover:border-cyan/60">
                <FileVideo className="mb-4 text-cyan" size={28} />
                <span className="block font-black">Upload video file</span>
                <span className="mt-1 block text-sm text-white/45">Accepts long MP4, MOV, WebM sessions.</span>
              </button>
              <button type="button" onClick={recording ? stopRecording : startRecording} className="rounded-xl border border-white/10 bg-black/25 p-5 text-left hover:border-lime/60">
                <MonitorUp className="mb-4 text-lime" size={28} />
                <span className="block font-black">{recording ? "Stop recording" : "Record screen + audio"}</span>
                <span className="mt-1 block text-sm text-white/45">Capture screen audio and microphone.</span>
              </button>
            </div>

            <input ref={inputRef} className="hidden" type="file" accept="video/*" onChange={(event) => event.target.files?.[0] && setVideoFile(event.target.files[0])} />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="rounded-2xl border border-white/10 bg-[#11141c]/90 p-5 shadow-[0_30px_100px_rgba(0,0,0,.35)]">
            <div className="mb-4 overflow-hidden rounded-xl border border-white/10 bg-black">
              {videoUrl ? (
                <video src={videoUrl} controls className="aspect-video w-full bg-black object-contain" />
              ) : (
                <div className="flex aspect-video items-center justify-center text-sm font-bold text-white/35">Video preview appears after upload</div>
              )}
            </div>
            <div className="mb-4 rounded-xl border border-white/10 bg-black/30 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/35">Selected source</p>
              <p className="mt-2 truncate text-lg font-black">{videoFile?.name ?? "No video selected"}</p>
              <p className="mt-1 text-sm text-white/45">{status}</p>
            </div>
            <button type="button" onClick={onAnalyze} disabled={!videoFile} className="flex w-full items-center justify-center gap-2 rounded-xl bg-lime px-4 py-4 font-black text-ink disabled:cursor-not-allowed disabled:opacity-35">
              <Sparkles size={18} />
              Analyze highlights
            </button>
            <div className="mt-5 space-y-3 text-sm text-white/50">
              {["5-10 minute chunk processing", "Audio intensity scoring", "Face and motion detection", "Event start-peak-end clips"].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-lg bg-white/[0.04] px-3 py-2">
                  <Play size={14} className="text-cyan" />
                  {item}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
