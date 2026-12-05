// Add a discoverable path from the existing exported homepage to the live demo gallery.
(() => {
  const readySlugs = ["ayodhya", "walk-ram-mandir", "ivory", "jharokha", "walk-shalimar"];

  const organizeInvites = () => {
    const trending = document.querySelector('section[aria-labelledby="trending-title"]');
    if (!trending || trending.dataset.catalogOrganized === "true") return Boolean(trending);

    const mobileLinks = [...trending.querySelectorAll('a[data-cta^="invite_card_"]')];
    const desktopLinks = [...trending.querySelectorAll('a[data-cta^="invite_tile_"]')];
    if (!desktopLinks.length) return false;

    // The mobile carousel's "See more" item only expands the unsorted catalog.
    trending.querySelectorAll('button[data-cta="home_trending_more"]').forEach(button => button.remove());
    const mobileTracks = new Map();
    for (const link of mobileLinks) {
      const slug = new URL(link.href, location.href).pathname.split("/").filter(Boolean).pop();
      const card = link.closest(".group");
      if (!card?.parentElement) continue;
      if (!readySlugs.includes(slug)) {
        card.remove();
        continue;
      }
      const track = card.parentElement;
      if (!mobileTracks.has(track)) mobileTracks.set(track, new Map());
      mobileTracks.get(track).set(slug, card);
    }

    const desktopTrack = desktopLinks[0].closest(".group")?.parentElement;
    if (!desktopTrack) return false;
    const soonSection = document.createElement("section");
    soonSection.className = "home-coming-soon";
    soonSection.setAttribute("aria-labelledby", "home-coming-soon-title");
    soonSection.innerHTML = `<div class="home-coming-soon__heading"><p>MORE DESIGNS ON THE WAY</p><h2 id="home-coming-soon-title">Coming soon</h2><span>The original invitation cards stay here with their artwork and preview controls. These designs are next in line for recreated previews.</span></div><div class="mt-7"><div class="home-coming-soon__grid"></div></div>`;
    const soonGrid = soonSection.querySelector(".home-coming-soon__grid");
    soonGrid.className = desktopTrack.className;

    const readyCards = new Map();
    for (const link of desktopLinks) {
      const slug = new URL(link.href, location.href).pathname.split("/").filter(Boolean).pop();
      const card = link.closest(".group");
      if (!card) continue;
      if (readySlugs.includes(slug)) {
        readyCards.set(slug, card);
        continue;
      }

      // The exported page keeps later cards in the DOM with a hidden class. Restore
      // those cards in the upcoming section instead of replacing them with name tiles.
      card.classList.remove("hidden");
      const imageFrame = link.querySelector("[data-preview]")?.parentElement;
      if (imageFrame && !imageFrame.querySelector(".home-coming-soon__badge")) {
        const badge = document.createElement("span");
        badge.className = "home-coming-soon__badge";
        badge.textContent = "Coming soon";
        imageFrame.append(badge);
      }
      soonGrid.append(card);
    }

    const walkThrough = document.querySelector('section[aria-labelledby="walk-title"]');
    const shalimarSource = walkThrough?.querySelector('a[href^="/invites/walk-shalimar"]')?.closest(".group");
    if (walkThrough) {
      for (const link of [...walkThrough.querySelectorAll('a[href^="/invites/"]')]) {
        const slug = new URL(link.href, location.href).pathname.split("/").filter(Boolean).pop();
        if (readySlugs.includes(slug)) continue;
        const card = link.closest(".group");
        if (card) card.remove();
        else link.remove();
      }
    }

    for (const slug of readySlugs) {
      const card = readyCards.get(slug);
      if (card) desktopTrack.append(card);
    }
    if (shalimarSource) {
      const desktopCard = shalimarSource.cloneNode(true);
      desktopCard.className = "group relative";
      desktopCard.querySelectorAll('a[href]').forEach(link => {
        link.href = "/invites/walk-shalimar/";
        link.dataset.cta = link.dataset.cta?.includes("preview") ? "invite_tile_preview_walk-shalimar" : "invite_tile_walk-shalimar";
      });
      desktopTrack.append(desktopCard);

      for (const [track, mobileReadyCards] of mobileTracks) {
        for (const slug of readySlugs) {
          const card = mobileReadyCards.get(slug);
          if (card) track.append(card);
        }
        const mobileCard = shalimarSource.cloneNode(true);
        mobileCard.className = "group relative w-[72%] shrink-0 snap-center";
        mobileCard.querySelectorAll('a[href]').forEach(link => {
          link.href = "/invites/walk-shalimar/";
          link.dataset.cta = link.dataset.cta?.includes("preview") ? "invite_card_preview_walk-shalimar" : "invite_card_walk-shalimar";
        });
        track.append(mobileCard);
      }
    }

    if (!document.querySelector("#home-coming-soon-styles")) {
      const style = document.createElement("style");
      style.id = "home-coming-soon-styles";
      style.textContent = `.home-coming-soon{margin-top:3.5rem;padding:2.5rem 0 1rem;border-top:1px solid #e7ddd5}.home-coming-soon__heading{max-width:44rem;margin-bottom:1.5rem}.home-coming-soon__heading>p{margin:0 0 .55rem;color:#877b70;font-size:11px;font-weight:700;letter-spacing:.16em}.home-coming-soon__heading h2{margin:0;color:#271719;font-family:var(--font-newsreader),Georgia,serif;font-size:clamp(2rem,4vw,2.6rem);font-weight:400}.home-coming-soon__heading>span{display:block;margin-top:.65rem;color:#766c68;font-size:15px;line-height:1.6}.home-coming-soon__badge{position:absolute;top:.75rem;right:.75rem;z-index:20;border-radius:999px;background:rgba(26,11,13,.82);padding:.38rem .65rem;color:white;font:600 11px/1.1 system-ui,sans-serif;letter-spacing:.04em;box-shadow:0 3px 12px rgba(0,0,0,.22)}@media(max-width:640px){.home-coming-soon{margin-top:2.75rem;padding-top:2rem}}`;
      document.head.append(style);
    }

    trending.after(soonSection);
    trending.dataset.catalogOrganized = "true";
    return true;
  };

  const mount = () => {
    const organized = organizeInvites();
    const actions = document.querySelector("#hero-cta");
    if (!actions) return false;
    if (actions.querySelector('[data-cta="home_showcase"]')) return organized;
    const link = document.createElement("a");
    link.href = "/showcase/";
    link.dataset.cta = "home_showcase";
    link.className = "btn btn-outline";
    link.textContent = "Explore invitation samples";
    actions.append(link);
    return true;
  };
  const startAfterHydration = () => {
    window.setTimeout(() => {
      if (mount() && document.querySelector('section[aria-labelledby="trending-title"]')?.dataset.catalogOrganized === "true") return;
      const observer = new MutationObserver(() => {
        if (mount() && document.querySelector('section[aria-labelledby="trending-title"]')?.dataset.catalogOrganized === "true") observer.disconnect();
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
      window.setTimeout(() => observer.disconnect(), 20000);
    }, 1800);
  };
  if (document.readyState === "complete") startAfterHydration();
  else window.addEventListener("load", startAfterHydration, { once: true });
})();
