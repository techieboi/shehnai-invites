"use strict";
const clock = document.querySelector("[data-countdown]");
if (clock) {
  const target = Date.parse(clock.dataset.countdown);
  const update = () => {
    const remaining = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const days = Math.floor(remaining / 86400);
    const hours = Math.floor(remaining / 3600) % 24;
    const minutes = Math.floor(remaining / 60) % 60;
    const seconds = remaining % 60;
    clock.textContent = remaining ? `${days} days · ${hours} hrs · ${minutes} min · ${seconds} sec` : "The celebration has arrived";
    return remaining;
  };
  if (update()) {
    const timer = setInterval(() => { if (!update()) clearInterval(timer); }, 1000);
  }
}

const upload = document.querySelector("#album-upload");
if (upload) {
  const status = document.querySelector("#upload-status");
  const submit = upload.querySelector("button");
  const selection = upload.querySelector("input[type=file]");
  async function resize(file) {
    const image = await createImageBitmap(file, { imageOrientation: "from-image" });
    try {
      const ratio = Math.min(1, 960 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * ratio));
      canvas.height = Math.max(1, Math.round(image.height * ratio));
      canvas.getContext("2d", { alpha: false }).drawImage(image, 0, 0, canvas.width, canvas.height);
      for (const quality of [.78, .62, .48, .35]) {
        const photo = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
        if (photo && photo.size <= 400000) return photo;
      }
      throw new Error("This image is too large after resizing.");
    } finally {
      image.close();
    }
  }

  upload.addEventListener("submit", async event => {
    event.preventDefault();
    const images = Array.from(selection.files);
    if (!images.length || images.length > 5 || images.some(file => file.size > 15000000)) {
      status.textContent = "Choose up to five images, each under 15 MB.";
      return;
    }
    submit.disabled = true;
    let saved = 0;
    try {
      for (const image of images) {
        status.textContent = `Uploading ${saved + 1} of ${images.length}…`;
        const photo = await resize(image);
        const response = await fetch(upload.action, { method: "POST", body: photo });
        if (!response.ok) {
          const failure = await response.json().catch(() => ({}));
          throw new Error(failure.error || "Could not upload this photo.");
        }
        const { url } = await response.json();
        const entry = document.createElement("img");
        entry.src = url;
        entry.alt = "Wedding guest photo";
        document.querySelector("#album-gallery").prepend(entry);
        saved++;
      }
      selection.value = "";
      status.textContent = `${saved} photo${saved === 1 ? "" : "s"} added.`;
    } catch (error) {
      status.textContent = (saved ? `${saved} added. ` : "") + error.message;
    } finally {
      submit.disabled = false;
    }
  });
}
