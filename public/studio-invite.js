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

const ramWalk = document.querySelector("[data-ram-walk]");
if (ramWalk) {
  const runway = ramWalk.closest(".ayodhya-runway");
  const scenes = [...ramWalk.querySelectorAll(".ram-scene")];
  const title = ramWalk.querySelector("[data-ram-title]");
  const kicker = ramWalk.querySelector("[data-ram-kicker]");
  const subtitle = ramWalk.querySelector("[data-ram-subtitle]");
  const progress = ramWalk.querySelector("[data-ram-progress]");
  const meter = ramWalk.querySelector(".ram-meter");
  const next = ramWalk.querySelector("[data-ram-next]");
  const couple = ramWalk.dataset.couple || "Our wedding";
  const date = ramWalk.dataset.date || "A date to remember";
  const city = ramWalk.dataset.city || "Ayodhya";
  const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)");
  const labels = [
    ["AN EVENING IN AYODHYA", couple, date ? date.toUpperCase() + " · " + city.toUpperCase() : city.toUpperCase(), "Walk toward the temple ↓", "ARRIVAL"],
    ["THE FAMILY BLESSING", "A moment together", "WITH THE BLESSINGS OF OUR FAMILIES", "See the celebrations ↓", "THE BLESSING"],
    ["BY THE SARAYU", "Join us in Ayodhya", date ? date.toUpperCase() + " · " + city.toUpperCase() : city.toUpperCase(), "Open the invitation ↓", "THE CELEBRATION"],
  ];
  let active = 0;
  function show(index, amount) {
    active = Math.max(0, Math.min(2, index));
    scenes.forEach((scene, i) => scene.classList.toggle("is-active", i === active));
    kicker.textContent = labels[active][0];
    title.textContent = labels[active][1];
    subtitle.textContent = labels[active][2];
    progress.textContent = labels[active][4] + " · " + (active + 1) + " / 3";
    next.textContent = labels[active][3];
    meter.style.setProperty("--ram-progress", String(amount ?? active / 2));
  }
  function update() {
    if (prefersReduced.matches) return;
    const travel = Math.max(1, runway.offsetHeight - ramWalk.offsetHeight);
    const amount = Math.max(0, Math.min(1, -runway.getBoundingClientRect().top / travel));
    show(Math.min(2, Math.floor(amount * 3)), amount);
  }
  let queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  }
  next.addEventListener("click", () => {
    if (active < 2 && !prefersReduced.matches) {
      const travel = runway.offsetHeight - ramWalk.offsetHeight;
      const target = runway.getBoundingClientRect().top + window.scrollY + travel * ((active + 1) / 3 + .02);
      window.scrollTo({ top:target, behavior:"smooth" });
    } else if (active < 2) {
      show(active + 1, (active + 1) / 2);
    } else {
      document.querySelector("#events")?.scrollIntoView({ behavior:prefersReduced.matches ? "auto" : "smooth" });
    }
  });
  window.addEventListener("scroll", onScroll, { passive:true });
  window.addEventListener("resize", onScroll);
  onScroll();
}
