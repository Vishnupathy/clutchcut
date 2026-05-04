import { GripVertical, Music2, Scissors, Video } from "lucide-react";
import { motion } from "framer-motion";
import { useMemo } from "react";
import { useEditorStore } from "../store/editorStore";

const PX_PER_SECOND = 16;

export function TimelineEditor() {
  const { clips, duration, currentTime, selectedClipId, selectClip, moveClip, updateClip, setCurrentTime } = useEditorStore();
  const width = Math.max(1500, duration * PX_PER_SECOND + 320);
  const ticks = useMemo(() => Array.from({ length: Math.ceil(duration / 10) + 1 }, (_, index) => index * 10), [duration]);

  function dragToSeconds(info) {
    return Number((info.offset.x / PX_PER_SECOND).toFixed(1));
  }

  function startTrim(event, clipId, edge) {
    event.stopPropagation();
    const startX = event.clientX;
    const original = clips.find((clip) => clip.id === clipId);
    if (!original) return;
    function move(pointerEvent) {
      const deltaSeconds = Number(((pointerEvent.clientX - startX) / PX_PER_SECOND).toFixed(1));
      if (edge === "start") {
        updateClip(clipId, { start: Number(Math.min(original.end - 1, Math.max(0, original.start + deltaSeconds)).toFixed(1)) });
      } else {
        updateClip(clipId, { end: Number(Math.max(original.start + 1, original.end + deltaSeconds).toFixed(1)) });
      }
    }
    function stop() {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  }

  return (
    <section className="h-[285px] border-t border-white/10 bg-[#11141c]/95 backdrop-blur-xl">
      <div className="flex h-10 items-center justify-between border-b border-white/10 px-4">
        <div className="flex items-center gap-2 text-sm font-black text-white">
          <Scissors size={16} />
          Timeline
        </div>
        <div className="text-xs text-white/45">Drag clips to reorder timing. Pull handles to trim start and end.</div>
      </div>

      <div className="h-[244px] overflow-x-auto overflow-y-hidden">
        <div className="relative h-full" style={{ width }}>
          <div className="sticky left-0 z-20 grid h-full w-36 grid-rows-[36px_84px_84px] border-r border-white/10 bg-[#11141c] text-xs font-bold text-white/70">
            <div className="border-b border-white/10 px-3 py-2 text-white/40">Tracks</div>
            <div className="flex items-center gap-2 border-b border-white/10 px-3"><Video size={15} />Video clips</div>
            <div className="flex items-center gap-2 px-3"><Music2 size={15} />Audio mix</div>
          </div>

          <div className="absolute left-36 right-0 top-0 h-full">
            <div className="relative h-9 border-b border-white/10">
              {ticks.map((tick) => (
                <button
                  key={tick}
                  type="button"
                  onClick={() => setCurrentTime(tick)}
                  className="absolute top-0 h-full border-l border-white/10 pl-2 text-left text-[11px] text-white/35"
                  style={{ left: tick * PX_PER_SECOND }}
                >
                  {formatTime(tick)}
                </button>
              ))}
            </div>

            <div className="relative h-[84px] border-b border-white/10 bg-white/[0.025]">
              {clips.map((clip) => (
                <motion.button
                  key={clip.id}
                  type="button"
                  drag="x"
                  dragMomentum={false}
                  onClick={() => selectClip(clip.id)}
                  onDragEnd={(_, info) => moveClip(clip.id, clip.start + dragToSeconds(info))}
                  className={`absolute top-4 h-12 overflow-hidden rounded-lg border px-3 text-left shadow-lg ${
                    selectedClipId === clip.id
                      ? "border-lime bg-lime text-ink"
                      : "border-cyan/40 bg-cyan/15 text-white hover:border-cyan"
                  }`}
                  style={{ left: clip.start * PX_PER_SECOND, width: Math.max(72, clip.duration * PX_PER_SECOND) }}
                  whileHover={{ y: -1 }}
                >
                  <GripVertical size={13} className="absolute left-1 top-4 opacity-50" />
                  <span className="ml-3 block truncate text-xs font-black">{clip.title}</span>
                  <span className="ml-3 block text-[10px] opacity-70">{formatTime(clip.start)} - {formatTime(clip.end)}</span>
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label="Trim start"
                    onPointerDown={(event) => startTrim(event, clip.id, "start")}
                    onClick={(event) => event.stopPropagation()}
                    className="absolute left-0 top-0 h-full w-2 cursor-ew-resize bg-white/25"
                  />
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label="Trim end"
                    onPointerDown={(event) => startTrim(event, clip.id, "end")}
                    onClick={(event) => event.stopPropagation()}
                    className="absolute right-0 top-0 h-full w-2 cursor-ew-resize bg-white/25"
                  />
                </motion.button>
              ))}
            </div>

            <div className="relative h-[84px] bg-white/[0.015]">
              {clips.map((clip) => (
                <div
                  key={`${clip.id}-audio`}
                  className="absolute top-5 flex h-10 items-center gap-1 rounded-md border border-coral/30 bg-coral/15 px-2"
                  style={{ left: clip.start * PX_PER_SECOND, width: Math.max(72, clip.duration * PX_PER_SECOND) }}
                >
                  {Array.from({ length: Math.max(6, Math.floor(clip.duration * 1.4)) }, (_, index) => (
                    <span
                      key={index}
                      className="w-1 rounded-full bg-coral"
                      style={{ height: 8 + ((index * 7 + clip.id.length) % 24) }}
                    />
                  ))}
                </div>
              ))}
            </div>

            <motion.div
              className="pointer-events-none absolute top-0 z-10 h-full w-px bg-lime shadow-[0_0_18px_rgba(199,244,100,.8)]"
              animate={{ left: currentTime * PX_PER_SECOND }}
              transition={{ type: "spring", stiffness: 240, damping: 32 }}
            >
              <div className="-ml-2 h-4 w-4 rounded-full bg-lime" />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${secs}`;
}
