// Mobile menu
const menu = document.querySelector('.menu'), links = document.querySelector('.links');
menu.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  menu.setAttribute('aria-expanded', open);
});
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

// Typing effect
const typed = document.querySelector('[data-words]');
const words = JSON.parse(typed.dataset.words);
let w = 0, c = 0, del = false;
(function type() {
  const word = words[w];
  typed.textContent = word.slice(0, c);
  if (!del && c < word.length) c++;
  else if (del && c > 0) c--;
  else { del = !del; if (!del) w = (w + 1) % words.length; return setTimeout(type, del ? 1600 : 300); }
  setTimeout(type, del ? 40 : 85);
})();

// Count up
document.querySelectorAll('[data-count]').forEach(el => {
  const end = +el.dataset.count, start = performance.now();
  (function tick(t) {
    const p = Math.min(1, (t - start) / 1600);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  })(start);
});

// Hero video: hold the last frame (poster) after it ends
const vid = document.querySelector('.hero video');
vid.addEventListener('ended', () => vid.pause());

// Project filters
document.querySelectorAll('.filters button').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.filters button').forEach(b => b.classList.toggle('on', b === btn));
  document.querySelectorAll('.proj').forEach(p =>
    p.classList.toggle('hide', btn.dataset.f !== 'all' && p.dataset.c !== btn.dataset.f));
}));

// Reveal on scroll + active nav link
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .15 });
document.querySelectorAll('.sec .wrap').forEach(el => { el.classList.add('reveal'); io.observe(el); });

const navIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.querySelectorAll('a').forEach(a =>
    a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('section[id]').forEach(s => navIO.observe(s));

// Contact form: build the message from the fields
const form = document.getElementById('form');
const message = () => {
  const f = new FormData(form);
  return `Name: ${f.get('name')}\nEmail: ${f.get('email')}\nProject type: ${f.get('type')}\n\n${f.get('msg')}`;
};

// Send via email
form.addEventListener('submit', e => {
  e.preventDefault();
  const type = new FormData(form).get('type');
  location.href = `mailto:anucodelab@gmail.com?subject=${encodeURIComponent('Project inquiry: ' + type)}&body=${encodeURIComponent(message())}`;
  document.getElementById('note').textContent = 'Opening your email app…';
});

// Send via WhatsApp
document.getElementById('wa-send').addEventListener('click', () => {
  if (!form.reportValidity()) return;
  window.open(`https://wa.me/923182821473?text=${encodeURIComponent(message())}`, '_blank', 'noopener');
  document.getElementById('note').textContent = 'Opening WhatsApp…';
});