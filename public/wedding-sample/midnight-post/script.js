const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Small, independent reveals keep the paper collage legible as it enters view.
const revealObserver = 'IntersectionObserver' in window && !reducedMotion
  ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' })
  : null;
document.querySelectorAll('.reveal').forEach((element) => {
  if (revealObserver) revealObserver.observe(element);
  else element.classList.add('in-view');
});

const progressFill = document.getElementById('progress-fill');
let scrollTicking = false;
function updateScrollProgress() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  progressFill.style.width = `${maxScroll > 0 ? window.scrollY / maxScroll * 100 : 0}%`;
  scrollTicking = false;
}
window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    requestAnimationFrame(updateScrollProgress);
    scrollTicking = true;
  }
}, { passive: true });
updateScrollProgress();

const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightbox-image');
const lightboxCaption = document.getElementById('lightbox-caption');
let lightboxTrigger;
function closeLightbox() {
  lightbox.hidden = true;
  document.body.classList.remove('no-scroll');
  lightboxTrigger?.focus();
}
document.querySelectorAll('[data-photo]').forEach((button) => button.addEventListener('click', () => {
  lightboxTrigger = button;
  lightboxImage.src = button.dataset.photo;
  lightboxImage.alt = button.querySelector('img').alt;
  lightboxCaption.textContent = button.dataset.caption;
  lightbox.hidden = false;
  document.body.classList.add('no-scroll');
  document.getElementById('lightbox-close').focus();
}));
document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (event) => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', (event) => {
  if (lightbox.hidden) return;
  if (event.key === 'Escape') closeLightbox();
  if (event.key === 'Tab') {
    event.preventDefault();
    document.getElementById('lightbox-close').focus();
  }
});

const canvas = document.getElementById('scratch-canvas');
const scratchStatus = document.getElementById('scratch-status');
const context = canvas.getContext('2d', { willReadFrequently: true });
let scratching = false;
let lastPoint = null;
let revealed = false;
let strokes = 0;
function paintCover() {
  if (revealed) return;
  const bounds = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const gradient = context.createLinearGradient(0, 0, bounds.width, bounds.height);
  gradient.addColorStop(0, '#b4aa9f');
  gradient.addColorStop(0.48, '#d7cec0');
  gradient.addColorStop(1, '#a89f98');
  context.fillStyle = gradient;
  context.fillRect(0, 0, bounds.width, bounds.height);
  context.fillStyle = '#5b514d';
  context.textAlign = 'center';
  context.font = '700 11px DM Sans, sans-serif';
  context.fillText('A LITTLE SECRET FOR YOU', bounds.width / 2, bounds.height / 2 - 15);
  context.font = '44px Georgia, serif';
  context.fillText('✦', bounds.width / 2, bounds.height / 2 + 38);
  context.font = '10px DM Sans, sans-serif';
  context.fillText('SCRATCH HERE TO REVEAL', bounds.width / 2, bounds.height - 25);
}
function pointFromEvent(event) {
  const bounds = canvas.getBoundingClientRect();
  return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
}
function eraseTo(point) {
  context.globalCompositeOperation = 'destination-out';
  context.lineWidth = 39;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.beginPath();
  if (lastPoint) context.moveTo(lastPoint.x, lastPoint.y);
  else context.moveTo(point.x, point.y);
  context.lineTo(point.x, point.y);
  context.stroke();
  context.globalCompositeOperation = 'source-over';
  lastPoint = point;
  strokes++;
}
function revealCard() {
  if (revealed) return;
  revealed = true;
  canvas.style.transition = reducedMotion ? 'none' : 'opacity .5s ease';
  canvas.style.opacity = '0';
  canvas.style.pointerEvents = 'none';
  scratchStatus.textContent = 'Your invitation is revealed: meet us beneath the stars.';
  document.getElementById('reveal-button').hidden = true;
}
function checkScratch() {
  if (strokes < 8 || revealed) return;
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  let transparent = 0;
  let sampled = 0;
  for (let index = 3; index < data.length; index += 4 * 80) {
    sampled++;
    if (data[index] < 90) transparent++;
  }
  if (transparent / sampled > 0.42) revealCard();
}
canvas.addEventListener('pointerdown', (event) => {
  scratching = true;
  lastPoint = null;
  canvas.setPointerCapture(event.pointerId);
  eraseTo(pointFromEvent(event));
});
canvas.addEventListener('pointermove', (event) => { if (scratching) eraseTo(pointFromEvent(event)); });
function finishScratch() { if (scratching) { scratching = false; lastPoint = null; checkScratch(); } }
canvas.addEventListener('pointerup', finishScratch);
canvas.addEventListener('pointercancel', finishScratch);
document.getElementById('reveal-button').addEventListener('click', revealCard);
window.addEventListener('resize', () => { if (strokes > 0) revealCard(); else paintCover(); });
paintCover();

document.getElementById('calendar-link').addEventListener('click', (event) => {
  event.preventDefault();
  const calendar = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Shehnai Invites//Midnight Post Demo//EN',
    'BEGIN:VEVENT', 'UID:midnight-post-demo-2027@shehnai-invites',
    'DTSTAMP:20261205T000000Z', 'DTSTART;VALUE=DATE:20270218', 'DTEND;VALUE=DATE:20270221',
    'SUMMARY:Mira & Kabir — Wedding Celebration (Demo)',
    'DESCRIPTION:Fictional wedding website preview by Shehnai Invites. Dates and venues are illustrative.',
    'LOCATION:Jaipur\, India', 'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([calendar], { type: 'text/calendar;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'mira-kabir-demo-save-the-date.ics';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
});

document.getElementById('guest-name').addEventListener('input', (event) => event.target.setCustomValidity(''));
document.getElementById('rsvp-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const nameField = form.elements.namedItem('name');
  const name = nameField.value.trim();
  nameField.setCustomValidity(name ? '' : 'Please enter your name.');
  if (!form.reportValidity()) return;
  const attending = form.elements.namedItem('attendance').value === 'yes';
  document.getElementById('rsvp-message').textContent = attending
    ? `Thank you, ${name}! This is how your reply would look. No details were sent.`
    : `Thank you for letting us know, ${name}. This is a demo, so no reply was sent.`;
  form.reset();
});
