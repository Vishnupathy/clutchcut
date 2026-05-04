import { Clock, Pencil, Play, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { useEditorStore } from "../store/editorStore";

export function ClipExplorerPage() {
  const { detectedClips, explorerClip, selectExplorerClip, addClipToTimeline, setPage, currentTime, videoUrl } = useEditorStore();
  const clip = explorerClip();
  const [menu, setMenu] = useState(null);

  function editClip(clipId) {
    addClipToTimeline(clipId);
    setMenu(null);
    setPage("editor");
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-[#080a0f]">
      <header className="flex h-16 items-center justify-between border-b border-white/10 bg-[#101218] px-5">
        <div>
          <h1 className="text-lg font-black">Clip Explorer</h1>
          <p className="text-xs text-white/45">{detectedClips.length} AI-detected event clips</p>
        </div>
        <button type="button" onClick={() => setPage("editor")} className="rounded-lg bg-lime px-4 py-2 text-sm font-black text-ink">
          Open editor
        </button>
      </header>

      <div className="grid min-h-0 flex-1 gap-4 p-4 lg:grid-cols-[1fr_360px]">
        <div className="grid content-start gap-3 overflow-y-auto pr-1 sm:grid-cols-2 xl:grid-cols-3">
          {detectedClips.map((item) => (
            <motion.button
              key={item.id}
              type="button"
              layout
              onClick={() => selectExplorerClip(item.id)}
              onDoubleClick={() => editClip(item.id)}
              onContextMenu={(event) => {
                event.preventDefault();
                selectExplorerClip(item.id);
                setMenu({ x: event.clientX, y: event.clientY, clipId: item.id });
              }}
              className={`rounded-xl border p-3 text-left shadow-xl ${clip?.id === item.id ? "border-lime bg-lime text-ink" : "border-white/10 bg-white/[0.055] text-white hover:border-cyan/50"}`}
            >
              <div className="mb-3 aspect-video overflow-hidden rounded-lg bg-black">
                {videoUrl ? <video src={videoUrl} className="h-full w-full object-cover" muted /> : <div className="flex h-full items-center justify-center"><Play size={26} className={clip?.id === item.id ? "text-ink" : "text-white/70"} /></div>}
              </div>
              <div className="flex items-center justify-between">
                <span className="font-black">{item.title}</span>
                <span className="rounded bg-black/20 px-2 py-1 text-xs font-black">{Math.round(item.confidence * 100)}%</span>
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs opacity-70"><Clock size={13} />{formatTime(item.start)} - {formatTime(item.end)}</div>
              <div className="mt-3 flex flex-wrap gap-1">
                {item.triggers.map((trigger) => (
                  <span key={trigger} className="rounded-md bg-black/15 px-2 py-1 text-[11px] font-bold">{labelFor(trigger)}</span>
                ))}
              </div>
            </motion.button>
          ))}
        </div>

        <aside className="rounded-xl border border-white/10 bg-white/[0.055] p-4 backdrop-blur-xl">
          <div className="mb-4 overflow-hidden rounded-xl border border-white/10 bg-black">
            {videoUrl ? <video src={videoUrl} controls className="aspect-video w-full bg-black object-contain" /> : <div className="flex aspect-video items-center justify-center text-white/35">No preview</div>}
          </div>
          <h2 className="text-xl font-black">{clip?.title}</h2>
          <p className="mt-2 text-sm text-white/50">Preview time: {formatTime(currentTime)}. Select a clip, then add it to the timeline or right-click to edit directly.</p>
          <div className="mt-5 grid gap-2">
            <button type="button" onClick={() => addClipToTimeline(clip.id)} className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.08] px-4 py-3 font-bold">
              <Plus size={16} /> Add to timeline
            </button>
            <button type="button" onClick={() => editClip(clip.id)} className="flex items-center justify-center gap-2 rounded-lg bg-coral px-4 py-3 font-black text-white">
              <Pencil size={16} /> Edit clip
            </button>
          </div>
        </aside>
      </div>

      {menu && (
        <div className="fixed z-50 rounded-lg border border-white/10 bg-[#181c25] p-1 shadow-2xl" style={{ left: menu.x, top: menu.y }}>
          <button type="button" onClick={() => editClip(menu.clipId)} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-bold hover:bg-white/10">
            <Pencil size={14} /> Edit Clip
          </button>
        </div>
      )}
    </section>
  );
}

function labelFor(trigger) {
  if (trigger.includes("audio")) return "reaction";
  if (trigger.includes("motion") || trigger.includes("gameplay")) return "high intensity";
  if (trigger.includes("face")) return "face reaction";
  return "clutch";
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${secs}`;
}
