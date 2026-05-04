import { create } from "zustand";

const defaultSettings = {
  aspectRatio: "9:16",
  faceCamEnabled: true,
  facePosition: "bottom-right",
  caption: "CLUTCH MOMENT",
  voiceVolume: 82,
  musicVolume: 24
};

function normalizeClips(events = []) {
  const source = Array.isArray(events) ? events : [];
  return source.slice(0, 15).map((event, index) => ({
    id: event.id ?? `clip-${index + 1}`,
    title: event.title ?? `Highlight ${index + 1}`,
    start: Number(event.start ?? index * 8),
    end: Number(event.end ?? index * 8 + 7),
    duration: Number(event.recommended_duration ?? ((event.end ?? 7) - (event.start ?? 0))),
    confidence: Number(event.confidence ?? 0.78),
    triggers: event.triggers ?? ["motion", "audio"]
  }));
}

export const useEditorStore = create((set, get) => ({
  page: "home",
  job: null,
  detectedClips: [],
  clips: [],
  selectedClipId: "",
  explorerClipId: "",
  videoFile: null,
  videoUrl: "",
  duration: 160,
  currentTime: 0,
  playing: false,
  status: "Upload a video to begin.",
  exporting: false,
  settings: defaultSettings,

  selectedClip: () => {
    const { clips, selectedClipId } = get();
    return clips.find((clip) => clip.id === selectedClipId) ?? clips[0];
  },
  explorerClip: () => {
    const { detectedClips, explorerClipId } = get();
    return detectedClips.find((clip) => clip.id === explorerClipId) ?? detectedClips[0];
  },

  setPage: (page) => set({ page }),
  setVideoFile: (file) => {
    const previousUrl = get().videoUrl;
    if (previousUrl?.startsWith("blob:")) URL.revokeObjectURL(previousUrl);
    const videoUrl = file ? URL.createObjectURL(file) : "";
    console.log("VIDEO FILE:", file);
    console.log("VIDEO URL:", videoUrl);
    set({
      videoFile: file,
      videoUrl,
      detectedClips: [],
      clips: [],
      selectedClipId: "",
      explorerClipId: "",
      currentTime: 0,
      status: file ? "Video loaded. Ready for AI highlight detection." : "Upload a video to begin.",
      page: "home",
      job: null
    });
  },

  setDuration: (duration) => set({ duration: Number.isFinite(duration) && duration > 0 ? duration : 160 }),
  setCurrentTime: (currentTime) => set({ currentTime }),
  setPlaying: (playing) => set({ playing }),
  selectClip: (clipId) => {
    const clip = get().clips.find((item) => item.id === clipId);
    set({ selectedClipId: clipId, currentTime: clip?.start ?? get().currentTime });
  },
  selectExplorerClip: (clipId) => {
    const clip = get().detectedClips.find((item) => item.id === clipId);
    set({ explorerClipId: clipId, currentTime: clip?.start ?? get().currentTime });
  },
  addClipToTimeline: (clipId) => {
    const source = get().detectedClips.find((clip) => clip.id === clipId);
    if (!source) return;
    const exists = get().clips.some((clip) => clip.id === source.id);
    set((state) => ({
      clips: exists ? state.clips : [...state.clips, source].sort((a, b) => a.start - b.start),
      selectedClipId: source.id,
      currentTime: source.start,
      status: `${source.title} added to timeline`
    }));
  },
  setJob: (job) => {
    console.log("JOB:", job);
    const resultClips = job?.clips ?? job?.events ?? [];
    const clips = normalizeClips(resultClips);
    const hasEvents = clips.length > 0;
    const completed = job?.status === "completed" || job?.status === "ready";
    set((state) => ({
      job,
      detectedClips: hasEvents ? clips : state.detectedClips,
      clips: hasEvents ? clips : state.clips,
      selectedClipId: hasEvents ? clips[0]?.id ?? "" : state.selectedClipId,
      explorerClipId: hasEvents ? clips[0]?.id ?? "" : state.explorerClipId,
      currentTime: hasEvents ? clips[0]?.start ?? 0 : state.currentTime,
      status: job?.message ?? "AI highlights ready",
      page: completed ? "explorer" : "processing"
    }));
  },
  setStatus: (status) => set({ status }),
  setExporting: (exporting) => set({ exporting }),
  updateSettings: (patch) => set((state) => ({ settings: { ...state.settings, ...patch } })),
  updateClip: (clipId, patch) =>
    set((state) => ({
      clips: state.clips.map((clip) => {
        if (clip.id !== clipId) return clip;
        const next = { ...clip, ...patch };
        next.duration = Number(Math.max(1, next.end - next.start).toFixed(1));
        return next;
      })
    })),
  moveClip: (clipId, nextStart) => {
    const duration = get().clips.find((clip) => clip.id === clipId)?.duration ?? 6;
    get().updateClip(clipId, {
      start: Number(Math.max(0, nextStart).toFixed(1)),
      end: Number(Math.max(0, nextStart + duration).toFixed(1))
    });
  },
  trimClip: (clipId, edge, delta) => {
    const clip = get().clips.find((item) => item.id === clipId);
    if (!clip) return;
    if (edge === "start") {
      get().updateClip(clipId, { start: Number(Math.min(clip.end - 1, Math.max(0, clip.start + delta)).toFixed(1)) });
    } else {
      get().updateClip(clipId, { end: Number(Math.max(clip.start + 1, clip.end + delta).toFixed(1)) });
    }
  }
}));
