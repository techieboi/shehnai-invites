(() => {
  const grid = document.querySelector('#recreation-grid');
  const comingSoonGrid = document.querySelector('#coming-soon-grid');
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const comingSoon = [
    'Akhbaar', 'Anand Karaj', 'Antenna', 'Do Dhaage', 'Genda', 'Ghar', 'Gulabi Mahal', 'Hum Dono',
    'Ivory Film', 'Jharokha Film', 'Kaagaz', 'Kahani', 'Kamal', 'Kanjivaram', 'Kohbar', 'Makhmal',
    'Mehtab', 'Mehfil', 'Mithai', 'Moti', 'Muga', 'Nilambar', 'Noor', 'Paithani', 'Parda',
    'Pehla Nimantran', 'Phulkari', 'Photobooth', 'Pichwai', 'Ram Darbar', 'Rangeelo', 'Resham',
    'Roshni', 'Safar', 'Sangamarmar', 'Saat Rang', 'Sheesh Mahal', 'Shiv Vivah', 'Shubho Drishti',
    'Talambralu', 'Temple', 'Trunk Call', 'Zardozi', 'Gulabi Gali', 'The Haveli Walk', 'Jheel Mahal',
    'Kankotri Film', 'Mandapam', 'Cherry Blossoms'
  ];
  if (comingSoonGrid) {
    comingSoonGrid.innerHTML = comingSoon.map(name => `<article class="coming-soon-card"><span class="coming-soon-mark" aria-hidden="true">✦</span><div><h3>${escapeHtml(name)}</h3><span class="coming-soon-label">Coming soon</span></div></article>`).join('');
  }
  fetch('/invites/recreations.json?preview-source=saath-v2', { cache: 'no-store' }).then(r => r.json()).then(designs => {
    grid.innerHTML = designs.map(d => `<article class="recreation-card">
      <div class="recreation-media">
        <a href="/invites/${encodeURIComponent(d.slug)}/" aria-label="Open ${escapeHtml(d.name)} package"><img src="${escapeHtml(d.poster)}" alt="${escapeHtml(d.name)} invitation preview"><span class="media-badge">Open package →</span></a>
        ${d.video ? `<video playsinline controls preload="none" poster="${escapeHtml(d.videoPoster)}"><source src="${escapeHtml(d.video)}" type="video/mp4"></video><button class="preview-play" type="button">▶ &nbsp;Play preview video</button>` : `<a class="preview-play no-video" href="${escapeHtml(d.sample)}">↗ &nbsp;Open interactive preview</a>`}
      </div>
      <a class="recreation-info" href="/invites/${encodeURIComponent(d.slug)}/"><small>${escapeHtml(d.category)}</small><h2>${escapeHtml(d.title)}</h2><p>${escapeHtml(d.description)}</p><strong>Explore this package →</strong></a>
    </article>`).join('');
    grid.querySelectorAll('.recreation-card').forEach(card => {
      const button = card.querySelector('.preview-play:not(.no-video)');
      const video = card.querySelector('video');
      if (!button || !video) return;
      button.addEventListener('click', async event => {
        event.preventDefault();
        event.stopPropagation();
        card.classList.add('is-playing');
        try { await video.play(); } catch { card.classList.remove('is-playing'); }
      });
      video.addEventListener('ended', () => card.classList.remove('is-playing'));
      video.addEventListener('pause', () => { if (video.currentTime === 0) card.classList.remove('is-playing'); });
    });
  }).catch(() => {
    grid.innerHTML = '<p class="catalog-note">The trending recreations could not be loaded. Refresh to try again.</p>';
  });
})();
