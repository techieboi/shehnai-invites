// Add a discoverable path from the existing exported homepage to the live demo gallery.
(() => {
  const mount = () => {
    const actions = document.querySelector("#hero-cta");
    if (!actions || actions.querySelector('[data-cta="home_showcase"]')) return Boolean(actions);
    const link = document.createElement("a");
    link.href = "/showcase/";
    link.dataset.cta = "home_showcase";
    link.className = "btn btn-outline";
    link.textContent = "Explore invitation samples";
    actions.append(link);
    return true;
  };
  if (mount()) return;
  const observer = new MutationObserver(() => { if (mount()) observer.disconnect(); });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  window.setTimeout(() => observer.disconnect(), 10000);
})();
