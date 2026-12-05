const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const gate = document.querySelector(".gate");
const invitation = document.querySelector(".invite");
const openButton = document.querySelector(".open-button");
const skip = document.querySelector(".skip");
gate.hidden = false;
invitation.inert = true;

function openInvitation(animate) {
  if (gate.classList.contains("opening")) return;
  gate.classList.add("opening");
  openButton.disabled = true;
  const finish = () => {
    gate.hidden = true;
    invitation.inert = false;
    invitation.classList.add("opened");
    invitation.querySelector("h1").focus({ preventScroll: true });
  };
  if (animate && !reduceMotion) setTimeout(finish, 950);
  else finish();
}

openButton.addEventListener("click", () => openInvitation(true));
skip.addEventListener("click", event => {
  event.preventDefault();
  openInvitation(false);
});

if ("IntersectionObserver" in window && !reduceMotion) {
  document.documentElement.classList.add("js");
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("visible");
      reveals.unobserve(entry.target);
    }
  }, { threshold: 0.13 });
  document.querySelectorAll(".reveal").forEach(element => reveals.observe(element));
}

const cards = [...document.querySelectorAll(".scratch")];
const dateDetails = document.querySelector(".date-detail");
cards.forEach(card => {
  const canvas = card.querySelector("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const size = canvas.width;
  const foil = context.createLinearGradient(0, 0, size, size);
  foil.addColorStop(0, "#846025");
  foil.addColorStop(0.28, "#c29a49");
  foil.addColorStop(0.49, "#f5df9d");
  foil.addColorStop(0.63, "#c3a04d");
  foil.addColorStop(1, "#a87630");
  context.fillStyle = foil;
  context.fillRect(0, 0, size, size);
  for (let dot = 0; dot < 1700; dot++) {
    context.fillStyle = dot % 2 ? "#fff4bc55" : "#6d4c2533";
    context.fillRect(Math.random() * size, Math.random() * size, 1.2, 1.2);
  }
  context.strokeStyle = "#fff3be";
  context.strokeRect(8, 8, size - 16, size - 16);
  context.fillStyle = "#fff2c4";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "27px Georgia";
  context.fillText("✦", size / 2, size / 2);

  let previous = null;
  let activePointer = null;
  function reveal() {
    canvas.hidden = true;
    card.dataset.revealed = "true";
    card.setAttribute("aria-label", card.dataset.label + ": " + card.dataset.value);
    if (cards.every(item => item.dataset.revealed)) dateDetails.hidden = false;
  }

  function erase(event) {
    const box = canvas.getBoundingClientRect();
    const point = [(event.clientX - box.left) * size / box.width, (event.clientY - box.top) * size / box.height];
    const start = previous || point;
    context.globalCompositeOperation = "destination-out";
    context.lineWidth = 32;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(...start);
    context.lineTo(point[0] + 0.05, point[1]);
    context.stroke();
    previous = point;
    const pixels = context.getImageData(0, 0, size, size).data;
    let cleared = 0;
    for (let alpha = 3; alpha < pixels.length; alpha += 16) {
      if (pixels[alpha] === 0) cleared++;
    }
    if (cleared >= size * size * 0.085) reveal();
  }

  card.addEventListener("pointerdown", event => {
    if (card.dataset.revealed || event.button !== 0 || activePointer !== null) return;
    activePointer = event.pointerId;
    card.setPointerCapture(activePointer);
    erase(event);
  });
  card.addEventListener("pointermove", event => {
    if (event.pointerId === activePointer && !card.dataset.revealed) erase(event);
  });
  card.addEventListener("lostpointercapture", () => {
    activePointer = null;
    previous = null;
  });
  card.addEventListener("click", event => {
    if (event.detail === 0) reveal();
  });
});

function calendarEscape(value) {
  return value.replaceAll("\\", "\\\\").replaceAll("\n", "\\n").replaceAll(",", "\\,").replaceAll(";", "\\;");
}

document.querySelectorAll(".calendar").forEach(button => {
  button.addEventListener("click", () => {
    const { title, start, venue } = button.dataset;
    const timestamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Shehnai Invites//Approval samples//EN",
      "BEGIN:VEVENT", `UID:${start}-${document.body.className}@shehnai-sample.local`, `DTSTAMP:${timestamp}`,
      start.length === 8 ? `DTSTART;VALUE=DATE:${start}` : `DTSTART:${start}`,
      `SUMMARY:${calendarEscape(title)}`, `LOCATION:${calendarEscape(venue)}`, "END:VEVENT", "END:VCALENDAR", ""];
    const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "invitation.ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
});

const countdown = document.querySelector(".countdown");
if (countdown) {
  const update = () => {
    const seconds = Math.max(0, Math.floor((Date.parse(countdown.dataset.start) - Date.now()) / 1000));
    const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
    countdown.querySelectorAll("strong").forEach((element, index) => { element.textContent = values[index]; });
  };
  update();
  setInterval(update, 1000);
}

const reply = document.querySelector(".rsvp");
if (reply) {
  const rows = [...reply.querySelectorAll(".reply-row")];
  rows.forEach(row => {
    const count = row.querySelector("output");
    const buttons = [...row.querySelectorAll("button")];
    buttons.forEach(button => {
      button.addEventListener("click", () => {
        count.value = Math.max(0, Number(count.value) + Number(button.dataset.step));
        buttons[0].disabled = Number(count.value) === 0;
      });
    });
  });
  reply.addEventListener("submit", event => {
    event.preventDefault();
    const name = reply.elements.guest.value.trim();
    if (!name) return;
    const preview = reply.querySelector("pre");
    preview.textContent = [name, ...rows.map(row => row.dataset.event + ": " + row.querySelector("output").value)].join("\n");
    preview.parentElement.hidden = false;
  });
}
