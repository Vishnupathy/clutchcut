import { Pause, Play, ScanFace } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { useEditorStore } from "../store/editorStore";

const frameClass = {
  "16:9": "aspect-video w-full max-w-5xl",
  "1:1": "aspect-square h-[min(64vh,680px)]",
  "9:16": "aspect-[9/16] h-[min(68vh,720px)]"
};

export function VideoPreview() {
  const videoRef = useRef(null);
  const {
    videoUrl,
    currentTime,
    playing,
    setPlaying,
    setCurrentTime,
    setDuration,
    settings,
    selectedClip
  } = useEditorStore();
  const clip = selectedClip();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (Math.abs(video.currentTime - currentTime) > 0.4) video.currentTime = currentTime;
  }, [currentTime]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) video.play().catch(() => setPlaying(false));
    else video.pause();
  }, [playing, setPlaying]);

  return (
    <section className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[#090b10] p-4">
      <motion.div layout className={`relative overflow-hidden rounded-xl border border-white/10 bg-black shadow-[0_30px_100px_rgba(0,0,0,.45)] ${frameClass[settings.aspectRatio]}`}>
        {videoUrl ? (
          <video
            ref={videoRef}
            src={videoUrl}
            controls
            className="h-full w-full object-cover"
            onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
            onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
          />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_58%_38%,rgba(78,205,196,.28)_0_8%,transparent_9_24%),linear-gradient(135deg,#181b24,#2c3441_45%,#10131a)]" />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />

        {settings.faceCamEnabled && (
          <motion.div
            layout
            className={`absolute flex items-center justify-center rounded-lg border border-white/25 bg-white/10 text-xs font-black text-white shadow-2xl backdrop-blur-md ${facePosition(settings.facePosition)} ${
              settings.aspectRatio === "16:9" ? "h-28 w-40" : "h-32 w-40"
            }`}
          >
            <ScanFace size={18} className="mr-2" />
            FACE
          </motion.div>
        )}

        {settings.caption && (
          <motion.div
            key={settings.caption}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="absolute bottom-16 left-1/2 w-[82%] -translate-x-1/2 text-center text-3xl font-black text-white [text-shadow:0_4px_22px_rgba(0,0,0,.9)]"
          >
            {settings.caption}
          </motion.div>
        )}

        <div className="absolute left-4 top-4 rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-xs font-bold text-white backdrop-blur-md">
          {clip?.title ?? "No clip selected"} · {settings.aspectRatio}
        </div>

        <button
          type="button"
          onClick={() => setPlaying(!playing)}
          className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-xl"
          title={playing ? "Pause" : "Play"}
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
        </button>
      </motion.div>
    </section>
  );
}

function facePosition(position) {
  return {
    top: "left-1/2 top-6 -translate-x-1/2",
    bottom: "bottom-6 left-1/2 -translate-x-1/2",
    "top-left": "left-6 top-6",
    "top-right": "right-6 top-6",
    "bottom-left": "bottom-6 left-6",
    "bottom-right": "bottom-6 right-6"
  }[position] ?? "bottom-6 right-6";
}
