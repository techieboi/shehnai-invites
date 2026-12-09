(() => {
  const body = document.body;
  const slug = body.dataset.recreation || location.pathname.split('/').filter(Boolean).at(-1);
  const $ = selector => document.querySelector(selector);
  const text = (selector, value) => { const node = $(selector); if (node) node.textContent = value ?? ''; };
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const linkTo = (style, packageSlug) => `/cards/ayodhya/?design=${encodeURIComponent(style)}&packageSlug=${encodeURIComponent(packageSlug)}`;

  fetch('/invites/recreations.json?preview-source=saath-v2', { cache: 'no-store' }).then(r => r.json()).then(designs => {
    const design = designs.find(item => item.slug === slug);
    if (!design) return;
    const sampleUrl = lang => {
      const url = new URL(design.sample, location.href);
      url.searchParams.set('lang', lang);
      return url.href;
    };
    body.dataset.recreation = design.slug;
    body.classList.add(`theme-${design.style}`);
    document.documentElement.style.setProperty('--rose', design.accent);
    document.title = `${design.title}, a wedding invitation | Shehnai Invites`;
    const meta = $('meta[name="description"]');
    if (meta) meta.content = design.description;

    text('#design-tag', design.category);
    text('#hero-title', design.title);
    text('#design-subtitle', design.subtitle);
    text('#design-description', design.description);
    text('#package-copy', `Your ${design.title} invitation in your names, with the printable invitation and matching cards to download and keep. The online invitation, story and card set are presented together in this package preview.`);
    text('#package-included', design.video
      ? 'Package preview: interactive invitation, matching video, printable PDF cards and RSVP flow.'
      : 'Package preview: interactive invitation, printable PDF cards and RSVP flow. A separate video preview is not available yet.');
    text('#story-kicker', design.storyKicker);
    text('#story-copy-one', design.storyOne);
    text('#story-copy-two', design.storyTwo);
    const storyTitle = $('#story-title');
    if (storyTitle) storyTitle.innerHTML = escapeHtml(design.storyTitle).replace(/\n/g, '<br>');
    const storyImage = $('#story-image');
    if (storyImage) { storyImage.src = design.poster; storyImage.alt = `${design.title} invitation preview`; }
    const phone = $('#invite-preview');
    if (phone) { phone.src = sampleUrl('en'); phone.title = `${design.title} interactive invitation preview`; }
    const names = design.names || ['Tanya', 'Vikram'];
    text('#couple-first', names[0]);
    text('#couple-second', names[1]);
    text('#social-couple', `${names[0]} & ${names[1]}`);
    text('#social-date', design.date || design.city);

    const videoSection = $('#film');
    const filmFrame = $('#film-frame');
    if (design.video) {
      const video = $('#preview-video');
      if (video) {
        video.poster = design.videoPoster || design.poster;
        const source = video.querySelector('source');
        if (source) source.src = design.video;
        video.load();
      }
      text('#video-caption', design.videoCaption);
      text('#film-title', `The ${design.title} preview,\nas your guests see it.`);
      text('#film-copy', 'Watch the invitation preview, then open the interactive website to explore the design at your own pace.');
      const filmLink = $('#film-link');
      if (filmLink) { filmLink.href = `/video?design=${encodeURIComponent(design.style)}`; filmLink.firstChild.textContent = 'Create a video invite '; }
    } else {
      text('#film-title', 'Watch the opening.\nExplore the invite.');
      text('#film-copy', 'This recreation is interactive in the phone preview above. A separate video capture is not available for this design yet.');
      if (filmFrame) filmFrame.innerHTML = `<a class="interactive-poster" href="${escapeHtml(design.sample)}" target="_blank" rel="noreferrer"><img src="${escapeHtml(design.poster)}" alt="${escapeHtml(design.title)} interactive preview"><span>Open the interactive invitation ↗</span></a>`;
      const filmLink = $('#film-link');
      if (filmLink) filmLink.hidden = true;
    }

    const cardUrl = linkTo(design.style, design.slug);
    document.querySelectorAll('a[href="/cards/ayodhya/"]').forEach(a => { a.href = cardUrl; });
    document.querySelectorAll('a[href="/wedding/start?design=ayodhya"]').forEach(a => { a.href = `/wedding/start?design=${encodeURIComponent(design.style)}`; });
    const filmLink = $('#film-link');
    if (filmLink && design.video) filmLink.href = `/video?design=${encodeURIComponent(design.style)}`;

    const gallery = $('#more-designs');
    if (gallery) gallery.innerHTML = designs.filter(item => item.slug !== design.slug).map(item => `<a href="/invites/${encodeURIComponent(item.slug)}/" class="mix-card" style="background-image:linear-gradient(0deg,#1b1526cc,#1b15261c),url('${escapeHtml(item.poster)}')"><span>${escapeHtml(item.category)}</span><strong>${escapeHtml(item.name)}</strong></a>`).join('');

    const frame = $('#invite-preview');
    $('#preview-invite')?.addEventListener('click', () => { if (frame) frame.src = sampleUrl(document.querySelector('input[name="language"]:checked')?.value || 'en'); });
    $('#reset-preview')?.addEventListener('click', () => { if (frame) frame.src = sampleUrl(document.querySelector('input[name="language"]:checked')?.value || 'en'); });
    document.querySelectorAll('input[name="language"]').forEach(radio => radio.addEventListener('change', () => { if (frame) frame.src = sampleUrl(radio.value); }));
    $('#share-invite')?.addEventListener('click', async () => {
      const url = new URL(`/invites/${encodeURIComponent(design.slug)}/`, location.origin).href;
      try {
        if (navigator.share) await navigator.share({ title: `${design.title} wedding invite preview`, url });
        else if (navigator.clipboard) {
          await navigator.clipboard.writeText(url);
          const button = $('#share-invite');
          const oldLabel = button.textContent;
          button.textContent = 'Copied';
          setTimeout(() => { button.textContent = oldLabel; }, 1600);
        } else window.prompt('Copy this invitation preview link:', url);
      } catch (error) { if (error?.name !== 'AbortError') window.prompt('Copy this invitation preview link:', url); }
    });
  }).catch(() => {});

  $('.menu-toggle')?.addEventListener('click', () => {
    const nav = $('.site-header nav');
    if (!nav) return;
    const open = nav.dataset.open === 'true';
    nav.dataset.open = String(!open);
    nav.style.display = open ? '' : 'flex';
    nav.style.position = open ? '' : 'absolute';
    nav.style.top = open ? '' : '58px';
    nav.style.left = open ? '' : '0';
    nav.style.right = open ? '' : '0';
    nav.style.padding = open ? '' : '18px';
    nav.style.background = open ? '' : 'var(--paper)';
    nav.style.zIndex = open ? '' : '10';
    nav.style.flexDirection = open ? '' : 'column';
    nav.style.alignItems = open ? '' : 'flex-start';
  });
})();
