const filters = document.querySelector("#filters");
const details = document.querySelector("#details");
const results = document.querySelector("#designs");
const count = document.querySelector("#result-count");
const cardTemplate = document.querySelector("#design-card");

function fillOptions(field, key) {
  for (const value of new Set(invitationDesigns.map(design => design[key]))) {
    field.add(new Option(value, value));
  }
}

function makeCard(design) {
  const card = cardTemplate.content.firstElementChild.cloneNode(true);
  card.querySelector("img").src = design.cover;
  card.querySelector(".card-meta").textContent = design.occasion + " · " + design.mode;
  card.querySelector("h2").textContent = design.name;
  card.querySelector(".card-action").textContent = design.action;
  for (const link of card.querySelectorAll("a")) {
    link.setAttribute("aria-label", "Open " + design.name + " interactive invitation");
  }
  return { design, card, links: card.querySelectorAll("a") };
}

const cards = invitationDesigns.map(makeCard);

function updateLinks() {
  const names = details.elements.names.value.trim();
  const city = details.elements.city.value.trim();
  const date = details.elements.date.value;
  for (const { design, links } of cards) {
    const params = new URLSearchParams({ design: design.slug, names, city, date });
    for (const link of links) link.href = "template.html?" + params;
  }
}

function updateFilters() {
  const search = filters.elements.search.value.trim().toLocaleLowerCase();
  const occasion = filters.elements.occasion.value;
  const mode = filters.elements.mode.value;
  let visible = 0;
  for (const { design, card } of cards) {
    const matches = (!occasion || design.occasion === occasion) && (!mode || design.mode === mode) &&
      [design.name, design.action, design.note, design.mode, design.occasion].join(" ").toLocaleLowerCase().includes(search);
    card.hidden = !matches;
    if (matches) visible++;
  }
  count.textContent = visible === 0 ? "No designs match these filters." : visible + " of " + cards.length + " designs";
}

fillOptions(filters.elements.occasion, "occasion");
fillOptions(filters.elements.mode, "mode");
results.append(...cards.map(({ card }) => card));
filters.addEventListener("input", updateFilters);
filters.addEventListener("submit", event => event.preventDefault());
details.addEventListener("input", updateLinks);
details.addEventListener("submit", event => event.preventDefault());
updateLinks();
updateFilters();
