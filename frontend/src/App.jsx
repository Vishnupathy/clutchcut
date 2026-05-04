import { exportClip, getJob, uploadJob } from "./api/client";
import { ClipExplorerPage } from "./pages/ClipExplorerPage";
import { EditorPage } from "./pages/EditorPage";
import { HomePage } from "./pages/HomePage";
import { ProcessingPage } from "./pages/ProcessingPage";
import { useEditorStore } from "./store/editorStore";

export default function App() {
  const {
    job,
    page,
    videoFile,
    selectedClip,
    settings,
    setJob,
    setPage,
    setStatus,
    setExporting,
  } = useEditorStore();

  async function handleAnalyze() {
    if (!videoFile) {
      setStatus("Import a single gameplay video, or keep editing the demo timeline.");
      return;
    }
    setPage("processing");
    setStatus("Uploading video and analyzing audio, face, and motion signals...");
    try {
      const created = await uploadJob({ video: videoFile });
      console.log("JOB:", created);
      setJob(created);
      setStatus(created.message);
      const timer = setInterval(async () => {
        const next = await getJob(created.job_id);
        console.log("JOB:", next);
        if (next.status === "completed" || next.status === "ready" || next.status === "failed") {
          clearInterval(timer);
          console.log("RESULT:", next);
          setJob(next);
        } else {
          setStatus(next.message);
        }
      }, 1600);
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function handleExport() {
    const clip = selectedClip();
    if (!job || !clip) {
      setStatus("Select a clip before exporting.");
      return;
    }
    setExporting(true);
    setStatus("Rendering final clip with crop, overlays, and audio mix...");
    try {
      const sourceClips = job.clips ?? job.events ?? [];
      const exportEventId = sourceClips.some((event) => event.id === clip.id) ? clip.id : sourceClips[0]?.id;
      if (!exportEventId) {
        setStatus("No backend clip is available to export.");
        return;
      }
      const result = await exportClip(job.job_id, exportEventId, {
        aspect_ratio: settings.aspectRatio,
        platform: settings.aspectRatio === "16:9" ? "youtube" : settings.aspectRatio === "1:1" ? "square" : "reels",
        face_cam_enabled: settings.faceCamEnabled,
        face_position: settings.facePosition,
        text_overlay: settings.caption,
        soundtrack_enabled: settings.musicVolume > 0
      });
      setStatus(result.url ? `Export ready: ${result.url}` : result.message);
    } catch (error) {
      setStatus(error.message);
    } finally {
      setExporting(false);
    }
  }

  return (
    <main className="flex h-screen min-h-[720px] flex-col overflow-hidden bg-[#080a0f] text-white">
      {page === "home" && <HomePage onAnalyze={handleAnalyze} />}
      {page === "processing" && <ProcessingPage onAnalyze={handleAnalyze} />}
      {page === "explorer" && <ClipExplorerPage />}
      {page === "editor" && <EditorPage onAnalyze={handleAnalyze} onExport={handleExport} />}
    </main>
  );
}
