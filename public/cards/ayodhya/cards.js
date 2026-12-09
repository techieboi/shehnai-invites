"use strict";

const form = document.querySelector("#card-form");
const section = document.querySelector("#preview-section");
const cards = document.querySelector("#cards");
const websiteForm = document.querySelector("#website-form");
const videoLink = document.querySelector("#make-video");
const packageDesigns = document.querySelector("#package-designs");
const query = new URLSearchParams(location.search);
const themes = {
  deepotsav:{name:"Deepotsav",style:"deepotsav",slug:"ayodhya",city:"Ayodhya",glow:"#735238",ink:"#17182a",gold:"#c9973f",light:"#fff1d4"},
  ayodhya:{name:"Ayodhya Dham",style:"ayodhya",slug:"walk-ram-mandir",city:"Ayodhya",glow:"#50323b",ink:"#11162b",gold:"#d8b774",light:"#fff4dd"},
  ivory:{name:"Ivory",style:"ivory",slug:"ivory",city:"Jaipur",glow:"#b9a27e",ink:"#4b3b31",gold:"#a58b5e",light:"#fffaf0"},
  jharokha:{name:"Jharokha",style:"jharokha",slug:"jharokha",city:"Jaipur",glow:"#7b4b40",ink:"#21182b",gold:"#d3ad69",light:"#fff1d4"},
  shalimar:{name:"Shalimar",style:"shalimar",slug:"walk-shalimar",city:"Srinagar",glow:"#3d6652",ink:"#121e29",gold:"#c7a663",light:"#f8f0d9"},
};
const requestedPackage = query.get("packageSlug");
const packageTheme = Object.values(themes).find(item => item.slug === requestedPackage);
const theme = packageTheme || themes[query.get("design")] || themes.ayodhya;
const packageSlug = theme.slug;
const packageArtwork = [
  { title:"Save the date", file:"save-the-date.webp", story:false },
  { title:"Printed invitation", file:"printed-invitation.webp", story:false },
  { title:"Haldi", file:"haldi.webp", story:false },
  { title:"Sangeet", file:"sangeet.webp", story:false },
  { title:"Instagram story", file:"instagram-story.webp", story:true },
];
let cardSet = [];

