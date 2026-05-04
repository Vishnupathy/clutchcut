import { Download, Film, Play, Sparkles, Upload } from "lucide-react";
import { motion } from "framer-motion";
import { useRef } from "react";
import { useEditorStore } from "../store/editorStore";

export function TopBar({ onAnalyze, onExport }) {
  const inputRef = useRef(null);
  const { videoFile, setVideoFile, status, exporting } = useEditorStore();

  return (
    <header className="flex h-16 items-center justify-between border-b border-white/10 bg-[#101218]/85 px-4 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan text-ink">
          <Film size={21} />
        </div>
        <div>
          <h1 className="text-base font-black text-white">ClutchCut Studio</h1>
          <p className="text-xs text-white/45">{status}</p>
        </div>
      </div>

      <div className="hidden min-w-0 flex-1 justify-center px-6 md:flex">
        <div className="max-w-xl truncate rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-white/55">
          {videoFile?.name ?? "Untitled highlight project"}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) setVideoFile(file);
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-sm font-bold text-white hover:bg-white/[0.1]"
        >
          <Upload size={16} />
          Import
        </button>
        <button
          type="button"
          onClick={onAnalyze}
          className="inline-flex items-center gap-2 rounded-lg bg-lime px-3 py-2 text-sm font-black text-ink hover:brightness-105"
        >
          <Sparkles size={16} />
          Analyze
        </button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={onExport}
          disabled={exporting}
          className="inline-flex items-center gap-2 rounded-lg bg-coral px-3 py-2 text-sm font-black text-white disabled:opacity-55"
        >
          {exporting ? <Play size={16} /> : <Download size={16} />}
          Export
        </motion.button>
      </div>
    </header>
  );
}

