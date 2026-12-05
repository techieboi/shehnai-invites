"use strict";

const form = document.querySelector("#video-form");
const status = document.querySelector("#video-status");
const preview = document.querySelector("#video-preview");
const download = document.querySelector("#video-download");
const palettes = {
  ivory: ["#faf2e8", "#dfbfaa", "#771d3b"],
  garden: ["#f0f4e6", "#b4c4a4", "#365343"],
  royal: ["#2e101b", "#663044", "#f5d49d"],
  jharokha: ["#f6e9d4", "#d7ae88", "#773a2f"],
  deepotsav: ["#211626", "#582e36", "#f6d391"],
  ayodhya: ["#513029", "#96654b", "#fff0c0"],
  shiv: ["#25263a", "#565674", "#eee3cb"],
  resham: ["#f7eee5", "#d9c3b0", "#814a50"],
  makhmal: ["#381d29", "#6a344e", "#f5d0a9"],
  sangamarmar: ["#fbf9f3", "#ddd3c6", "#665851"],
  nilambar: ["#253950", "#4f7089", "#f4ddbe"],
  kahani: ["#fcf1db", "#d8ae87", "#742c38"],
};
const duration = 7200;
let previousUrl;

try {
  const saved = JSON.parse(sessionStorage.getItem("shehnai-package-draft") || "null");
  if (saved) {
    for (const [name, value] of Object.entries(saved)) {
      const input = form.elements.namedItem(name);
      if (!input) continue;
      if (input instanceof RadioNodeList) {
        const option = [...input].find(item => item.value === value);
        if (option) option.checked = true;
      } else input.value = value;
    }
    sessionStorage.removeItem("shehnai-package-draft");
  }
} catch { /* Ignore a blocked or malformed local draft. */ }

function centered(context, value, y, size, maxWidth) {
  let fontSize = size;
  context.font = fontSize + "px Georgia";
  while (fontSize > 19 && context.measureText(value).width > maxWidth) {
    fontSize -= 2;
    context.font = fontSize + "px Georgia";
  }
  context.fillText(value, 360, y, maxWidth);
}

function draw(canvas, values, progress) {
  const context = canvas.getContext("2d");
  const [base, glow, ink] = palettes[values.style];
  const gradient = context.createRadialGradient(360, 460, 35, 360, 670, 790);
  gradient.addColorStop(0, glow);
  gradient.addColorStop(1, base);
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = ink;
  context.lineWidth = 2;
  context.strokeRect(44, 44, 632, 1192);
  context.lineWidth = 1;
  context.strokeRect(56, 56, 608, 1168);
  context.textAlign = "center";
  context.fillStyle = ink;
  const details = progress >= 0.48;
  const stage = details ? (progress - 0.48) / 0.52 : progress / 0.48;
  context.globalAlpha = Math.min(1, Math.max(0, stage * 5), Math.max(0, (1 - stage) * 8));
  centered(context, details ? "THE CELEBRATION" : values.occasion, 460, 28, 500);
  centered(context, details ? values.date : values.couple, 640, 74, 550);
  centered(context, details ? values.venue : "Together with our families", 755, 36, 550);
  context.globalAlpha = 1;
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
    status.textContent = "This browser cannot record the invitation. Try a current version of Chrome or Edge.";
    return;
  }
  const button = form.querySelector("button");
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 1280;
  const values = Object.fromEntries(new FormData(form));
  values.couple = values.bride + " & " + values.groom;
  values.date = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "UTC" }).format(new Date(values.date + "T12:00:00Z"));
  values.occasion = ({ wedding:"WEDDING INVITATION", roka:"ROKA", save:"SAVE THE DATE", engagement:"ENGAGEMENT" })[values.occasion];
  const format = ["video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find(
    candidate => MediaRecorder.isTypeSupported(candidate));
  button.disabled = true;
  status.textContent = "Creating your video. Keep this tab open for a few seconds.";
  let stream;
  try {
    draw(canvas, values, 0);
    stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, format ? { mimeType: format, videoBitsPerSecond: 3000000 } : {});
    const chunks = [];
    const finished = new Promise((resolve, reject) => {
      recorder.ondataavailable = result => { if (result.data.size) chunks.push(result.data); };
      recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType || format || "video/webm" }));
      recorder.onerror = () => reject(new Error("Video could not be recorded"));
    });
    recorder.start();
    const startedAt = performance.now();
    let animation;
    const tick = now => {
      const progress = Math.min((now - startedAt) / duration, 1);
      draw(canvas, values, progress);
      if (progress < 1 && recorder.state === "recording") animation = requestAnimationFrame(tick);
      else if (recorder.state === "recording") recorder.stop();
    };
    animation = requestAnimationFrame(tick);
    const stop = setTimeout(() => { if (recorder.state === "recording") recorder.stop(); }, duration + 1500);
    let video;
    try {
      video = await finished;
    } finally {
      clearTimeout(stop);
      cancelAnimationFrame(animation);
    }
    if (!video.size) throw new Error("The recorder returned an empty video");
    if (previousUrl) URL.revokeObjectURL(previousUrl);
    previousUrl = URL.createObjectURL(video);
    preview.src = previousUrl;
    preview.hidden = false;
    download.href = previousUrl;
    download.download = "shehnai-video-invitation." + (video.type.includes("mp4") ? "mp4" : "webm");
    download.hidden = false;
    status.textContent = "Your invitation video is ready.";
  } catch {
    status.textContent = "The video could not be recorded. Keep the tab visible and try again.";
  } finally {
    stream?.getTracks().forEach(track => track.stop());
    button.disabled = false;
  }
});
