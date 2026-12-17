(() => {
  const chapter = document.querySelector('.s07-chapter');
  if (!chapter) return;

  const journey = chapter.querySelector('.s07-journey');
  const stage = chapter.querySelector('.s07-stage');
  const room = chapter.querySelector('.s07-room-view');
  const passages = [...chapter.querySelectorAll('.s07-story__passage:not(.s07-story__companion)')];
  const companion = chapter.querySelector('.s07-story__companion');
  const dancers = chapter.querySelector('.s07-stage-dancers');
  const shots = [...chapter.querySelectorAll('.s07-shot')].map(element => ({
    element,
    image: element.querySelector('.s07-scene'),
    camera: element.dataset.s07Camera.split(',').map(Number),
  }));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.min(1, Math.max(0, value));
  const mix = (from, to, progress) => from + (to - from) * progress;
  const smooth = value => value * value * (3 - 2 * value);
  let pending = false;

  function draw() {
    pending = false;
    if (motion.matches) return;

    const bounds = journey.getBoundingClientRect();
    if (bounds.top >= window.innerHeight || bounds.bottom <= 0) return;

    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const distance = journey.offsetHeight - height;
    const travel = -bounds.top;
    const roomDistance = height * 9;
    const progress = clamp(travel / (distance - roomDistance));
    const position = progress * (shots.length - 0.22);
    const current = Math.min(Math.floor(position), shots.length - 1);
    const blend = smooth(clamp((position - current - 0.73) / 0.27));

    shots.forEach(({ element, image, camera }, index) => {
      const exit = index === shots.length - 1
        ? smooth(clamp((progress - 0.935) / 0.065))
        : 0;
      const opacity = index === current ? 1 - exit : index === current + 1 ? blend : 0;
      element.style.opacity = opacity;
      if (!opacity || !image.naturalWidth) return;

      const [x1, y1, z1, x2, y2, z2] = camera;
      const phase = clamp((position - index + 0.27) / 1.27);
      const fit = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const scale = fit * mix(z1, z2, phase);
      const x = (width - image.naturalWidth * scale) * mix(x1, x2, phase);
      const y = (height - image.naturalHeight * scale) * mix(y1, y2, phase);
      image.style.width = `${image.naturalWidth}px`;
      image.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
      element.style.setProperty('--s07-phase', phase);
      if (index === 0 || index === 1 || index === 3) {
        element.style.setProperty('--s07-art-x', `${x}px`);
        element.style.setProperty('--s07-art-y', `${y}px`);
        element.style.setProperty('--s07-art-width', `${image.naturalWidth * scale}px`);
        element.style.setProperty('--s07-art-height', `${image.naturalHeight * scale}px`);
      }
      if (index === 3) {
        element.style.setProperty('--s07-entry', smooth(clamp((phase - .16) / .79)));
      }
      if (index === 4) {
        const groupWidth = Math.min(image.naturalWidth * scale * 0.36, width * 0.84);
        const groupCenter = x + image.naturalWidth * scale * 0.53;
        dancers.style.setProperty('--s07-dance-x', `${Math.max(groupWidth / 2, Math.min(width - groupWidth / 2, groupCenter))}px`);
        dancers.style.setProperty('--s07-dance-y', `${y + image.naturalHeight * scale * 0.64}px`);
        dancers.style.setProperty('--s07-dance-width', `${groupWidth}px`);
        const frame = Math.floor(phase * 16) % 4;
        dancers.style.setProperty('--s07-frame-x', frame % 2 ? '100%' : '0%');
        dancers.style.setProperty('--s07-frame-y', frame >= 2 ? '100%' : '0%');
      }
    });
    const roomProgress = clamp((travel - distance + roomDistance) / roomDistance);
    const zoomIn = smooth(clamp((roomProgress - 0.03) / 0.38));
    const zoomOut = smooth(clamp((roomProgress - 0.65) / 0.17));
    const screenWidth = Math.max(width, height * 16 / 9) * 0.33;
    const zoomLimit = Math.max(1, Math.min(2.15, width * 0.95 / screenWidth));
    room.style.setProperty('--s07-zoom', 1 + (zoomLimit - 1) * (zoomIn - zoomOut));
    room.style.setProperty('--s07-screen', 0.83 * smooth(clamp((roomProgress - 0.06) / 0.34)));
    room.style.setProperty('--s07-closed', smooth(clamp((roomProgress - 0.82) / 0.13)));
    room.style.setProperty('--s07-call', smooth(clamp((roomProgress - 0.14) / 0.12)));
    room.style.setProperty('--s07-hamster', smooth(clamp((roomProgress - 0.60) / 0.035)));
    const roomPassage = [0, 0.14, 0.30, 0.46, 0.60, 0.95].findLastIndex(start => roomProgress >= start);
    let passageIndex = -1;
    if (progress === 1) {
      if (roomProgress < 0.82 || roomProgress >= 0.95) passageIndex = 6 + roomPassage;
    } else if (position < 4) {
      passageIndex = Math.min(4, Math.floor(position + 0.84 * blend));
    } else if (position < 4.50) {
      passageIndex = 4;
    } else if (position < 5) {
      passageIndex = 5;
    }
    passages[4].style.setProperty('--s07-passage-opacity', 1 - smooth(clamp((position - 4.34) / 0.16)));
    passages[5].style.setProperty('--s07-passage-opacity',
      smooth(clamp((position - 4.50) / 0.13)) * (1 - smooth(clamp((position - 4.76) / 0.15))));
    passages.forEach((passage, index) => {
      passage.classList.toggle('s07-is-visible', index === passageIndex);
    });
    companion.classList.toggle('s07-is-visible', passageIndex === 7);
  }

  function requestDraw() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(draw);
    }
  }

  function updateMotion() {
    chapter.classList.toggle('s07-is-moving', !motion.matches);
    if (motion.matches) {
      room.removeAttribute('style');
      shots.forEach(({ element, image }) => {
        element.style.opacity = '';
        image.style.width = '';
        image.style.transform = '';
      });
    }
    requestDraw();
  }

  window.addEventListener('scroll', requestDraw, { passive: true });
  window.addEventListener('resize', requestDraw);
  shots.forEach(({ image }) => image.addEventListener('load', requestDraw));
  motion.addEventListener('change', updateMotion);
  updateMotion();
})();
