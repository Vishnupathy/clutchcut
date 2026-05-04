import { Activity, AudioLines, Sparkles, Timer } from "lucide-react";

export function HighlightTimeline({ job, selectedEventId, onSelect }) {
  const events = job?.events ?? [];
  const signal = job?.signal ?? [];

  return (
    <section className="border-t border-line bg-white px-5 py-4">
      <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-black">Detected events</h2>
            <span className="text-sm text-ink/60">{events.length} variable-length clips</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {events.map((event) => (
              <button
                key={event.id}
                type="button"
                onClick={() => onSelect(event.id)}
                className={`min-w-[245px] rounded-md border p-3 text-left transition ${
                  selectedEventId === event.id ? "border-ink bg-lime" : "border-line bg-panel hover:border-ink"
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-black">{event.title}</span>
                  <span className="rounded bg-ink px-2 py-1 text-xs font-bold text-white">{Math.round(event.confidence * 100)}%</span>
                </div>
                <div className="mb-2 flex items-center gap-2 text-sm text-ink/70">
                  <Timer size={15} /> {event.start}s &rarr; {event.end}s
                </div>
                <div className="flex flex-wrap gap-1">
                  {event.triggers.map((trigger) => (
                    <span key={trigger} className="rounded border border-ink/10 bg-white px-2 py-1 text-xs font-bold">{trigger}</span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-md border border-line bg-panel p-3">
          <div className="mb-2 flex items-center gap-2 text-sm font-black"><Activity size={16} />Signal curve</div>
          <div className="flex h-24 items-end gap-1">
            {signal.slice(0, 36).map((point, index) => (
              <div key={`${point.time}-${index}`} className="flex flex-1 flex-col items-stretch gap-1">
                <div className="rounded-t bg-coral" style={{ height: `${Math.max(4, point.audio * 58)}px` }} title="audio" />
                <div className="rounded-t bg-cyan" style={{ height: `${Math.max(4, point.motion * 58)}px` }} title="motion" />
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-bold text-ink/65">
            <span className="flex items-center gap-1"><AudioLines size={14} />Audio intensity</span>
            <span className="flex items-center gap-1"><Sparkles size={14} />Motion focus</span>
          </div>
        </div>
      </div>
    </section>
  );
}
