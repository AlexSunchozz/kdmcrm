export default function initPricing() {
  const form = document.querySelector('[data-kdm-pricing-form]');
  if (!form) return;

  const status = form.querySelector('[data-kdm-pricing-status]');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.hidden = false;
  });
  form.addEventListener('input', () => { status.hidden = true; });
  form.querySelector('[type="submit"]').disabled = false;
}