function xml(value) {
  return String(value ?? "").replace(/[&<>\"']/g, character => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "\"":"&quot;", "'":"&apos;" })[character]);
}
function fullDate(value) {
  if (!value) return "YOUR WEDDING DATE";
  return new Intl.DateTimeFormat("en-IN", { day:"numeric", month:"long", year:"numeric", timeZone:"UTC" }).format(new Date(value + "T12:00:00Z"));
}
function shareDate(value) {
  if (!value) return "AYODHYA · YOUR WEDDING DAY";
  return new Intl.DateTimeFormat("en-IN", { day:"numeric", month:"short", year:"numeric", timeZone:"UTC" }).format(new Date(value + "T12:00:00Z")).toUpperCase() + " · AYODHYA";
}
function imageFor(card) {
  const width = 1080;
  const height = card.story ? 1920 : 1350;
  const center = Math.round(height * .48);
  const coupleSize = card.bride.length + card.groom.length > 26 ? 62 : 78;
  const text = card.kind === "wedding"
    ? '<text x="540" y="' + (center - 145) + '" class="small">TOGETHER WITH OUR FAMILIES</text><text x="540" y="' + (center - 35) + '" class="body">' + xml(card.message) + '</text><text x="540" y="' + (center + 105) + '" class="names" font-size="' + coupleSize + '">' + xml(card.bride) + '</text><text x="540" y="' + (center + 180) + '" class="amp">&amp;</text><text x="540" y="' + (center + 260) + '" class="names" font-size="' + coupleSize + '">' + xml(card.groom) + '</text><text x="540" y="' + (center + 365) + '" class="small">INVITE YOU TO CELEBRATE</text>'
    : card.kind === "event"
      ? '<text x="540" y="' + (center - 120) + '" class="small">THE CELEBRATIONS</text><text x="540" y="' + (center + 15) + '" class="names" font-size="76">' + xml(card.title) + '</text><text x="540" y="' + (center + 125) + '" class="body">' + xml(card.when || shareDate(card.date)) + '</text><text x="540" y="' + (center + 205) + '" class="body">' + xml(card.where || card.city) + '</text><text x="540" y="' + (center + 340) + '" class="small">' + xml(card.bride) + ' &amp; ' + xml(card.groom) + '</text>'
      : '<text x="540" y="' + (center - 150) + '" class="small">' + xml(card.title.toUpperCase()) + '</text><text x="540" y="' + (center - 20) + '" class="names" font-size="' + coupleSize + '">' + xml(card.bride) + '</text><text x="540" y="' + (center + 60) + '" class="amp">&amp;</text><text x="540" y="' + (center + 145) + '" class="names" font-size="' + coupleSize + '">' + xml(card.groom) + '</text><text x="540" y="' + (center + 250) + '" class="body">' + xml(card.date ? fullDate(card.date) : "AYODHYA · 2027") + '</text><text x="540" y="' + (center + 330) + '" class="small">AYODHYA DHAM</text>';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '"><defs><radialGradient id="night"><stop stop-color="#50323b"/><stop offset="1" stop-color="#11162b"/></radialGradient><pattern id="stars" width="116" height="116" patternUnits="userSpaceOnUse"><circle cx="16" cy="20" r="2" fill="#f1d39d" opacity=".55"/><circle cx="85" cy="74" r="1.5" fill="#fff2d7" opacity=".42"/></pattern></defs><rect width="1080" height="' + height + '" fill="url(#night)"/><rect width="1080" height="' + height + '" fill="url(#stars)"/><rect x="47" y="47" width="986" height="' + (height-94) + '" rx="8" fill="none" stroke="#d8b774" stroke-width="3"/><rect x="64" y="64" width="952" height="' + (height-128) + '" rx="6" fill="none" stroke="#e8d3a0" stroke-width="1"/><path d="M140 145 Q540 35 940 145 M140 ' + (height-145) + ' Q540 ' + (height-35) + ' 940 ' + (height-145) + '" fill="none" stroke="#d8b774" stroke-width="2" opacity=".8"/><circle cx="540" cy="' + (center-275) + '" r="36" fill="none" stroke="#e8d3a0" stroke-width="2"/><path d="M540 ' + (center-301) + 'l17 26-17 26-17-26z" fill="#d8b774"/>' + text + '<text x="540" y="' + (height-105) + '" class="small">SHEHNAI INVITES · AYODHYA DHAM</text><style>.small{font:600 24px Arial,sans-serif;letter-spacing:5px;fill:#e4ca91;text-anchor:middle}.body{font:400 31px Georgia,serif;fill:#f8edda;text-anchor:middle}.names{font:500 78px Georgia,serif;fill:#fff4dd;text-anchor:middle}.amp{font:italic 44px Georgia,serif;fill:#dfbd80;text-anchor:middle}</style></svg>';
}
const baseImageFor = imageFor;
imageFor = card => baseImageFor(card)
  .replaceAll("#50323b", theme.glow).replaceAll("#11162b", theme.ink)
  .replaceAll("#d8b774", theme.gold).replaceAll("#e8d3a0", theme.light)
  .replaceAll("#e4ca91", theme.gold).replaceAll("#f8edda", theme.light)
  .replaceAll("#fff4dd", theme.light).replaceAll("#dfbd80", theme.gold)
  .replaceAll("AYODHYA DHAM", theme.name.toUpperCase()).replaceAll("AYODHYA", theme.city.toUpperCase());
const baseShareDate = shareDate;
shareDate = value => baseShareDate(value).replaceAll("AYODHYA", theme.city.toUpperCase());

