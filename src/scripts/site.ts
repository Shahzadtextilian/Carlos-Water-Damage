/**
 * Lightweight interactive behavior for Carlos Water Damage Restoration:
 * 1. Accessible mobile navigation drawer toggle
 * 2. Contact / dispatch intake form validation and confirmation
 */
document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const mobileDrawer = document.querySelector<HTMLElement>('[data-mobile-menu]');

  if (menuBtn && mobileDrawer) {
    const toggleMenu = (open: boolean) => {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobileDrawer.classList.toggle('hidden', !open);
      menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    };

    menuBtn.addEventListener('click', () => {
      const currentlyOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      toggleMenu(!currentlyOpen);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        toggleMenu(false);
        menuBtn.focus();
      }
    });
  }

  const dispatchForm = document.querySelector<HTMLFormElement>('[data-dispatch-form]');
  if (dispatchForm) {
    const statusRegion = dispatchForm.querySelector<HTMLElement>('[data-form-status]');
    const errorRegion = dispatchForm.querySelector<HTMLElement>('[data-form-error]');

    dispatchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!statusRegion || !errorRegion) return;

      errorRegion.classList.add('hidden');
      errorRegion.textContent = '';

      const nameInput = dispatchForm.querySelector<HTMLInputElement>('#contact-name');
      const phoneInput = dispatchForm.querySelector<HTMLInputElement>('#contact-phone');
      const zipInput = dispatchForm.querySelector<HTMLInputElement>('#contact-zip');
      const issueInput = dispatchForm.querySelector<HTMLSelectElement>('#contact-issue');

      const nameVal = nameInput?.value.trim() ?? '';
      const phoneDigits = (phoneInput?.value ?? '').replace(/\D/g, '');
      const zipVal = zipInput?.value.trim() ?? '';

      if (nameVal.length < 2) {
        errorRegion.textContent = 'Please enter your name so a dispatcher knows who to ask for.';
        errorRegion.classList.remove('hidden');
        nameInput?.focus();
        return;
      }

      if (phoneDigits.length < 10) {
        errorRegion.textContent = 'Please enter a valid 10-digit phone number, or call (650) 111-1111 directly for immediate help.';
        errorRegion.classList.remove('hidden');
        phoneInput?.focus();
        return;
      }

      if (zipVal.length > 0 && !/^\d{5}$/.test(zipVal)) {
        errorRegion.textContent = 'Please enter a valid 5-digit San Carlos-area ZIP code (for example, 94070).';
        errorRegion.classList.remove('hidden');
        zipInput?.focus();
        return;
      }

      const selectedIssue = issueInput?.options[issueInput.selectedIndex]?.text ?? 'Water Damage Assessment';
      statusRegion.innerHTML = `
        <p class="font-semibold text-sky-950">Callback request recorded for ${escapeHtml(nameVal)}</p>
        <p class="mt-1 text-sm text-slate-700">
          Topic: <strong>${escapeHtml(selectedIssue)}</strong>. For active standing water or an ongoing leak, please call
          <a href="tel:+16501111111" class="link-prose tabular-nums">(650) 111-1111</a> directly so your call can be routed to an available local restoration provider right away.
        </p>
      `;
      statusRegion.classList.remove('hidden');
      dispatchForm.reset();
    });
  }
});

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
