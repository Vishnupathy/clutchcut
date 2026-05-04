import { ControlsPanelPro } from "../components/ControlsPanelPro";
import { TimelineEditor } from "../components/TimelineEditor";
import { TopBar } from "../components/TopBar";
import { VideoPreview } from "../components/VideoPreview";
import { useEditorStore } from "../store/editorStore";

export function EditorPage({ onAnalyze, onExport }) {
  const { clips, exporting, setPage } = useEditorStore();

  return (
    <>
      <TopBar onAnalyze={onAnalyze} onExport={onExport} />
      <div className="flex h-10 items-center justify-between border-b border-white/10 bg-[#0d1017] px-4 text-xs text-white/50">
        <div className="flex gap-2">
          <button type="button" onClick={() => setPage("explorer")} className="rounded-md border border-white/10 px-3 py-1 font-bold hover:bg-white/10">Clip Explorer</button>
          <button type="button" onClick={() => setPage("home")} className="rounded-md border border-white/10 px-3 py-1 font-bold hover:bg-white/10">Ingest</button>
        </div>
        <span>{clips.length} timeline clips · {exporting ? "exporting" : "ready"}</span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="flex min-h-0 flex-1 flex-col">
          <VideoPreview />
          <TimelineEditor />
        </div>
        <ControlsPanelPro />
      </div>
    </>
  );
}

