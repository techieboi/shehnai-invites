(() => {
  const params = new URLSearchParams(location.search);
  const design = invitationDesigns.find(item => item.slug === params.get("design")) || invitationDesigns[0];
  const names = (params.get("names") || "Aanya & Rohan").trim().slice(0, 100) || "Aanya & Rohan";
  const city = (params.get("city") || "Jaipur").trim().slice(0, 80) || "Jaipur";
  const requestedDate = params.get("date") || "";
  const chosenDate = /^20\d\d-\d\d-\d\d$/.test(requestedDate) ? new Date(requestedDate + "T00:00:00Z") : null;
  const date = chosenDate && !Number.isNaN(chosenDate.getTime()) && chosenDate.toISOString().slice(0, 10) === requestedDate
    ? chosenDate : new Date("2027-11-21T00:00:00Z");
  const teaser = design.occasion === "Save the date";
  const copy = {
    Wedding: "Together with our families, we invite you to celebrate our wedding.",
    Nikah: "Together with our families, we invite you to join us for our nikah.",
    "Anand Karaj": "With our families, we invite you to join us for our Anand Karaj.",
    "Save the date": "We’re getting married and would love to celebrate with you. Formal invitation to follow.",
    Engagement: "Join us as we exchange rings and celebrate with our families.",
    "Haldi & Mehndi": "Join us for haldi, henna, and an afternoon with our families.",
  };
  const schedules = {
    Wedding: [["Mehndi", -2, "16:00", "Bright festive wear"], ["Sangeet", -1, "19:00", "Festive evening wear"], ["Wedding ceremony", 0, "17:30", "Traditional attire"]],
    Nikah: [["Nikah ceremony", 0, "17:30", "Traditional attire"], ["Dinner", 0, "19:30", "Festive evening wear"]],
    "Anand Karaj": [["Anand Karaj", 0, "10:00", "Traditional attire"], ["Langar", 0, "12:00", "Please bring a head covering"]],
    Engagement: [["Ring ceremony", 0, "16:00", "Festive attire"], ["Dinner", 0, "18:30", "Festive attire"]],
    "Haldi & Mehndi": [["Haldi", 0, "13:00", "Yellow festive wear"], ["Mehndi", 0, "16:00", "Colorful festive wear"]],
    "Save the date": [],
  };
  const knownHero = new Set(["resham", "jharokha", "pichwai", "ivory"]);
  const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "full", timeZone: "UTC" });
  const monthFormat = new Intl.DateTimeFormat("en-IN", { month: "long", timeZone: "UTC" });
  const timeFormat = new Intl.DateTimeFormat("en-IN", { timeStyle: "short", timeZone: "Asia/Kolkata" });
  const $ = selector => document.querySelector(selector);
  const set = (selector, value) => { $(selector).textContent = value; };
  const clone = id => $(id).content.firstElementChild.cloneNode(true);
  const dayKey = day => day.toISOString().slice(0, 10);
  const stamp = instant => instant.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const calendar = (button, title, start) => Object.assign(button.dataset, { title, start, venue: city });

  document.title = names + " · " + design.name;
  document.body.dataset.motion = design.motion;
  document.body.dataset.format = design.mode;
  document.body.style.setProperty("--cover", 'url("' + design.cover + '")');
  set(".gate-caption p", design.name + " · " + design.occasion);
  set(".open-button", design.action);
  set("#welcome", teaser ? "Save the date for" : "Please join us");
  set("h1", names);
  set(".city", city);
  set("#invite-copy", copy[design.occasion]);
  set(".monogram", names.split(/[&+]/).map(part => part.trim().charAt(0)).join("").slice(0, 3));
  set("#formal-names", names);
  set("#formal-date", dateFormat.format(date) + " · " + city);
  set(".date-detail p", dateFormat.format(date) + " · " + city);

  const hero = $(".hero");
  const artwork = $(".hero-art");
  function useCoverArt() {
    hero.classList.add("cover-art");
    artwork.src = design.cover;
  }
  if (knownHero.has(design.slug)) {
    artwork.addEventListener("error", useCoverArt, { once: true });
    artwork.src = "https://assets.saath.studio/invite/themes/" + design.slug + "/hero.webp";
  } else {
    useCoverArt();
  }
  const source = $("#reference");
  source.href = "https://saath.studio/invites/" + design.slug;

  const effects = $(".gate-effects");
  for (let index = 0; index < 9; index++) {
    const particle = document.createElement("i");
    particle.style.setProperty("--i", index);
    particle.style.setProperty("--angle", (index - 4) * 19 + "deg");
    effects.append(particle);
  }

  const dateValues = [String(date.getUTCDate()), monthFormat.format(date), String(date.getUTCFullYear())];
  document.querySelectorAll(".scratch").forEach((card, index) => {
    card.dataset.value = dateValues[index];
    card.setAttribute("aria-label", "Scratch to reveal the " + card.dataset.label.toLowerCase());
    card.querySelector("span").textContent = dateValues[index];
  });

  const events = schedules[design.occasion].map(([name, offset, time, note]) => {
    const day = new Date(date.getTime() + offset * 86400000);
    const start = new Date(dayKey(day) + "T" + time + ":00+05:30");
    return { name, day, start, note };
  });
  const mainEvent = events.find(event => event.day.getTime() === date.getTime());
  calendar($(".date-detail .calendar"), names + " · " + design.occasion, mainEvent ? stamp(mainEvent.start) : dayKey(date).replaceAll("-", ""));
  if (mainEvent) set(".date-detail p", dateFormat.format(date) + " · " + timeFormat.format(mainEvent.start) + " IST · " + city);

  for (const event of events) {
    const card = clone("#event-template");
    card.querySelector(".label").textContent = dateFormat.format(event.day) + " · " + timeFormat.format(event.start) + " IST";
    card.querySelector("h3").textContent = event.name;
    card.querySelector(".event-description").textContent = city + " · " + event.note;
    calendar(card.querySelector("button"), event.name + " · " + names, stamp(event.start));
    $(".events").append(card);

    const row = clone("#count-template");
    row.dataset.event = event.name;
    row.querySelector("span").textContent = event.name;
    const [less, more] = row.querySelectorAll("button");
    less.setAttribute("aria-label", "One fewer for " + event.name);
    more.setAttribute("aria-label", "One more for " + event.name);
    $("#guest-counts").append(row);
  }
  set("#venue", city);
  $("#map").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(city);
  if (teaser) {
    for (const selector of ["#schedule", "#location", "#reply"]) $(selector).remove();
  }
  $(".countdown").dataset.start = (events[0]?.start || date).toISOString();
  set("#timer > p", events.length ? "Until " + events[0].name.toLowerCase() : "Until the wedding");

  let first = $("#date");
  if (design.mode === "Film" && design.video) {
    first = $(".film-section");
    first.hidden = false;
    first.querySelector("video").src = design.video;
    first.querySelector("video").poster = design.cover;
  }
  if (design.mode === "Walk-through") {
    first = $(".walk-section");
    first.hidden = false;
    const film = first.querySelector("video");
    const still = first.querySelector("img");
    const caption = first.querySelector(".walk-caption");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    still.hidden = false;
    still.src = design.cover;
    if (design.video) {
      film.src = design.video;
      film.poster = design.cover;
      film.hidden = false;
      film.addEventListener("error", () => { film.hidden = true; }, { once: true });
    }
    const captions = [design.action, design.name, "Continue to reveal the date"];
    let pending = false;
    function updateWalk() {
      pending = false;
      const bounds = first.getBoundingClientRect();
      const travel = Math.max(1, bounds.height - innerHeight);
      const progress = Math.min(1, Math.max(0, -bounds.top / travel));
      caption.textContent = captions[Math.min(2, Math.floor(progress * 3))];
      first.style.setProperty("--walk-progress", motion.matches ? "0" : progress.toFixed(3));
      if (!motion.matches && Number.isFinite(film.duration) && !film.seeking) {
        const frame = progress * Math.max(0, film.duration - 0.08);
        if (Math.abs(film.currentTime - frame) > 0.1) film.currentTime = frame;
      }
    }
    function onScroll() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(updateWalk);
    }
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    film.addEventListener("loadedmetadata", onScroll);
    film.addEventListener("seeked", onScroll);
    updateWalk();
  }
  if (first !== $("#date")) first.id = "first-section";
  $(".scroll-cue").href = "#" + first.id;
})();
