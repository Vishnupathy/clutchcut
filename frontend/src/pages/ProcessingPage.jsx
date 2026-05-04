import { Activity, AudioLines, BrainCircuit, Film, ScanFace } from "lucide-react";
import { motion } from "framer-motion";
import { useEditorStore } from "../store/editorStore";

const fallbackSteps = [
  { id: "audio", label: "Analyzing audio", status: "processing", progress: 45 },
  { id: "face", label: "Detecting facial expressions", status: "queued", progress: 10 },
  { id: "motion", label: "Detecting gameplay intensity", status: "queued", progress: 10 },
  { id: "events", label: "Scoring event timeline", status: "queued", progress: 5 }
];

export function ProcessingPage() {
  const { job, status } = useEditorStore();
  const steps = job?.steps?.length ? job.steps : fallbackSteps;
  const progress = job?.progress ?? Math.round(steps.reduce((sum, step) => sum + step.progress, 0) / steps.length);
  const chunks = job?.chunks ?? [];

  return (
    <section className="flex flex-1 items-center justify-center bg-[#080a0f] p-5">
      <div className="w-full max-w-4xl rounded-2xl border border-white/10 bg-white/[0.055] p-7 shadow-[0_30px_100px_rgba(0,0,0,.4)] backdrop-blur-xl">
        <div className="mb-7 flex items-center gap-4">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 5, repeat: Infinity, ease: "linear" }} className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan text-ink">
            <BrainCircuit size={24} />
          </motion.div>
          <div>
            <h1 className="text-2xl font-black">Processing long video</h1>
            <p className="text-sm text-white/50">{status}</p>
          </div>
        </div>

        <div className="mb-7">
          <div className="mb-2 flex justify-between text-sm font-bold text-white/60">
            <span>Overall progress</span>
            <span>{progress}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-black/35">
            <motion.div className="h-full rounded-full bg-lime" animate={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {steps.map((step) => (
            <StepCard key={step.id} step={step} />
          ))}
        </div>

        <div className="mt-7 rounded-xl border border-white/10 bg-black/25 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-black"><Film size={16} className="text-cyan" />Chunk queue</div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {(chunks.length ? chunks : [{ index: 1, start: 0, end: 420, status: "processing" }]).map((chunk) => (
              <div key={chunk.index} className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs">
                <span className="font-black">Chunk {chunk.index}</span>
                <span className="ml-2 text-white/45">{formatTime(chunk.start)} - {formatTime(chunk.end)}</span>
                <span className="mt-1 block text-cyan">{chunk.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function StepCard({ step }) {
  const icons = { audio: AudioLines, face: ScanFace, motion: Activity, events: BrainCircuit };
  const Icon = icons[step.id] ?? Activity;
  return (
    <div className="rounded-xl border border-white/10 bg-black/25 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-black"><Icon size={16} className="text-cyan" />{step.label}</span>
        <span className="text-xs text-white/45">{step.status}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <motion.div className="h-full rounded-full bg-cyan" animate={{ width: `${step.progress}%` }} />
      </div>
    </div>
  );
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${secs}`;
}

