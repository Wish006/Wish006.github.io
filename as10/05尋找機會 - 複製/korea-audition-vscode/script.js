
  const scene = document.querySelector(".audition-scene");
  const stage = scene.querySelector(".desktop-stage");
  const desktop = scene.querySelector(".desktop");
  const desktopFolder = scene.querySelector(".desktop-folder");
  const firstFolder = scene.querySelector("#first-folder");
  const desktopIcon = desktopFolder.querySelector(".folder-icon");
  const firstIcon = firstFolder.querySelector(".folder-icon");
  const files = scene.querySelector(".files");
  const reader = scene.querySelector(".reader");
  const readerSlot = scene.querySelector(".reader-slot");
  const browserBar = reader.querySelector(".browser-bar");
  const greenDot = browserBar.querySelector(".lights span:nth-child(3)");
  const cursor = scene.querySelector(".cursor");
  const ring = cursor.querySelector(".click-ring");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const endingTrack = document.querySelector(".ending-track");
  const endingStage = endingTrack.querySelector(".ending-stage");
  const endingStudio = endingTrack.querySelector(".ending-studio");
  const endingShade = endingTrack.querySelector(".ending-shade");
  const endingCopy = endingTrack.querySelector(".ending-copy");
  let frame = 0;

  function range(value, start, end) {
    return Math.max(0, Math.min(1, (value - start) / (end - start)));
  }

  function ease(value) {
    return value * value * (3 - 2 * value);
  }

  function between(from, to, fraction) {
    return from + (to - from) * fraction;
  }

  function showWindow(panel, fraction, offset = 0) {
    const shown = fraction > 0;
    panel.classList.toggle("is-open", shown);
    panel.inert = !shown;
    const hidden = String(!shown);
    if (panel.getAttribute("aria-hidden") !== hidden) {
      panel.setAttribute("aria-hidden", hidden);
    }
    panel.style.opacity = fraction;
    const scale = between(.97, 1, fraction) - offset * .02;
    panel.style.transform = "translate(" + (-12 * offset) + "px, " +
      (between(14, 0, fraction) - 11 * offset) + "px) scale(" + scale + ")";
  }

  function iconCenter(icon, bounds) {
    const rect = icon.getBoundingClientRect();
    return {
      x: rect.left + rect.width * .54 - bounds.left - desktop.clientLeft,
      y: rect.top + rect.height * .55 - bounds.top - desktop.clientTop
    };
  }

  function pressAmount(fraction) {
    return Math.sin(Math.PI * fraction);
  }

  function expandReader(amount) {
    const slot = readerSlot.getBoundingClientRect();
    const bounds = desktop.getBoundingClientRect();
    const viewport = stage.getBoundingClientRect();
    const originX = bounds.left + desktop.clientLeft;
    const originY = bounds.top + desktop.clientTop;
    reader.style.inset = "auto";
    reader.style.left = between(slot.left, viewport.left, amount) - originX + "px";
    reader.style.top = between(slot.top, viewport.top, amount) - originY + "px";
    reader.style.width = between(slot.width, viewport.width, amount) + "px";
    reader.style.height = between(slot.height, viewport.height, amount) + "px";
    reader.style.borderRadius = between(17, 0, amount) + "px";
    reader.style.borderColor = "rgb(54 51 62 / " + (1 - amount) + ")";
    reader.classList.toggle("is-expanded", amount === 1);
    browserBar.style.height = between(60, 0, amount) + "px";
    browserBar.style.paddingBlock = between(10, 0, amount) + "px";
    browserBar.style.opacity = 1 - amount;
    browserBar.style.visibility = amount === 1 ? "hidden" : "";
    return bounds;
  }

  function renderEnding() {
    const track = endingTrack.getBoundingClientRect();
    const height = endingStage.clientHeight;
    const progress = range(-track.top, 0, Math.max(1, track.height - height));
    const bloom = ease(range(progress, .015, .32));
    const dim = ease(range(progress, .32, .52));
    const arrival = ease(range(progress, .54, .87));
    const reduced = reduceMotion.matches;
    const radius = between(1, 174, bloom);
    endingStudio.style.opacity = between(1, .60, dim) * (reduced ? 1 : range(bloom, 0, .15));
    endingStudio.style.maskImage = reduced || bloom === 1 ? "none" :
      "radial-gradient(ellipse " + radius + "% " + radius +
      "% at 47% 53%, #000 0%, #000 62%, transparent 100%)";
    endingShade.style.opacity = ease(range(progress, .54, .75));

    const copyHeight = endingCopy.offsetHeight;
    const centered = (height - copyHeight) / 2;
    // 畫面較矮時，文字繼續移動到段尾可讀的位置。
    const destination = Math.min(centered, height - copyHeight - 18);
    const top = reduced && copyHeight < height ? centered : between(height, destination, arrival);
    endingCopy.style.opacity = range(progress, .54, .61);
    endingCopy.style.visibility = progress >= .54 ? "visible" : "hidden";
    endingCopy.style.transform = "translateY(" + top + "px)";
  }

  function render() {
    frame = 0;
    renderEnding();
    const section = scene.getBoundingClientRect();
    // 回到段落上方時，進度歸零。再次往下滑就會從桌面開始。
    const progress = range(-section.top, 0, Math.max(1, section.height - stage.offsetHeight)) * 1.48;
    const firstPress = range(progress, .23, .30);
    const secondPress = range(progress, .73, .80);
    const greenPress = range(progress, 1.10, 1.17);
    const filesOpen = ease(range(progress, .27, .38));
    const readerOpen = ease(range(progress, .77, .88));
    const expanded = ease(range(progress, 1.16, 1.30));

    showWindow(files, filesOpen, readerOpen);
    showWindow(reader, readerOpen);
    const bounds = expandReader(expanded);
    desktopFolder.classList.toggle("is-selected", progress >= .23);
    firstFolder.classList.toggle("is-selected", progress >= .73);

    const animated = !reduceMotion.matches;
    const firstMovement = ease(range(progress, .08, .23));
    const secondMovement = ease(range(progress, .57, .73));
    const thirdMovement = ease(range(progress, .98, 1.10));
    const visibility = range(progress, .055, .095) * (1 - range(progress, 1.15, 1.19));
    cursor.style.opacity = animated ? visibility : 0;
    desktopIcon.style.transform = "";
    firstIcon.style.transform = "";
    greenDot.style.transform = "";

    if (animated && visibility > 0) {
      const coverTarget = iconCenter(desktopIcon, bounds);
      const folderTarget = iconCenter(firstIcon, bounds);
      const greenTarget = iconCenter(greenDot, bounds);
      const fromX = between(bounds.width * .77, coverTarget.x, firstMovement);
      const fromY = between(bounds.height * .76, coverTarget.y, firstMovement);
      const cursorX = between(between(fromX, folderTarget.x, secondMovement), greenTarget.x, thirdMovement);
      const cursorY = between(between(fromY, folderTarget.y, secondMovement), greenTarget.y, thirdMovement);
      cursor.style.transform = "translate(" + cursorX + "px, " + cursorY + "px)";
      desktopIcon.style.transform = "scale(" + (1 - .11 * pressAmount(firstPress)) + ")";
      firstIcon.style.transform = "scale(" + (1 - .11 * pressAmount(secondPress)) + ")";
      greenDot.style.transform = "scale(" + (1 - .25 * pressAmount(greenPress)) + ")";
      const click = progress < .50 ? firstPress : progress < .95 ? secondPress : greenPress;
      ring.style.opacity = pressAmount(click);
      ring.style.transform = "translate(-50%, -50%) scale(" + between(.65, 2.65, click) + ")";
    }
  }

  function scheduleRender() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  window.addEventListener("scroll", scheduleRender, { passive: true });
  window.addEventListener("resize", scheduleRender);
  window.addEventListener("pageshow", scheduleRender);
  reduceMotion.addEventListener("change", scheduleRender);
  document.fonts?.ready.then(scheduleRender);
  render();
