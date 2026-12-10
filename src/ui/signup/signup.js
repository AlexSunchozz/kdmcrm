import { Modal, Offcanvas } from '../../js/vendors.js';

export default function initSignup() {
  const dialog = document.getElementById('signup-modal');
  if (!dialog || !Modal) return;

  const modal = Modal.getOrCreateInstance(dialog);
  const body = dialog.querySelector('.modal-body');
  const steps = [...dialog.querySelectorAll('[data-kdm-signup-step]')];
  const [account, verification, company] = steps;
  const email = account.elements.email;
  const password = account.elements.password;
  const code = verification.elements.code;
  const digits = [...dialog.querySelectorAll('.kdm-signup__digits span')];
  const passwordToggle = account.querySelector('[data-kdm-signup-password]');
  const resendStatus = verification.querySelector('[data-kdm-signup-resend-status]');
  let currentStep = 0;
  let opening = false;
  let returnFocus;

  function showStep(index, focus = true) {
    currentStep = index;
    steps.forEach((step, position) => { step.hidden = position !== index; });
    body.scrollTop = 0;
    if (focus) steps[index].querySelector('h3').focus();
  }

  function renderCode() {
    const value = code.value.replace(/[^0-9]/g, '').slice(0, digits.length);
    if (code.value !== value) code.value = value;
    digits.forEach((digit, index) => { digit.textContent = value[index] ?? ''; });
  }

  function showPassword(visible) {
    password.type = visible ? 'text' : 'password';
    passwordToggle.textContent = visible ? 'Скрыть' : 'Показать';
  }

  document.addEventListener('kdm:action', (event) => {
    if (event.detail?.action !== 'signup' || opening || dialog.classList.contains('show')) return;

    opening = true;
    const trigger = event.target;
    const panel = trigger.closest('.offcanvas, .offcanvas-xl');
    const offcanvas = panel?.matches('.show, .showing') && Offcanvas?.getInstance(panel);
    if (offcanvas) {
      returnFocus = document.querySelector('[data-kdm-menu]');
      panel.addEventListener('hidden.bs.offcanvas', () => modal.show(trigger), { once: true });
      offcanvas.hide();
    } else {
      returnFocus = trigger;
      modal.show(trigger);
    }
  });

  dialog.addEventListener('shown.bs.modal', () => {
    opening = false;
    showStep(0);
  });

  dialog.addEventListener('hidden.bs.modal', () => {
    [account, verification, company].forEach((form) => form.reset());
    showPassword(false);
    renderCode();
    resendStatus.hidden = true;
    dialog.querySelector('[data-kdm-signup-email]').textContent = '';
    dialog.querySelector('[data-kdm-signup-company]').textContent = '';
    showStep(0, false);
    returnFocus?.focus({ preventScroll: true });
    returnFocus = undefined;
  });

  account.addEventListener('submit', (event) => {
    event.preventDefault();
    const destination = verification.querySelector('[data-kdm-signup-email]');
    if (destination.textContent !== email.value) {
      code.value = '';
      renderCode();
      resendStatus.hidden = true;
    }
    destination.textContent = email.value;
    showStep(1);
  });

  verification.addEventListener('submit', (event) => {
    event.preventDefault();
    showStep(2);
  });

  company.addEventListener('submit', (event) => {
    event.preventDefault();
    dialog.querySelector('[data-kdm-signup-company]').textContent = company.elements.company.value.trim();
    showStep(3);
  });

  code.addEventListener('input', renderCode);
  code.addEventListener('paste', (event) => {
    if (!event.clipboardData) return;

    event.preventDefault();
    const value = event.clipboardData.getData('text').replace(/[^0-9]/g, '');
    code.setRangeText(value, code.selectionStart, code.selectionEnd, 'end');
    renderCode();
  });

  passwordToggle.addEventListener('click', () => showPassword(password.type === 'password'));

  verification.querySelector('[data-kdm-signup-resend]').addEventListener('click', () => {
    resendStatus.hidden = false;
    resendStatus.textContent = 'Отправка писем в предпросмотре недоступна.';
  });

  dialog.querySelectorAll('[data-kdm-signup-back]').forEach((button) => {
    button.addEventListener('click', () => showStep(currentStep - 1));
  });

  [account, verification, company].forEach((form) => { form.querySelector('[type="submit"]').disabled = false; });
}