function downloadSvg(card) {
  const blob = new Blob([imageFor(card)], { type:"image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "shehnai-" + theme.slug + "-" + card.slug + ".svg";
  link.click();
  URL.revokeObjectURL(url);
}
function downloadPng(card) {
  const url = URL.createObjectURL(new Blob([imageFor(card)], { type:"image/svg+xml;charset=utf-8" }));
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = card.story ? 1920 : 1350;
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    canvas.toBlob(blob => {
      if (!blob) return;
      const pngUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = pngUrl;
      link.download = "shehnai-" + theme.slug + "-" + card.slug + ".png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
    }, "image/png");
  };
  image.onerror = () => URL.revokeObjectURL(url);
  image.src = url;
}
function keepDraft(data) {
  sessionStorage.setItem("shehnai-package-draft", JSON.stringify({
    bride:data.bride, groom:data.groom, date:data.date, time:"17:30", style:theme.style, occasion:"wedding", venue:data.venue,
  }));
}
function eventLine(name, when, where) {
  return [name, when || "", where || "", ""].join(" | ");
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  keepDraft(data);
  const date = fullDate(data.date);
  cardSet = [
    { title:"Save the date", slug:"save-the-date", kind:"save", bride:data.bride, groom:data.groom, date:data.date, city:data.city },
    { title:"Wedding invitation", slug:"wedding-invitation", kind:"wedding", bride:data.bride, groom:data.groom, date:data.date, city:data.city, venue:data.venue, message:data.message },
    { title:data.event1, slug:"function-1", kind:"event", bride:data.bride, groom:data.groom, date:data.date, city:data.city, when:data.event1when, where:data.event1where },
    { title:data.event2, slug:"function-2", kind:"event", bride:data.bride, groom:data.groom, date:data.date, city:data.city, when:data.event2when, where:data.event2where },
    { title:"Instagram story", slug:"instagram-story", kind:"story", story:true, bride:data.bride, groom:data.groom, date:data.date, city:data.city },
  ];
  document.querySelector("#package-artwork-title").textContent = `${theme.name} package artwork`;
  packageDesigns.replaceChildren();
  packageArtwork.forEach(art => {
    const item = document.createElement("article");
    item.className = "package-artwork-card";
    const preview = document.createElement("div");
    preview.className = "package-artwork-preview" + (art.story ? " story" : "");
    const image = document.createElement("img");
    image.src = `/invites/packages/${encodeURIComponent(packageSlug)}/${art.file}`;
    image.alt = `${theme.name} ${art.title} design`;
    image.loading = "lazy";
    preview.append(image);
    const label = document.createElement("h4");
    label.textContent = art.title;
    item.append(preview, label);
    packageDesigns.append(item);
  });
  cards.replaceChildren();
  cardSet.forEach((card, index) => {
    const item = document.createElement("article");
    item.className = "card-item";
    item.innerHTML = '<h3>' + xml(card.title) + '</h3><div class="card-preview' + (card.story ? ' story' : '') + '"><img alt="' + xml(card.title) + ' preview"></div><button class="button" type="button" data-card-index="' + index + '">Download PNG</button>';
    item.querySelector("img").src = URL.createObjectURL(new Blob([imageFor(card)], { type:"image/svg+xml" }));
    item.querySelector("button").addEventListener("click", () => downloadPng(card));
    cards.append(item);
  });
  const websiteData = {
    bride:data.bride, groom:data.groom, date:data.date, time:"17:30", occasion:"wedding", style:theme.style,
    note:data.message, events:[eventLine(data.event1,data.event1when,data.event1where), eventLine(data.event2,data.event2when,data.event2where), eventLine("Wedding ceremony",date,data.venue)].join("\n"),
  };
  Object.entries(websiteData).forEach(([key,value]) => { const input = websiteForm.elements.namedItem(key); if (input) input.value = value; });
  keepDraft(data);
  section.hidden = false;
  section.scrollIntoView({ behavior:"smooth", block:"start" });
});

document.querySelector("#print-set").addEventListener("click", () => window.print());
document.querySelector("#make-website").addEventListener("click", () => websiteForm.requestSubmit());
videoLink.addEventListener("click", () => {
  keepDraft(Object.fromEntries(new FormData(form)));
});
form.addEventListener("input", () => keepDraft(Object.fromEntries(new FormData(form))));
document.title = `Create ${theme.name} wedding cards | Shehnai Invites`;
document.querySelector('.brand small').textContent = theme.name.toUpperCase();
document.querySelector('.brand').href = `/invites/${packageSlug}/`;
document.querySelector('header>a:last-child').href = `/invites/${packageSlug}/`;
document.querySelector('.intro .eyebrow').textContent = `A MATCHING ${theme.name.toUpperCase()} SET, IN YOUR NAMES`;
document.querySelector('#preview-section .eyebrow').textContent = `YOUR ${theme.name.toUpperCase()} SET`;
videoLink.href = `/video?design=${encodeURIComponent(theme.style)}`;
document.documentElement.style.setProperty('--wine', theme.gold);
document.documentElement.style.setProperty('--gold', theme.gold);
const cityInput = form.elements.namedItem('city');
if (cityInput && !query.has('city')) cityInput.value = theme.city;
const dateInput = form.elements.namedItem("date");
if (!dateInput.value) {
  const suggested = new Date();
  suggested.setDate(suggested.getDate() + 90);
  dateInput.value = new Date(suggested.getTime() - suggested.getTimezoneOffset() * 60000).toISOString().slice(0,10);
}
