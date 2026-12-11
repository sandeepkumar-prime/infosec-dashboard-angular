import { fireEvent, render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import App from '../App.svelte';

// Port of app.component.spec.ts
describe('App', () => {
  it('renders the shell with both navigation links', () => {
    const { container } = render(App);
    const links = Array.from(container.querySelectorAll('.nav-label')).map(el => el.textContent!.trim());
    expect(links).toEqual(['Security Dashboard', 'Security Reports']);
  });

  it('toggles the sidebar', async () => {
    const { container, getByLabelText } = render(App);
    const sidebar = container.querySelector('.sidebar')!;
    expect(sidebar.classList).not.toContain('collapsed');
    await fireEvent.click(getByLabelText('Toggle navigation'));
    expect(sidebar.classList).toContain('collapsed');
  });
});
