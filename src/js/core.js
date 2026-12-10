import { Offcanvas } from './vendors.js';

export default function initCore() {
  const header = document.querySelector('[data-kdm-header]');
  const menu = header?.querySelector('[data-kdm-menu]');
  const panel = header?.querySelector('#header-menu');
  const navigation = header?.querySelector('#main-navigation');

  if (menu && panel && navigation) {
    panel.addEventListener('show.bs.offcanvas', () => menu.setAttribute('aria-expanded', 'true'));
    panel.addEventListener('hidden.bs.offcanvas', () => menu.setAttribute('aria-expanded', 'false'));
    navigation.addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (!link) return;

      const target = document.getElementById(link.hash.slice(1));
      const offcanvas = Offcanvas?.getInstance(panel);
      if (!target) {
        event.preventDefault();
        emitAction(link, link.hash.slice(1));
      } else if (offcanvas && menu.getAttribute('aria-expanded') === 'true' &&
                 !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        panel.addEventListener('hidden.bs.offcanvas', () => {
          if (location.hash === link.hash) target.scrollIntoView();
          else location.hash = link.hash;
        }, { once: true });
      }
      offcanvas?.hide();
    });
  }

  document.addEventListener('click', (event) => {
    const control = event.target.closest('[data-kdm-action]');
    if (control) emitAction(control, control.dataset.kdmAction);
  });
}

function emitAction(control, action) {
  control.dispatchEvent(new CustomEvent('kdm:action', { bubbles: true, detail: { action } }));
}
