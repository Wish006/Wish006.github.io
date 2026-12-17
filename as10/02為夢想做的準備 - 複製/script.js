(() => {
const root = document.querySelector('.s02-chapter');
if (!root) return;
const scene = root.querySelector('.s02-scroll-scene');
const browser = root.querySelector('.s02-browser');
const typed = root.querySelector('#s02-typed');
const suggestions = root.querySelector('.s02-suggestions');
const button = root.querySelector('.s02-search-button');
const cursor = root.querySelector('.s02-fake-cursor');
const results = root.querySelector('.s02-results');
const resultBody = root.querySelector('.s02-result-body');
const gradient = root.querySelector('.s02-dark-gradient');
const cards = root.querySelectorAll('.s02-sentence-card');
const resultViewport = root.querySelector('.s02-result-viewport');
const text = Array.from('韓國 練習生 方法');
let scheduled = false;

function render() {
  const distance = scene.offsetHeight - window.innerHeight;
  const progress = Math.max(0, Math.min(1, -scene.getBoundingClientRect().top / distance));
  const count = Math.floor(Math.max(0, Math.min(1, (progress - .02) / .08)) * text.length);
  typed.textContent = text.slice(0, count).join('');
  suggestions.classList.toggle('s02-show', progress >= .06 && progress < .13);
  button.classList.toggle('s02-pressed', progress >= .18 && progress < .20);
  results.classList.toggle('s02-show', progress >= .20);
  results.setAttribute('aria-hidden', progress < .20 ? 'true' : 'false');
  const resultProgress = Math.max(0, Math.min(1, (progress - .22) / .25));
  const resultOverflow = Math.max(0, resultBody.scrollHeight - resultViewport.clientHeight);
  resultBody.style.transform = `translateY(${-resultOverflow * resultProgress * resultProgress}px)`;

  const darken = Math.max(0, Math.min(1, (progress - .38) / .12));
  const fadeOut = Math.max(0, Math.min(1, (progress - .94) / .05));
  gradient.style.opacity = darken * (1 - fadeOut);
  browser.style.opacity = 1 - fadeOut;
  cards.forEach((card, index) => {
    const start = .51 + index * .085;
    const travel = Math.max(0, Math.min(1, (progress - start) / .13));
    card.style.visibility = progress >= start && travel < 1 ? 'visible' : 'hidden';
    const y = window.innerHeight + 40 - travel * (window.innerHeight + card.offsetHeight + 80);
    card.style.transform = `translate(-50%, ${y}px)`;
  });

  const bounds = browser.getBoundingClientRect();
  const target = button.getBoundingClientRect();
  const movement = Math.max(0, Math.min(1, (progress - .13) / .05));
  const startX = bounds.width * .78;
  const startY = bounds.height * .75;
  const endX = target.left - bounds.left + target.width * .5;
  const endY = target.top - bounds.top + target.height * .5;
  cursor.style.opacity = progress >= .13 && progress < .22 ? '1' : '0';
  cursor.style.transform = `translate(${startX + (endX - startX) * movement}px, ${startY + (endY - startY) * movement}px)`;
  scheduled = false;
}
function update() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(render); }
}
window.addEventListener('scroll', update, { passive: true });
window.addEventListener('resize', update);
render();

root.querySelectorAll('.s02-side-gallery').forEach(gallery => {
  const slides = gallery.querySelectorAll('.s02-gallery-slide');
  const count = gallery.querySelector('.s02-gallery-count');
  let index = 0;
  function showSlide(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== index; });
    count.textContent = `${index + 1} / ${slides.length}`;
  }
  gallery.querySelector('.s02-gallery-prev').addEventListener('click', () => showSlide(index - 1));
  gallery.querySelector('.s02-gallery-next').addEventListener('click', () => showSlide(index + 1));
});

// 章節背景的透明度由下個標題進入視窗的位置控制。
const proseSections = root.querySelectorAll('.s02-chapter-content .s02-prose-section');
const academyBackground = root.querySelector('.s02-chapter-bg-academy');
const schoolBackground = root.querySelector('.s02-chapter-bg-school');
const bubbleStory = root.querySelector('.s02-bubble-story');
const bubbleStage = bubbleStory.querySelector('.s02-bubble-stage');
let backgroundFrame = false;
function updateChapterBackground() {
  const compact = window.matchMedia('(max-width: 800px), (max-height: 700px)').matches;
  const fade = section => Math.max(0, Math.min(1, (window.innerHeight * .3 - section.getBoundingClientRect().top) / (window.innerHeight * .3)));
  const second = fade(proseSections[1]);
  const third = fade(proseSections[2]);
  academyBackground.style.opacity = second;
  schoolBackground.style.opacity = third;
  // 在兩個段落交會前，將真正的泡泡畫面疊在文章上方淡入。
  const bubbleTop = bubbleStory.getBoundingClientRect().top;
  const crossfade = Math.max(0, Math.min(1, (window.innerHeight - bubbleTop) / (window.innerHeight * .85)));
  bubbleStage.classList.toggle('s02-is-crossfading', bubbleTop > 0 && bubbleTop < window.innerHeight);
  bubbleStage.style.opacity = bubbleTop > 0 ? crossfade : 1;
  proseSections.forEach((section, i) => {
    const incoming = i === 0 ? 1 : i === 1 ? second : third;
    const outgoing = i === 0 ? 1 - second : i === 1 ? 1 - third : 1;
    const opacity = compact ? 1 : incoming * outgoing;
    section.style.opacity = opacity;
    section.style.pointerEvents = opacity < .1 ? 'none' : '';
  });
  backgroundFrame = false;
}
function scheduleChapterBackground() {
  if (!backgroundFrame) { backgroundFrame = true; requestAnimationFrame(updateChapterBackground); }
}
window.addEventListener('scroll', scheduleChapterBackground, { passive: true });
window.addEventListener('resize', scheduleChapterBackground);
updateChapterBackground();

})();
