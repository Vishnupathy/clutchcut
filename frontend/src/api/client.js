const API_BASE = "";

export async function uploadJob({ video }) {
  const form = new FormData();
  form.append("gameplay", video);
  form.append("face_cam_enabled", "true");

  const response = await fetch(`${API_BASE}/api/jobs`, {
    method: "POST",
    body: form
  });
  if (!response.ok) throw new Error("Upload failed");
  return response.json();
}

export async function getJob(jobId) {
  const response = await fetch(`${API_BASE}/api/jobs/${jobId}`);
  if (!response.ok) throw new Error("Could not load job");
  return response.json();
}

export async function exportClip(jobId, eventId, settings) {
  const response = await fetch(`${API_BASE}/api/jobs/${jobId}/export`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event_id: eventId, settings })
  });
  if (!response.ok) throw new Error("Export failed");
  return response.json();
}
