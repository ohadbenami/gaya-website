import { clamp, progressBetween, lerp, shouldCloseMenuOnResize } from './motion-utils.js';

const root = document.documentElement;
const header = document.querySelector('[data-header]');
const menuButton = document.querySelector('[data-menu-button]');
const menu = document.querySelector('[data-mobile-menu]');
const menuClose = document.querySelector('[data-menu-close]');
const languageButton = document.querySelector('[data-language]');
const progressBar = document.querySelector('[data-scroll-progress]');
const hero = document.querySelector('[data-hero]');
const heroProducts = document.querySelector('.hero-products');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const textNodes = [...document.querySelectorAll('[data-en]')];
const originalText = new Map(textNodes.map(node => [node, [...node.childNodes].map(child => child.cloneNode(true))]));
const labelNodes = [...document.querySelectorAll('[data-en-label]')];
const originalLabels = new Map(labelNodes.map(node => [node, node.getAttribute('aria-label')]));
const imageNodes = [...document.querySelectorAll('[data-en-alt]')];
const originalAlts = new Map(imageNodes.map(node => [node, node.alt]));
let language = 'he';

function syncMenu() {
  menuButton.setAttribute('aria-expanded', String(menu.open));
  menuButton.setAttribute('aria-label', language === 'he' ? (menu.open ? 'סגירת תפריט' : 'פתיחת תפריט') : (menu.open ? 'Close menu' : 'Open menu'));
  document.body.classList.toggle('menu-open', menu.open);
}
function closeMenu() {
  if (menu.open) menu.close();
  syncMenu();
}
menuButton.addEventListener('click', () => {
  if (menu.open) return closeMenu();
  menu.showModal();
  syncMenu();
  menuClose.focus();
});
menuClose.addEventListener('click', closeMenu);
menu.addEventListener('close', syncMenu);
menu.addEventListener('cancel', () => requestAnimationFrame(syncMenu));
menu.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    closeMenu();
    history.replaceState(null, '', link.getAttribute('href'));
    target.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start' });
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
  });
});

function setLanguage(next) {
  language = next === 'en' ? 'en' : 'he';
  const english = language === 'en';
  root.lang = language;
  root.dir = english ? 'ltr' : 'rtl';
  textNodes.forEach(node => {
    if (english) node.textContent = node.dataset.en;
    else node.replaceChildren(...originalText.get(node).map(child => child.cloneNode(true)));
  });
  labelNodes.forEach(node => node.setAttribute('aria-label', english ? node.dataset.enLabel : originalLabels.get(node)));
  imageNodes.forEach(node => { node.alt = english ? node.dataset.enAlt : originalAlts.get(node); });
  languageButton.textContent = english ? 'עב' : 'EN';
  languageButton.setAttribute('aria-label', english ? 'מעבר לעברית' : 'Switch to English');
  document.title = english ? 'GAYA — From the world. To your kitchen.' : 'GAYA — מהעולם. למטבח שלכם.';
  document.querySelector('meta[name="description"]').content = english
    ? 'GAYA brings tuna, Italian tomatoes, rice and mayonnaise to professional kitchens, distributors and retailers. Good products. People you can count on.'
    : 'גאיה — טונה, עגבניות איטלקיות, אורז ומיונז למטבחים מקצועיים, סיטונאים ורשתות. מוצרים טובים. אנשים שאפשר לסמוך עליהם.';
  syncMenu();
  requestMotionUpdate();
}
languageButton.addEventListener('click', () => {
  setLanguage(language === 'he' ? 'en' : 'he');
  try { localStorage.setItem('gaya-language', language); } catch { /* Preference storage is optional. */ }
});

const revealItems = [...document.querySelectorAll('.reveal')];
let revealObserver;
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        entry.target.classList.remove('motion-pending');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  revealItems.forEach(item => {
    if (item.getBoundingClientRect().top > window.innerHeight) item.classList.add('motion-pending');
    revealObserver.observe(item);
  });
}

const mainLinks = [...document.querySelectorAll('.main-nav a')];
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      mainLinks.forEach(link => {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-15% 0px -60% 0px', threshold: 0 });
  ['home', 'about', 'products', 'clients', 'contact'].forEach(id => sectionObserver.observe(document.getElementById(id)));
}

function updateMotion() {
  const available = Math.max(root.scrollHeight - window.innerHeight, 1);
  progressBar.style.transform = `scaleX(${clamp(window.scrollY / available, 0, 1)})`;
  header.classList.toggle('scrolled', window.scrollY > 12);
  if (reducedMotion.matches || window.innerWidth <= 760) {
    heroProducts.style.removeProperty('--hero-drift');
    return;
  }
  if (window.scrollY < hero.offsetHeight + header.offsetHeight) {
    heroProducts.style.setProperty('--hero-drift', `${lerp(0, 25, progressBetween(window.scrollY, 0, hero.offsetHeight))}px`);
  }
}
let framePending = false;
function requestMotionUpdate() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(() => { updateMotion(); framePending = false; });
}
window.addEventListener('scroll', requestMotionUpdate, { passive: true });
window.addEventListener('resize', () => {
  if (menu.open && shouldCloseMenuOnResize(window.innerWidth)) closeMenu();
  requestMotionUpdate();
}, { passive: true });
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    revealObserver?.disconnect();
    revealItems.forEach(item => { item.classList.remove('motion-pending'); item.classList.add('visible'); });
  }
  requestMotionUpdate();
});
window.addEventListener('load', requestMotionUpdate, { once: true });
try { if (localStorage.getItem('gaya-language') === 'en') setLanguage('en'); } catch { /* Hebrew is the default. */ }
requestMotionUpdate();
