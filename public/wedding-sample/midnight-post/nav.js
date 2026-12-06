const chapterNav = document.getElementById('chapter-nav');
const chapterLinks = [...chapterNav.querySelectorAll('a')];
const chapterTargets = chapterLinks.map((link) => document.querySelector(link.getAttribute('href')));
const coverSection = document.getElementById('cover');
let navTicking = false;

function updateChapterNav() {
  const pastCover = window.scrollY > coverSection.offsetHeight * 0.7;
  chapterNav.hidden = !pastCover || document.body.classList.contains('cover-locked');
  if (pastCover) {
    const threshold = window.innerHeight * 0.48;
    let current = 0;
    chapterTargets.forEach((target, index) => {
      if (target.getBoundingClientRect().top <= threshold) current = index;
    });
    chapterLinks.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  navTicking = false;
}

window.addEventListener('scroll', () => {
  if (!navTicking) {
    requestAnimationFrame(updateChapterNav);
    navTicking = true;
  }
}, { passive: true });
window.addEventListener('resize', updateChapterNav);
updateChapterNav();
