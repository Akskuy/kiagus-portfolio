const filters = [...document.querySelectorAll('[data-category]')];
const cards = [...document.querySelectorAll('[data-project]')];
const gallery = document.querySelector('#project-grid');
const layout = document.querySelector('.layout-button');
const controls = document.querySelector('.carousel-controls');
const status = document.querySelector('#work-status');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function updateControls() {
  const carouselActive = layout.getAttribute('aria-pressed') === 'true';
  controls.hidden = !carouselActive || cards.filter(card => !card.hidden).length < 2;
}

for (const filter of filters) {
  filter.addEventListener('click', () => {
    const category = filter.dataset.category;
    for (const button of filters) {
      button.setAttribute('aria-pressed', String(button === filter));
    }
    for (const card of cards) {
      card.hidden = category !== 'all' && category !== card.dataset.project;
    }
    gallery.scrollLeft = 0;
    updateControls();
    status.textContent = category === 'all' ? 'Showing all project slots.' : `Showing ${filter.textContent} project slot.`;
  });
}

layout.addEventListener('click', () => {
  const carouselActive = layout.getAttribute('aria-pressed') === 'false';
  layout.setAttribute('aria-pressed', String(carouselActive));
  layout.querySelector('span').textContent = carouselActive ? 'Grid view' : 'Carousel view';
  gallery.classList.toggle('carousel', carouselActive);
  gallery.scrollLeft = 0;
  updateControls();
});

for (const button of controls.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    const firstCard = cards.find(card => !card.hidden);
    const step = firstCard.getBoundingClientRect().width + parseFloat(getComputedStyle(gallery).columnGap);
    gallery.scrollBy({ left: Number(button.dataset.step) * step, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });
}

if (!reducedMotion.matches && matchMedia('(pointer: fine)').matches) {
  const hero = document.querySelector('.hero');
  hero.addEventListener('pointermove', event => {
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    hero.style.setProperty('--portrait-x', `${x * 18}px`);
    hero.style.setProperty('--portrait-y', `${y * 12}px`);
  });
  hero.addEventListener('pointerleave', () => {
    hero.style.removeProperty('--portrait-x');
    hero.style.removeProperty('--portrait-y');
  });
}

if (location.pathname.replace(/\/$/, '') === '/portfolio' && !location.hash) {
  document.querySelector('#work').scrollIntoView({ behavior: 'instant' });
}
