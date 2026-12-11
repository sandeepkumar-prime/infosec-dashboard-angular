/** Application-wide configuration (Angular: APP_CONFIG InjectionToken). */
export interface AppConfig {
  appName: string;
  organization: string;
  currentUser: string;
  /**
   * Fixed "now" used for relative times and overdue calculations so that the
   * Angular baseline and this Svelte app render identical output.
   */
  referenceDate: string;
}

export const DEFAULT_APP_CONFIG: AppConfig = {
  appName: 'SecureScope 360',
  organization: 'Northwind Global Services',
  currentUser: 'Security Analyst',
  referenceDate: '2026-11-18T09:00:00Z'
};

export const config: AppConfig = DEFAULT_APP_CONFIG;
