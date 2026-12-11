export type ToastType = 'success' | 'info' | 'error';

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

export const AUTO_DISMISS_MS = 4000;

let nextId = 1;

/** Simple in-app toast notifications (Angular: NotificationService). */
export const notifications = $state<{ toasts: Toast[] }>({ toasts: [] });

export function dismissToast(id: number): void {
  notifications.toasts = notifications.toasts.filter(t => t.id !== id);
}

export function showToast(message: string, type: ToastType = 'success'): number {
  const toast: Toast = { id: nextId++, message, type };
  notifications.toasts = [...notifications.toasts, toast];
  setTimeout(() => dismissToast(toast.id), AUTO_DISMISS_MS);
  return toast.id;
}
