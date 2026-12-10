import { Swiper } from '../../../js/vendors.js';

export default function initArticles() {
  const slider = document.querySelector('[data-kdm-articles-slider]');
  if (!slider || !Swiper) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const getGap = () => parseFloat(getComputedStyle(slider).columnGap);
  const swiper = new Swiper(slider, {
    slidesPerView: 'auto',
    spaceBetween: getGap(),
    grabCursor: true,
    watchOverflow: true,
    speed: reducedMotion.matches ? 0 : 300,
    on: {
      beforeResize(instance) {
        instance.params.spaceBetween = getGap();
      },
    },
  });

  reducedMotion.addEventListener('change', ({ matches }) => {
    swiper.params.speed = matches ? 0 : 300;
  });

  slider.addEventListener('keydown', (event) => {
    if (event.target !== slider || swiper.isLocked || event.altKey || event.ctrlKey || event.metaKey) return;

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      swiper.slidePrev();
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      swiper.slideNext();
    }
  });
}
