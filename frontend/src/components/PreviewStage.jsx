import { motion } from "framer-motion";

const aspectClass = {
  "16:9": "aspect-video max-h-[520px] w-full",
  "1:1": "aspect-square h-[min(66vh,620px)]",
  "9:16": "aspect-[9/16] h-[min(72vh,720px)]"
};

export function PreviewStage({ settings, selectedEvent }) {
  const vertical = settings.aspect_ratio === "9:16";
  const square = settings.aspect_ratio === "1:1";
  const faceVisible = settings.face_cam_enabled && settings.face_position !== "off";

  return (
    <div className="flex min-h-[520px] items-center justify-center bg-ink p-4 studio-grid lg:p-8">
      <motion.div
        layout
        className={`relative overflow-hidden rounded-md bg-[#20242d] shadow-studio ${aspectClass[settings.aspect_ratio]}`}
      >
        <div className="absolute inset-0">
          <div className="h-full w-full bg-[radial-gradient(circle_at_62%_42%,#4ecdc4_0_8%,transparent_8_18%),linear-gradient(135deg,#20242d,#41464f_45%,#171a20)]" />
          <motion.div
            className="absolute h-28 w-44 rounded-md border-2 border-lime bg-lime/10"
            animate={{ x: vertical ? [220, 260, 210] : [460, 520, 470], y: [180, 210, 160] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          />
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/55 to-transparent" />
        </div>

        {vertical && <div className="absolute inset-x-0 bottom-0 h-[30%] border-t border-white/10 bg-black/20" />}
        {square && <div className="absolute inset-10 rounded-md border border-white/10" />}

        {faceVisible && (
          <motion.div
            layout
            className={`absolute flex items-center justify-center rounded-md border-2 border-white/50 bg-coral text-sm font-black text-white shadow-studio ${
              settings.aspect_ratio === "16:9" ? "h-28 w-40" : "h-32 w-40"
            } ${positionClass(settings.face_position)}`}
          >
            FACE CAM
          </motion.div>
        )}

        {settings.text_overlay && (
          <div className="absolute bottom-8 left-1/2 w-[86%] -translate-x-1/2 text-center text-3xl font-black text-white [text-shadow:0_4px_16px_rgba(0,0,0,.8)]">
            {settings.text_overlay}
          </div>
        )}

        <div className="absolute left-4 top-4 rounded-md border border-white/15 bg-black/35 px-3 py-2 text-xs font-bold text-white backdrop-blur">
          {selectedEvent?.title ?? "No highlight selected"}
        </div>
      </motion.div>
    </div>
  );
}

function positionClass(position) {
  const positions = {
    top: "top-6 left-1/2 -translate-x-1/2",
    bottom: "bottom-6 left-1/2 -translate-x-1/2",
    "top-left": "left-6 top-6",
    "top-right": "right-6 top-6",
    "bottom-left": "bottom-6 left-6",
    "bottom-right": "bottom-6 right-6"
  };
  return positions[position] ?? positions["bottom-right"];
}

