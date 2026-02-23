/**
 * VexUI Accessibility Utilities
 *
 * Implements focus trapping, focus restoration, and ARIA attributes management
 * for modals, drawers, and alerts.
 */

// Helper to get all focusable elements within a container
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => !el.hasAttribute('disabled') && !el.getAttribute('aria-hidden')
  );
}

// Trap focus within a container
export function trapFocus(container: HTMLElement, event: KeyboardEvent): void {
  const focusable = getFocusableElements(container);
  if (focusable.length === 0) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey) {
    if (document.activeElement === first) {
      last.focus();
      event.preventDefault();
    }
  } else {
    if (document.activeElement === last) {
      first.focus();
      event.preventDefault();
    }
  }
}

// Store previously focused element to restore later
let previousFocus: HTMLElement | null = null;

export function saveFocus(): void {
  if (typeof document !== 'undefined' && document.activeElement) {
    previousFocus = document.activeElement as HTMLElement;
  }
}

export function restoreFocus(): void {
  if (previousFocus && typeof document !== 'undefined' && document.body.contains(previousFocus)) {
    previousFocus.focus();
    previousFocus = null;
  }
}

// Set ARIA attributes for alerts
export function setupAlertA11y(element: HTMLElement, priority: 'critical' | 'high' | 'normal' | 'low'): void {
  element.setAttribute('role', 'alert');
  // Critical/High should be assertive, others polite
  const liveMode = (priority === 'critical' || priority === 'high') ? 'assertive' : 'polite';
  element.setAttribute('aria-live', liveMode);
  element.setAttribute('aria-atomic', 'true');
}

// Set ARIA attributes for modals
export function setupModalA11y(element: HTMLElement, titleId: string, descId?: string): void {
  element.setAttribute('role', 'dialog');
  element.setAttribute('aria-modal', 'true');
  element.setAttribute('aria-labelledby', titleId);
  if (descId) {
    element.setAttribute('aria-describedby', descId);
  }
}
