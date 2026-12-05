const cards = [...document.querySelectorAll(".card")];
const buttons = [...document.querySelectorAll(".filter")];
const count = document.querySelector("#result-count");

function filterCards(kind) {
  let shown = 0;
  for (const card of cards) {
    const visible = kind === "all" || card.dataset.kind === kind;
    card.hidden = !visible;
    shown += Number(visible);
  }
  count.textContent = `${shown} interactive ${shown === 1 ? "sample" : "samples"}`;
  for (const button of buttons) {
    const active = button.dataset.filter === kind;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  }
}

for (const button of buttons) button.addEventListener("click", () => filterCards(button.dataset.filter));
filterCards("all");
