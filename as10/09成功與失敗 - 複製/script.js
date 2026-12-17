(() => {
const root = document.querySelector('.s09-chapter');
if (!root) return;

    const stage = root.querySelector('.s09-stage');
    const video = root.querySelector('.s09-video');
    const scene = root.querySelector('.s09-scroll-scene');
    const sceneFade = root.querySelector('.s09-scene-fade');
    const storyTransition = root.querySelector('.s09-story-transition');
    const folder = new URL('./跑馬燈要用的/', document.currentScript.src).href;
    const files = ['01-讀書.png', '02-舞蹈教室-v2.png', '03-車窗-v2.png', '04-化妝-v2.png', '05-飛機.png', '06-教室.png', '07-練習室-v2.png', '08-演唱會-v3.png', '09-飲料店.png', '01-觀眾近景.png', '03-粉色舞台.png', '02-女團剪影.png', 'final frame拷貝/色鉛筆試作-眼睛特寫-遠景參考版.png'];
    video.src = folder + '跑馬燈zoomout.mp4';
    files.forEach((file, index) => {
      const layer = document.createElement('div');
      const image = document.createElement('div');
      layer.className = 's09-layer';
      image.className = 's09-layer__image';
      layer.style.setProperty('--s09-delay', `${index * 240}ms`);
      image.style.backgroundImage = `url("${folder + file}")`;
      layer.appendChild(image);
      stage.appendChild(layer);
    });
    let introTimer;
    let ticking = false;
    let targetVideoTime = 0;
    function seekVideo() {
      if (!Number.isFinite(video.duration) || video.seeking) return;
      if (Math.abs(video.currentTime - targetVideoTime) > 0.025) video.currentTime = targetVideoTime;
    }
    function updateVideo() {
      ticking = false;
      if (!stage.classList.contains('s09-finished')) return;
      const distance = root.querySelector('.s09-scroll-track').offsetHeight;
      const progress = Math.max(0, Math.min(1, -scene.getBoundingClientRect().top / distance));
      const videoVisible = video.readyState >= 2 && !video.error;
      const blend = videoVisible ? Math.min(1, progress / .06) : 0;
      stage.style.opacity = 1 - blend;
      video.style.opacity = blend;
      sceneFade.style.opacity = Math.max(0, Math.min(1, 1 - storyTransition.getBoundingClientRect().top / innerHeight));
      if (Number.isFinite(video.duration) && video.duration > 0) {
        targetVideoTime = progress * Math.max(0, video.duration - 0.04);
        seekVideo();
      }
    }
    function scheduleUpdate() {
      if (!ticking) { ticking = true; requestAnimationFrame(updateVideo); }
    }
    let introReady = false;
    function enterIntro() {
      if (!introReady) return;
      const top = scene.getBoundingClientRect().top;
      if (top > 1) return;
      window.removeEventListener('scroll', enterIntro);
      if (top < -innerHeight * .25) {
        stage.classList.add('s09-finished');
        scheduleUpdate();
        return;
      }
      replay();
    }
    function replay() {
      clearTimeout(introTimer);
      root.classList.add('s09-intro');
      window.scrollTo({ top: window.scrollY + scene.getBoundingClientRect().top, behavior: 'instant' });
      stage.classList.remove('s09-playing', 's09-finished');
      stage.style.opacity = 1;
      video.style.opacity = 0;
      sceneFade.style.opacity = 0;
      targetVideoTime = 0;
      if (Number.isFinite(video.duration)) video.currentTime = 0;
      void stage.offsetWidth;
      stage.classList.add('s09-playing');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      introTimer = setTimeout(() => {
        stage.classList.add('s09-finished');
        root.classList.remove('s09-intro');
        scheduleUpdate();
      }, reduced ? 50 : (files.length - 1) * 240 + 1200);
    }
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    video.addEventListener('loadedmetadata', scheduleUpdate);
    video.addEventListener('loadeddata', scheduleUpdate);
    video.addEventListener('error', scheduleUpdate);
    video.addEventListener('seeked', seekVideo);
    const conversation = root.querySelector('.s09-conversation');
    const groups = [...conversation.querySelectorAll('.s09-conversation__group')];
    const messages = groups.flatMap(group => [...group.querySelectorAll('.s09-message')]);
    const steps = conversation.querySelector('.s09-conversation__steps');
    const captions = ['Angel 其實想過要按下暫停鍵。', '當練舞把念書時間越擠越少的時候，他也想過暫停。', '但她不打算設停損點，就這樣一路練到了現在。', '不過她心裡還是把學業擺在第一順位，打算繼續拚學測。', '至於以後還想走哪條路？', '想到或許能當舞蹈老師或考啦啦隊隊員？', '畢竟練了這麼多年的舞，她也希望能靠這項專長養活自己。', '對Angel來說，現實的帳向來很清楚。'];
    const captionText = conversation.querySelector('.s09-captions span');
    const cheerVideo = conversation.querySelector('.s09-cheer-video');
    cheerVideo.playbackRate = 1 / 1.5;
    messages.forEach(() => {
      const step = document.createElement('div');
      step.className = 's09-conversation__step';
      steps.appendChild(step);
    });
    let currentMessage = -1;
    let playerTimer;
    let pauseTimer;
    let playTimer;
    let cheerStarted = false;
    let captionIndex = -1;
    let captionTimer;
    let automaticCaptions = false;
    let automaticTransition = false;
    let captionsFinished = false;
    let lastScrollY = window.scrollY;
    let replayGuardUntil = 0;
    const playerOverlay = conversation.querySelector('.s09-player-overlay');
    const readingFade = conversation.querySelector('.s09-reading-fade');
    const captionBox = conversation.querySelector('.s09-captions');
    const readingSection = root.querySelector('.s09-watercolor-cards');
    const skipButton = conversation.querySelector('.s09-skip-animation');
    function returnToConversation() {
      if (!root.classList.contains('s09-awaiting-pause') || skipButton.disabled) return false;
      clearTimeout(playerTimer);
      clearTimeout(pauseTimer);
      clearTimeout(playTimer);
      clearTimeout(captionTimer);
      automaticCaptions = false;
      automaticTransition = false;
      skipButton.disabled = false;
      readingSection.classList.remove('s09-waiting');
      captionsFinished = false;
      cheerStarted = false;
      captionIndex = -1;
      cheerVideo.pause();
      if (Number.isFinite(cheerVideo.duration)) cheerVideo.currentTime = 0;
      cheerVideo.classList.remove('s09-active');
      playerOverlay.classList.remove('s09-show', 's09-paused', 's09-playing', 's09-play-clicked');
      conversation.classList.remove('s09-paused');
      readingFade.classList.remove('s09-visible');
      captionBox.classList.remove('s09-fade-out');
      captionText.textContent = '';
      captionText.hidden = true;
      root.classList.remove('s09-awaiting-pause');
      const stepHeight = steps.firstElementChild.offsetHeight;
      const previousStep = window.scrollY + conversation.getBoundingClientRect().top + (messages.length - 2 + .1) * stepHeight;
      window.scrollTo(0, previousStep);
      updateConversation();
      return true;
    }
    window.addEventListener('wheel', event => {
      if (root.classList.contains('s09-awaiting-pause') && performance.now() < replayGuardUntil) { event.preventDefault(); return; }
      if (event.deltaY < 0 && returnToConversation()) event.preventDefault();
    }, { passive: false });
    let touchStartY = 0;
    window.addEventListener('touchstart', event => {
      if (event.touches.length === 1) touchStartY = event.touches[0].clientY;
    }, { passive: true });
    window.addEventListener('touchmove', event => {
      if (root.classList.contains('s09-awaiting-pause') && performance.now() < replayGuardUntil) { event.preventDefault(); return; }
      if (event.touches.length === 1 && event.touches[0].clientY - touchStartY > 20 && returnToConversation()) event.preventDefault();
    }, { passive: false });
    window.addEventListener('keydown', event => {
      if (['ArrowUp', 'PageUp', 'Home'].includes(event.key) && returnToConversation()) event.preventDefault();
    });
    function updateCaption(step) {
      const index = step - messages.length;
      captionIndex = index;
      captionText.textContent = conversation.classList.contains('s09-paused') && index >= 0 ? (captions[Math.min(index, captions.length - 1)] || '') : '';
      captionText.hidden = !captionText.textContent;
      if (conversation.classList.contains('s09-paused') && index >= 4 && !cheerStarted) {
        cheerStarted = true;
        playerOverlay.classList.add('s09-playing');
        playTimer = setTimeout(() => {
          playerOverlay.classList.add('s09-play-clicked');
          cheerVideo.classList.add('s09-active');
          if (captionIndex < captions.length - 1) cheerVideo.play().catch(() => {});
        }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1400);
      } else if (index < 4 && cheerStarted) {
        clearTimeout(playTimer);
        cheerStarted = false;
        cheerVideo.pause();
        cheerVideo.currentTime = 0;
        cheerVideo.classList.remove('s09-active');
        playerOverlay.classList.remove('s09-playing', 's09-play-clicked');
      }
      if (cheerStarted && index >= captions.length - 1) {
        cheerVideo.pause();
        if (Number.isFinite(cheerVideo.duration)) {
          cheerVideo.currentTime = Math.min(4.3, Math.max(0, cheerVideo.duration - 0.05));
        }
      } else if (cheerStarted && index >= 4 && cheerVideo.classList.contains('s09-active') && cheerVideo.paused && !cheerVideo.ended) {
        cheerVideo.play().catch(() => {});
      }
    }
    function enterWatercolor() {
      automaticTransition = true;
      readingSection.classList.add('s09-waiting');
      readingSection.querySelector('.s09-page--first').classList.remove('s09-is-entered');
      root.classList.remove('s09-awaiting-pause');
      readingSection.scrollIntoView({ behavior: 'instant', block: 'start' });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        readingSection.classList.remove('s09-waiting');
        readingSection.querySelector('.s09-page--first').classList.add('s09-is-entered');
        automaticCaptions = false;
        automaticTransition = false;
        captionsFinished = true;
        lastScrollY = window.scrollY;
      }));
    }
    skipButton.addEventListener('click', () => {
      if (skipButton.disabled || !root.classList.contains('s09-awaiting-pause')) return;
      skipButton.disabled = true;
      clearTimeout(playerTimer);
      clearTimeout(pauseTimer);
      clearTimeout(playTimer);
      clearTimeout(captionTimer);
      automaticCaptions = true;
      cheerVideo.pause();
      captionBox.classList.add('s09-fade-out');
      readingFade.classList.add('s09-visible');
      captionTimer = setTimeout(enterWatercolor, 1000);
    });
    function startAutomaticCaptions() {
      automaticCaptions = true;
      let index = 0;
      function showNext() {
        updateCaption(messages.length + index);
        if (index < captions.length - 1) {
          index++;
          captionTimer = setTimeout(showNext, 3000);
        } else {
          captionTimer = setTimeout(() => {
            readingFade.classList.add('s09-visible');
            captionTimer = setTimeout(() => {
              captionBox.classList.add('s09-fade-out');
              captionTimer = setTimeout(enterWatercolor, 800);
            }, 1000);
          }, 3000);
        }
      }
      showNext();
    }
    function replayCaptions() {
      skipButton.disabled = false;
      captionsFinished = false;
      automaticCaptions = true;
      clearTimeout(playTimer);
      clearTimeout(captionTimer);
      cheerStarted = false;
      cheerVideo.pause();
      if (Number.isFinite(cheerVideo.duration)) cheerVideo.currentTime = 0;
      cheerVideo.classList.remove('s09-active');
      readingFade.classList.remove('s09-visible');
      captionBox.classList.remove('s09-fade-out');
      playerOverlay.classList.remove('s09-playing', 's09-play-clicked');
      playerOverlay.classList.add('s09-show', 's09-paused');
      conversation.classList.add('s09-paused');
      groups[0].classList.remove('s09-active');
      groups[1].classList.add('s09-active');
      messages[messages.length - 1].classList.add('s09-visible');
      currentMessage = messages.length - 1;
      const stepHeight = steps.firstElementChild.offsetHeight;
      const position = window.scrollY + conversation.getBoundingClientRect().top + (messages.length - 1) * stepHeight;
      window.scrollTo(0, position);
      root.classList.add('s09-awaiting-pause');
      replayGuardUntil = performance.now() + 800;
      startAutomaticCaptions();
    }
    function updateConversation() {
      const scrollingUp = window.scrollY < lastScrollY;
      lastScrollY = window.scrollY;
      const bounds = conversation.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= innerHeight) {
        if (root.classList.contains('s09-awaiting-pause')) {
          clearTimeout(playerTimer);
          clearTimeout(pauseTimer);
          clearTimeout(playTimer);
          clearTimeout(captionTimer);
          automaticCaptions = false;
          cheerVideo.pause();
          root.classList.remove('s09-awaiting-pause');
        }
        return;
      }
      if (automaticCaptions || automaticTransition || root.classList.contains('s09-awaiting-pause')) return;
      if (captionsFinished && scrollingUp && bounds.top <= 0) {
        replayCaptions();
        return;
      }
      const stepHeight = steps.firstElementChild.offsetHeight;
      const scrollStep = -conversation.getBoundingClientRect().top / stepHeight;
      let step = Math.floor(scrollStep);
      if (!scrollingUp && currentMessage === messages.length - 2 && scrollStep >= messages.length - 2 + .12) step = messages.length - 1;
      if (step >= messages.length - 1 && currentMessage < messages.length - 1 && !conversation.classList.contains('s09-paused')) {
        const stopAt = window.scrollY + conversation.getBoundingClientRect().top + (messages.length - 1) * stepHeight;
        root.classList.add('s09-awaiting-pause');
        replayGuardUntil = performance.now() + 800;
        window.scrollTo({ top: stopAt, behavior: 'instant' });
        step = messages.length - 1;
      }
      const nextMessage = Math.max(-1, Math.min(messages.length - 1, step));
      updateCaption(step);
      if (nextMessage === currentMessage) return;
      if (nextMessage !== messages.length - 1) {
        root.classList.remove('s09-awaiting-pause');
        clearTimeout(playerTimer);
        clearTimeout(pauseTimer);
        clearTimeout(captionTimer);
        readingFade.classList.remove('s09-visible');
        captionBox.classList.remove('s09-fade-out');
        playerOverlay.classList.remove('s09-show', 's09-paused');
        conversation.classList.remove('s09-paused');
        updateCaption(step);
      }
      currentMessage = nextMessage;
      messages.forEach((message, index) => {
        const replacedTyping = message.classList.contains('s09-typing-before-text') && nextMessage > index;
        message.classList.toggle('s09-visible', index <= nextMessage && !replacedTyping);
      });
      const activeGroup = nextMessage < 0 ? -1 : nextMessage < groups[0].children.length ? 0 : 1;
      groups.forEach((group, index) => group.classList.toggle('s09-active', index === activeGroup));
      if (nextMessage === messages.length - 1) {
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        playerTimer = setTimeout(() => {
          playerOverlay.classList.add('s09-show');
          pauseTimer = setTimeout(() => {
            playerOverlay.classList.add('s09-paused');
            conversation.classList.add('s09-paused');
            startAutomaticCaptions();
          }, reduced ? 0 : 2000);
        }, reduced ? 0 : 8450);
      }
      if (activeGroup >= 0) requestAnimationFrame(() => {
        const group = groups[activeGroup];
        group.scrollTo({ top: group.scrollHeight, behavior: 'smooth' });
      });
    }
    window.addEventListener('scroll', updateConversation, { passive: true });
    window.addEventListener('resize', updateConversation);
    updateConversation();
    Promise.all(files.map(file => {
      const image = new Image();
      image.src = folder + file;
      return image.decode().catch(() => {});
    })).then(() => {
      introReady = true;
      enterIntro();
    });
    window.addEventListener('scroll', enterIntro, { passive: true });
  
})();
