const cover = document.getElementById('cover');
const trigger = document.getElementById('cover-envelope');
const continueButton = document.getElementById('cover-continue');
const skipLink = document.getElementById('cover-skip');
const status = document.getElementById('cover-status');
const invitationNote = document.getElementById('cover-note');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let opened = false;

let deepLinkTarget = '';
try { deepLinkTarget = decodeURIComponent(window.location.hash.slice(1)); } catch { /* Ignore malformed fragments. */ }
const openedAtChapter = deepLinkTarget && deepLinkTarget !== 'cover' && document.getElementById(deepLinkTarget);
if (openedAtChapter) {
  opened = true;
  cover.classList.add('is-open');
  invitationNote.setAttribute('aria-hidden', 'false');
  continueButton.hidden = false;
  skipLink.hidden = true;
  trigger.setAttribute('aria-expanded', 'true');
  trigger.setAttribute('aria-label', 'Invitation opened');
  trigger.tabIndex = -1;
} else {
  document.body.classList.add('cover-locked');
}

function unlockPage() {
  document.body.classList.remove('cover-locked');
  continueButton.hidden = false;
  skipLink.hidden = true;
  trigger.setAttribute('aria-expanded', 'true');
  trigger.setAttribute('aria-label', 'Invitation opened');
  trigger.tabIndex = -1;
  invitationNote.setAttribute('aria-hidden', 'false');
  status.textContent = 'The envelope has opened. Mira and Kabir invite you to Jaipur, 18 to 20 February 2027. Scroll to continue.';
}

function openEnvelope() {
  if (opened) return;
  opened = true;
  cover.classList.add('is-opening');
  window.setTimeout(() => cover.classList.add('is-open'), reduceMotion ? 0 : 190);
  window.setTimeout(unlockPage, reduceMotion ? 0 : 1710);
}

trigger.addEventListener('click', openEnvelope);
continueButton.addEventListener('click', () => {
  document.querySelector('.hero').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
});
skipLink.addEventListener('click', () => {
  document.body.classList.remove('cover-locked');
  status.textContent = 'Opening skipped. The invitation continues below.';
});

function restartInvitation(event) {
  event.preventDefault();
  const root = document.documentElement;
  const previousScrollBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  requestAnimationFrame(() => { root.style.scrollBehavior = previousScrollBehavior; });
  if (window.history?.replaceState) window.history.replaceState(null, '', '#cover');
  opened = false;
  trigger.disabled = true;
  cover.classList.add('is-rewinding');
  cover.classList.remove('is-open', 'is-opening');
  document.body.classList.add('cover-locked');
  invitationNote.setAttribute('aria-hidden', 'true');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-label', 'Press the wax seal to open Mira and Kabir’s invitation');
  trigger.tabIndex = 0;
  continueButton.hidden = true;
  skipLink.hidden = false;
  document.getElementById('chapter-nav').hidden = true;
  status.textContent = 'The envelope is sealed again. Touch the seal to begin.';
  window.setTimeout(() => {
    cover.classList.remove('is-rewinding');
    trigger.disabled = false;
  }, reduceMotion ? 0 : 1100);
}

document.querySelectorAll('[data-restart]').forEach((link) => link.addEventListener('click', restartInvitation));
