const preferenceKey = 'kdm:cookie-consent';

export default function initCookieBanner() {
  const banner = document.getElementById('cookie-banner');
  if (!banner) return;

  const settings = document.querySelector('[data-kdm-cookie-settings]');
  const details = banner.querySelector('#cookie-banner-details');
  const more = banner.querySelector('[aria-controls="cookie-banner-details"]');
  const firstChoice = banner.querySelector('[data-kdm-cookie-choice]');
  let returnFocus = false;

  try {
    const preference = localStorage.getItem(preferenceKey);
    banner.hidden = preference === 'accepted' || preference === 'rejected';
  } catch {
    banner.hidden = false;
  }

  settings?.addEventListener('click', (event) => {
    event.preventDefault();
    returnFocus = true;
    banner.hidden = false;
    firstChoice.focus();
  });

  more.addEventListener('click', () => {
    details.hidden = !details.hidden;
    more.setAttribute('aria-expanded', String(!details.hidden));
  });

  banner.addEventListener('click', (event) => {
    const choice = event.target.closest('[data-kdm-cookie-choice]');
    if (!choice) return;

    try {
      localStorage.setItem(preferenceKey, choice.dataset.kdmCookieChoice);
    } catch {
      // При недоступном хранилище закрываем баннер до следующей загрузки.
    }

    details.hidden = true;
    more.setAttribute('aria-expanded', 'false');
    banner.hidden = true;
    if (returnFocus) settings.focus();
    returnFocus = false;
  });
}
