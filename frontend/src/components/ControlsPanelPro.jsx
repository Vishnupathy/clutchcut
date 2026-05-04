import { Captions, Headphones, LayoutPanelTop, SlidersHorizontal, UserRound } from "lucide-react";
import { motion } from "framer-motion";
import { useEditorStore } from "../store/editorStore";

const aspectRatios = ["16:9", "1:1", "9:16"];
const positions = ["top-left", "top-right", "bottom-left", "bottom-right", "bottom"];

export function ControlsPanelPro() {
  const { settings, updateSettings, selectedClip, updateClip } = useEditorStore();
  const clip = selectedClip();

  return (
    <aside className="w-full border-l border-white/10 bg-[#12151d]/90 p-4 text-white backdrop-blur-xl lg:w-[360px]">
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-cyan">Inspector</p>
        <h2 className="mt-1 text-xl font-black">Clip controls</h2>
      </div>

      <div className="space-y-4">
        <GlassSection icon={LayoutPanelTop} title="Aspect Ratio">
          <div className="grid grid-cols-3 gap-2">
            {aspectRatios.map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => updateSettings({ aspectRatio: ratio })}
                className={`rounded-lg border px-3 py-3 text-sm font-black ${
                  settings.aspectRatio === ratio ? "border-lime bg-lime text-ink" : "border-white/10 bg-white/[0.04] text-white/70"
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>
        </GlassSection>

        <GlassSection icon={UserRound} title="Face Cam">
          <label className="flex items-center justify-between text-sm font-bold text-white/75">
            Enabled
            <input
              type="checkbox"
              checked={settings.faceCamEnabled}
              onChange={(event) => updateSettings({ faceCamEnabled: event.target.checked })}
            />
          </label>
          <select
            value={settings.facePosition}
            disabled={!settings.faceCamEnabled}
            onChange={(event) => updateSettings({ facePosition: event.target.value })}
            className="mt-3 w-full rounded-lg border border-white/10 bg-black/25 px-3 py-2 text-sm text-white disabled:opacity-40"
          >
            {positions.map((position) => (
              <option key={position} value={position}>{position}</option>
            ))}
          </select>
        </GlassSection>

        <GlassSection icon={Captions} title="Text Overlay">
          <input
            value={settings.caption}
            onChange={(event) => updateSettings({ caption: event.target.value })}
            className="w-full rounded-lg border border-white/10 bg-black/25 px-3 py-2 text-sm text-white placeholder:text-white/30"
            placeholder="Add caption"
          />
        </GlassSection>

        <GlassSection icon={Headphones} title="Audio Levels">
          <Slider label="Voice" value={settings.voiceVolume} onChange={(value) => updateSettings({ voiceVolume: value })} />
          <Slider label="Music" value={settings.musicVolume} onChange={(value) => updateSettings({ musicVolume: value })} />
        </GlassSection>

        <GlassSection icon={SlidersHorizontal} title="Selected Clip">
          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs font-bold text-white/55">
              Start
              <input
                type="number"
                value={clip?.start ?? 0}
                onChange={(event) => updateClip(clip.id, { start: Number(event.target.value) })}
                className="mt-1 w-full rounded-lg border border-white/10 bg-black/25 px-2 py-2 text-white"
              />
            </label>
            <label className="text-xs font-bold text-white/55">
              End
              <input
                type="number"
                value={clip?.end ?? 0}
                onChange={(event) => updateClip(clip.id, { end: Number(event.target.value) })}
                className="mt-1 w-full rounded-lg border border-white/10 bg-black/25 px-2 py-2 text-white"
              />
            </label>
          </div>
          <div className="mt-3 rounded-lg bg-white/[0.04] p-3 text-xs text-white/55">
            AI confidence: <span className="font-black text-lime">{Math.round((clip?.confidence ?? 0) * 100)}%</span>
          </div>
        </GlassSection>
      </div>
    </aside>
  );
}

function GlassSection({ icon: Icon, title, children }) {
  return (
    <motion.section
      layout
      className="rounded-xl border border-white/10 bg-white/[0.055] p-4 shadow-[0_18px_45px_rgba(0,0,0,.24)]"
    >
      <div className="mb-3 flex items-center gap-2 text-sm font-black">
        <Icon size={16} className="text-cyan" />
        {title}
      </div>
      {children}
    </motion.section>
  );
}

function Slider({ label, value, onChange }) {
  return (
    <label className="mb-3 block last:mb-0">
      <div className="mb-2 flex justify-between text-xs font-bold text-white/60">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-lime"
      />
    </label>
  );
}

