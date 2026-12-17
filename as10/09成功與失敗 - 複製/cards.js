(() => {
const root = document.querySelector('.s09-chapter');
if (!root) return;

    (() => {
    const firstScene = root.querySelector('.s09-first-scene');
    const firstPrimary = root.querySelector('.s09-guanguan__primary');
    const firstNext = root.querySelector('.s09-guanguan__next');
    const scene = root.querySelector('.s09-page-scene');
    const firstPage = root.querySelector('.s09-page--first');
    const firstEntrance = new IntersectionObserver((entries, observer) => {
      if (entries[0].isIntersecting && !firstPage.closest('.s09-watercolor-cards').classList.contains('s09-waiting')) {
        firstPage.classList.add('s09-is-entered');
        observer.disconnect();
      }
    }, { threshold: .15 });
    firstEntrance.observe(firstPage);
    const secondPage = scene.querySelector('.s09-page');
    const primary = root.querySelector('.s09-tilyah__primary');
    const next = root.querySelector('.s09-tilyah__next');
    const secondLayout = secondPage.querySelector('.s09-page__layout');
    const endingLight = secondPage.querySelector('.s09-ending-light');
    const endingImages = [...secondPage.querySelectorAll('.s09-ending-image')];
    const endingCopies = [...secondPage.querySelectorAll('.s09-ending-copy')];
    const entrance = new IntersectionObserver(entries => {
      if (entries[0].intersectionRatio >= .5) {
        secondPage.classList.add('s09-is-entered');
      } else if (!entries[0].isIntersecting) {
        secondPage.classList.remove('s09-is-entered');
      }
    }, { threshold: [0, .5] });
    entrance.observe(secondPage);
    let pending = false;
    function update() {
      pending = false;
      const firstDistance = Math.max(1, firstScene.offsetHeight - firstPage.offsetHeight);
      const firstProgress = Math.max(0, Math.min(1, -firstScene.getBoundingClientRect().top / firstDistance));
      const firstTransition = Math.max(0, Math.min(1, (firstProgress - .25) / .5));
      firstPrimary.style.opacity = 1 - firstTransition;
      firstPrimary.style.transform = `translateY(${-20 * firstTransition}px)`;
      firstNext.style.opacity = firstTransition;
      firstNext.style.transform = `translateY(${20 * (1 - firstTransition)}px)`;
      firstNext.style.visibility = firstTransition > 0 ? "visible" : "hidden";
      const viewport = window.innerHeight;
      const scroll = Math.max(0, -scene.getBoundingClientRect().top);
      const progress = Math.max(0, Math.min(1, scroll / (viewport * 1.8)));
      const transition = Math.max(0, Math.min(1, (progress - .4) / .45));
      primary.style.opacity = 1 - transition;
      primary.style.transform = `translateY(${-20 * transition}px)`;
      next.style.opacity = transition;
      next.style.visibility = transition > 0 ? 'visible' : 'hidden';
      const clamp = value => Math.max(0, Math.min(1, value));
      const ending = Math.max(0, scroll / viewport - 1.8);
      secondLayout.style.opacity = 1 - clamp(ending / .8);
      endingLight.style.opacity = clamp(ending / 1.2) * .82;
      endingImages.forEach((image, index) => {
        const position = ending - (1.2 + index * 1.3);
        const fadeIn = clamp(position / .35);
        const fadeOut = index === endingImages.length - 1 ? 1 : 1 - clamp((position - .85) / .35);
        image.style.opacity = fadeIn * fadeOut;
        endingCopies[index].style.opacity = fadeIn * fadeOut;
      });
    }
    function scheduleUpdate() {
      if (!pending) { pending = true; requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    update();

    })();
  
})();
