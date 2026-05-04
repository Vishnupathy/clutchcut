import { Captions, Clapperboard, Crop, Music, UserRoundCheck, UserRoundX } from "lucide-react";
import { aspectOptions, facePositions } from "../data/demo";
import { IconButton } from "./IconButton";

export function EditorPanel({ settings, setSettings, onExport, exporting }) {
  function patch(update) {
    setSettings((current) => ({ ...current, ...update }));
  }

  return (
    <aside className="border-l border-line bg-white p-5">
      <div className="mb-5 flex items-center gap-2">
        <Clapperboard size={20} />
        <h2 className="text-lg font-black">Minimal editor</h2>
      </div>

      <div className="space-y-5">
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-black"><Crop size={16} />Aspect ratio</label>
          <div className="grid grid-cols-3 gap-2">
            {aspectOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => patch({ aspect_ratio: option.value, platform: option.value === "16:9" ? "youtube" : option.value === "1:1" ? "square" : "reels" })}
                className={`rounded-md border p-2 text-left text-sm ${settings.aspect_ratio === option.value ? "border-ink bg-lime" : "border-line bg-panel"}`}
              >
                <span className="block font-black">{option.label}</span>
                <span className="text-xs text-ink/60">{option.detail}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-black">Face cam</label>
            <div className="flex gap-2">
              <IconButton icon={UserRoundCheck} label="Enable face cam" active={settings.face_cam_enabled} onClick={() => patch({ face_cam_enabled: true })} />
              <IconButton icon={UserRoundX} label="Disable face cam" active={!settings.face_cam_enabled} onClick={() => patch({ face_cam_enabled: false })} />
            </div>
          </div>
          <select
            className="w-full rounded-md border border-line bg-white px-3 py-2"
            value={settings.face_position}
            onChange={(e) => patch({ face_position: e.target.value })}
            disabled={!settings.face_cam_enabled}
          >
            {facePositions.map((position) => (
              <option key={position.value} value={position.value}>{position.label}</option>
            ))}
          </select>
        </div>

        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm font-black"><Captions size={16} />Text overlay</span>
          <input
            className="w-full rounded-md border border-line px-3 py-2"
            value={settings.text_overlay}
            placeholder="1v4 clutch!"
            onChange={(e) => patch({ text_overlay: e.target.value })}
          />
        </label>

        <label className="flex items-center justify-between rounded-md border border-line bg-panel p-3 text-sm font-bold">
          <span className="flex items-center gap-2"><Music size={16} />Use imported soundtrack</span>
          <input type="checkbox" checked={settings.soundtrack_enabled} onChange={(e) => patch({ soundtrack_enabled: e.target.checked })} />
        </label>

        <button
          type="button"
          onClick={onExport}
          disabled={exporting}
          className="w-full rounded-md bg-ink px-4 py-3 font-black text-white disabled:opacity-50"
        >
          {exporting ? "Exporting..." : "Export platform clip"}
        </button>
      </div>
    </aside>
  );
}

