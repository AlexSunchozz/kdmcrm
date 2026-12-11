import { Modal, Offcanvas } from '../../js/vendors.js';

const phoneMask = '+7 (___) ___-__-__';
const phoneSlots = [...phoneMask.matchAll(/_/g)].map(({ index }) => index);
const countryPrefix = '+7';

export default function initCallback() {
  const dialog = document.getElementById('callback-modal');
  const result = document.getElementById('callback-result-modal');
  if (!dialog || !result || !Modal) return;

  const modal = Modal.getOrCreateInstance(dialog);
  const resultModal = Modal.getOrCreateInstance(result);
  const form = dialog.querySelector('[data-kdm-callback-form]');
  const phone = form.elements.phone;
  const submit = form.querySelector('[type="submit"]');
  let opening = false;
  let showResult = false;
  let returnFocus;

  document.addEventListener('kdm:action', (event) => {
    if (event.detail?.action !== 'callback' || opening || returnFocus) return;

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
    submit.disabled = false;
    form.elements.name.focus();
  });

  dialog.addEventListener('hidden.bs.modal', () => {
    form.reset();
    setPhoneState(phone, '');
    submit.disabled = true;
    if (showResult) {
      showResult = false;
      resultModal.show();
      return;
    }
    restoreFocus();
  });

  result.addEventListener('hidden.bs.modal', restoreFocus);

  function restoreFocus() {
    returnFocus?.focus({ preventScroll: true });
    returnFocus = undefined;
  }

  phone.addEventListener('focus', () => {
    if (phone.value) return;
    phone.value = phoneMask;
    setPhoneState(phone, '');
    phone.setSelectionRange(phoneSlots[0], phoneSlots[0]);
  });

  phone.addEventListener('input', () => updatePhone(phone));

  phone.addEventListener('beforeinput', (event) => {
    if (!event.cancelable) return;
    const firstSlot = phoneSlots[0];
    const { selectionStart, selectionEnd } = phone;
    if (selectionStart < firstSlot && selectionEnd < phone.value.length) {
      phone.setSelectionRange(firstSlot, Math.max(firstSlot, selectionEnd));
    }

    if (phone.selectionStart !== phone.selectionEnd) return;
    if (event.inputType === 'insertText' && phone.classList.contains('is-valid')) {
      event.preventDefault();
      return;
    }

    const backward = event.inputType === 'deleteContentBackward';
    if (!backward && event.inputType !== 'deleteContentForward') return;

    // Backspace и Delete пропускают скобки, пробелы и дефисы, сохраняя код страны.
    const caret = phone.selectionStart;
    const position = backward
      ? phoneSlots.findLast((slot) => slot < caret && /\d/.test(phone.value[slot] ?? ''))
      : phoneSlots.find((slot) => slot >= caret && /\d/.test(phone.value[slot] ?? ''));
    event.preventDefault();
    if (position === undefined) return;
    phone.setRangeText('', position, position + 1, 'start');
    updatePhone(phone);
  });

  phone.addEventListener('blur', () => {
    if (phone.value === phoneMask) phone.value = '';
    if (!phone.value) setPhoneState(phone, '');
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (submit.disabled || !dialog.classList.contains('show')) return;
    showResult = true;
    modal.hide();
  });
}

function updatePhone(phone) {
  const value = phone.value;
  const hasPrefix = value.startsWith(countryPrefix);
  let start = hasPrefix ? countryPrefix.length : 0;
  // Вставка в первый слот может принести собственный +7 уже поверх шаблона.
  if (hasPrefix && value.startsWith(countryPrefix, phoneSlots[0])) {
    start = phoneSlots[0] + countryPrefix.length;
  }
  let digits = value.slice(start).replace(/\D/g, '');
  let caret = value.slice(start, phone.selectionStart).replace(/\D/g, '').length;

  // Вставка номера целиком допускает российские префиксы 8, 7 и +7.
  if (digits.length === phoneSlots.length + 1 && /^[78]/.test(digits)) {
    digits = digits.slice(1);
    caret -= 1;
  }
  digits = digits.slice(0, phoneSlots.length);

  let index = 0;
  phone.value = phoneMask.replace(/_/g, () => digits[index++] ?? '_');
  const position = phoneSlots[Math.max(0, caret)] ?? phoneMask.length;
  phone.setSelectionRange(position, position);
  setPhoneState(phone, digits);
}

function setPhoneState(phone, digits) {
  const complete = digits.length === phoneSlots.length;
  const partial = !complete && digits.length > 0;
  phone.classList.toggle('is-valid', complete);
  phone.classList.toggle('is-invalid', partial);
  if (partial) phone.setAttribute('aria-invalid', 'true');
  else phone.removeAttribute('aria-invalid');
  phone.setCustomValidity(phone.value && !complete ? 'Введите 10 цифр номера телефона после +7.' : '');
}
