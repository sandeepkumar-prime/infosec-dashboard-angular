import { fireEvent, render } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import StatCard from '../lib/components/StatCard.svelte';

// Port of shared/components/stat-card/stat-card.component.spec.ts
describe('StatCard', () => {
  const props = { label: 'Critical Risks', value: 4, variant: 'critical' as const };

  it('renders label and value', () => {
    const { container } = render(StatCard, props);
    expect(container.querySelector('.stat-label')!.textContent).toContain('Critical Risks');
    expect(container.querySelector('.stat-value')!.textContent!.trim()).toBe('4');
    expect(container.querySelector('.stat-card')!.classList).toContain('variant-critical');
  });

  it('calls oncardclick only when clickable', async () => {
    const oncardclick = vi.fn();
    const { container, rerender } = render(StatCard, { ...props, oncardclick });
    const card = container.querySelector('.stat-card') as HTMLElement;
    await fireEvent.click(card);
    expect(oncardclick).not.toHaveBeenCalled();

    await rerender({ ...props, oncardclick, clickable: true });
    await fireEvent.click(card);
    expect(oncardclick).toHaveBeenCalledTimes(1);
  });
});
