import { useOmsNotificationStore } from '../store/useOmsNotificationStore';

/**
 * Dispatches a custom event to the window so the core shell can listen to it.
 * The core shell subscribes to "mfe:notification" events for toasts/alerts.
 * Also appends the notification to the OMS notification store for future use.
 */
export function dispatchNotification({ type = 'success', title, message }) {
  const detail = { source: 'oms', type, title, message, timestamp: Date.now() };
  const event = new CustomEvent('mfe:notification', { detail });
  window.dispatchEvent(event);
  useOmsNotificationStore.getState().addNotification(detail);
}
