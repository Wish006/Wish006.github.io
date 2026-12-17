(() => {
const root = document.querySelector('.s02-chapter');
if (!root) return;
  const section = root.querySelector('.s02-bubble-story');
  const field = section.querySelector('.s02-bubble-field');
  const first = section.querySelector('.s02-bubble-first');
  const second = section.querySelector('.s02-bubble-second');
  const words = ['實力', '出道', '偶像', '演員', 'ICON', '更進一步', '特訓', '簽約', '全球', '潛力', '天賦', '舞台', '發光', '夢想', '機會', '挑戰', '唱歌', '舞蹈', '自信', '表現力', '徵選', '練習', '蛻變', '可能性', '未來', '聚光燈', '突破', '成長', '努力', '起點'];
  const sizes = [235, 75, 165, 105, 205, 130, 65, 245, 110, 180, 85, 220, 95, 150, 72, 195, 120, 65, 250, 140, 85, 180, 105, 225, 75, 160, 115, 205, 90, 145];
  const columns = [43, 12, 75, 27, 62, 3, 86, 51, 19, 69, 34, 80, 7, 55, 24, 91, 39, 66, 15, 47, 82, 29, 70, 5, 59, 21, 87, 37, 74, 11];
  function makeBubble(index, size, isAmbient) {
    const wrap = document.createElement('div');
    const bubble = document.createElement('div');
    const duration = isAmbient ? 12 + (index * 7 % 13) : 17 + (index * 7 % 12);
    wrap.className = isAmbient ? 's02-bubble-drift s02-ambient' : 's02-bubble-drift';
    wrap.style.setProperty('--s02-x', `${isAmbient ? 2 + (index * 37 % 94) : columns[index]}%`);
    wrap.style.setProperty('--s02-size', isAmbient ? `${size}px` : `clamp(${Math.round(size * .65)}px, ${size / 16}px + 7vw, ${size}px)`);
    wrap.style.setProperty('--s02-duration', `${duration}s`);
    wrap.style.setProperty('--s02-delay', `${-duration * ((index * .381966) % 1)}s`);
    bubble.className = 's02-story-bubble';
    if (!isAmbient) {
      const word = words[index];
      const label = document.createElement('span');
      label.className = 's02-bubble-word';
      if (word.length >= 4) label.classList.add('s02-long-word');
      label.setAttribute('aria-label', word);
      const characters = Array.from(word);
      characters.forEach((character, i) => {
        const letter = document.createElement('span');
        const position = characters.length > 1 ? (i / (characters.length - 1)) * 2 - 1 : 0;
        const edge = Math.abs(position);
        letter.textContent = character;
        letter.setAttribute('aria-hidden', 'true');
        letter.style.transform = `translateY(${edge * 2}px) scale(${1 - edge * .12}, ${1 - edge * .12})`;
        label.appendChild(letter);
      });
      bubble.appendChild(label);
    }
    wrap.appendChild(bubble);
    field.appendChild(wrap);
    return { bubble, size, index };
  }
  const ambient = Array.from({ length: 55 }, (_, i) => makeBubble(i, 5 + (i * 11 % 28), true));
  const bubbles = Array.from({ length: words.length }, (_, i) => makeBubble(i, sizes[i], false));
  const popOrder = [...bubbles].sort((a, b) => b.size - a.size || a.index - b.index);
  const clamp = x => Math.max(0, Math.min(1, x));
  let pending = false;
  function render() {
    const rect = section.getBoundingClientRect();
    if (rect.top > innerHeight || rect.bottom < 0) { pending = false; return; }
    const progress = clamp(-rect.top / (section.offsetHeight - innerHeight));
    const entry = clamp((innerHeight - rect.top) / (innerHeight * .7));
    ambient.forEach(({ bubble }, i) => {
      const reveal = clamp((progress * 1.8 + entry * .3 - (i / ambient.length) * .45) * 3);
      bubble.style.opacity = String(reveal * (progress > .46 ? .45 : .7));
    });
    bubbles.forEach(({ bubble, index }) => {
      const reveal = clamp((progress - .015 - index * .006) / .04);
      const rank = popOrder.findIndex(item => item.bubble === bubble);
      const pop = clamp((progress - (.39 + rank * .007)) / .025);
      bubble.style.opacity = String(reveal * (1 - pop));
      bubble.style.transform = `scale(${1 + pop * .35})`;
    });
    first.style.opacity = String(Math.min(clamp((progress - .47) / .1), 1 - clamp((progress - .69) / .08)));
    second.style.opacity = String(clamp((progress - .79) / .1));
    pending = false;
  }
  function schedule() { if (!pending) { pending = true; requestAnimationFrame(render); } }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  render();
})();
