import { fireEvent, render, screen, within } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import App from '../App.svelte';

/**
 * End-to-end-style checks of the critical scenarios in docs/MIGRATION_VALIDATION.md,
 * rendered through the full App shell and router in jsdom. Module state (findings,
 * alerts) is shared across tests in this file, so mutating scenarios run last.
 */

/** Lets lazily imported route pages resolve and render. */
async function settle() {
  await tick();
  await vi.dynamicImportSettled();
  await tick();
}

async function open(url: string) {
  history.replaceState(null, '', url);
  const result = render(App);
  await settle();
  return result;
}

const statValue = (container: HTMLElement, label: string) => {
  const card = Array.from(container.querySelectorAll('.stat-card')).find(c =>
    c.querySelector('.stat-label')!.textContent!.includes(label)
  ) as HTMLElement;
  return { card, value: card.querySelector('.stat-value')!.textContent!.trim() };
};

const showing = () => screen.getByText(/Showing/).textContent!;

const rowIds = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('tbody tr')).map(r => r.querySelector('td')!.textContent!.trim());

describe('A. Shell & routing', () => {
  it('A2/A3: redirects "/" and unknown paths to /dashboard', async () => {
    await open('/');
    expect(location.pathname).toBe('/dashboard');
    await open('/does-not-exist');
    expect(location.pathname).toBe('/dashboard');
  });

  it('A7: sets the tab title per page', async () => {
    await open('/reports');
    expect(document.title).toBe('Security Reports | SecureScope 360');
    await open('/dashboard');
    expect(document.title).toBe('Security Dashboard | SecureScope 360');
  });

  it('A8: sidebar links navigate client-side', async () => {
    const { container } = await open('/dashboard');
    const reportsLink = screen.getByText('Security Reports', { selector: '.nav-label' }).closest('a')!;
    const notPrevented = await fireEvent.click(reportsLink);
    expect(notPrevented).toBe(false);
    await settle();
    expect(location.pathname).toBe('/reports');
    expect(container.querySelector('table')).not.toBeNull();
  });
});

describe('B/C. Dashboard KPIs and drill-downs', () => {
  it('B2-B5: shows KPI values', async () => {
    const { container } = await open('/dashboard');
    expect(statValue(container, 'Total Assets Monitored').value).toBe('3,309');
    expect(statValue(container, 'Critical Risks').value).toBe('4');
    expect(statValue(container, 'High Risks').value).toBe('6');
    expect(statValue(container, 'Medium Risks').value).toBe('7');
    expect(statValue(container, 'Low Risks').value).toBe('4');
    expect(statValue(container, 'Open Incidents').value).toBe('5');
    expect(statValue(container, 'Resolved Issues').value).toBe('6');
  });

  it('C1: Critical Risks card drills down to /reports?severity=Critical', async () => {
    const { container } = await open('/dashboard');
    await fireEvent.click(statValue(container, 'Critical Risks').card);
    await settle();
    expect(location.pathname + location.search).toBe('/reports?severity=Critical');
    expect((container.querySelector('#severity') as HTMLSelectElement).value).toBe('Critical');
    expect(showing()).toMatch(/Showing\s*5\s*of 30 findings/);
  });

  it('C2: Resolved Issues card drills down to /reports?status=Resolved', async () => {
    const { container } = await open('/dashboard');
    await fireEvent.click(statValue(container, 'Resolved Issues').card);
    await settle();
    expect(location.pathname + location.search).toBe('/reports?status=Resolved');
    expect(showing()).toMatch(/Showing\s*6\s*of 30 findings/);
  });

  it('C3: overdue banner drills down to /reports?overdue=true', async () => {
    const { container } = await open('/dashboard');
    await fireEvent.click(screen.getByText('Review overdue findings →'));
    await settle();
    expect(location.pathname + location.search).toBe('/reports?overdue=true');
    expect(screen.getByLabelText(/Overdue only/)).toBeChecked();
    expect(rowIds(container)).toEqual(['F-1001', 'F-1006', 'F-1013', 'F-1020']);
  });
});

describe('D. Reports table', () => {
  it('D1: default listing and sort', async () => {
    const { container } = await open('/reports');
    expect(showing()).toMatch(/Showing\s*30\s*of 30 findings/);
    const ids = rowIds(container);
    expect(ids[0]).toBe('F-1001');
    expect(ids[ids.length - 1]).toBe('F-1030');
  });

  it('D4/D10/D16: search, severity filter and reset', async () => {
    const { container } = await open('/reports?severity=Critical');
    expect(rowIds(container).length).toBe(5);
    await fireEvent.click(screen.getByText('Reset filters'));
    await settle();
    expect(location.search).toBe('');
    expect(rowIds(container).length).toBe(30);

    await fireEvent.input(container.querySelector('#search')!, { target: { value: 'sql' } });
    await settle();
    expect(rowIds(container)).toEqual(['F-1005']);
  });

  it('D17/D18: CVSS header toggles ascending then descending', async () => {
    const { container } = await open('/reports');
    const cvss = screen.getByText(/^CVSS/).closest('th')!;
    await fireEvent.click(cvss.querySelector('button') ?? cvss);
    await settle();
    expect(rowIds(container).slice(0, 2)).toEqual(['F-1028', 'F-1030']);
    await fireEvent.click(cvss.querySelector('button') ?? cvss);
    await settle();
    expect(rowIds(container).slice(0, 3)).toEqual(['F-1001', 'F-1005', 'F-1002']);
  });

  it('F5: exporting an empty result shows an error toast', async () => {
    const { container } = await open('/reports');
    await fireEvent.input(container.querySelector('#search')!, { target: { value: 'zzz' } });
    await settle();
    await fireEvent.click(screen.getByText(/Export CSV/));
    await settle();
    expect(screen.getByText('No findings to export')).toBeInTheDocument();
  });
});

describe('E. Finding detail', () => {
  it('E1/E6: opening a row keeps query params; Esc closes and keeps them', async () => {
    const { container } = await open('/reports?severity=Critical');
    await fireEvent.click(container.querySelector('tbody tr')!);
    await settle();
    expect(location.pathname + location.search).toBe('/reports/F-1001?severity=Critical');
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await fireEvent.keyDown(document, { key: 'Escape' });
    await settle();
    expect(location.pathname + location.search).toBe('/reports?severity=Critical');
    expect(rowIds(container).length).toBe(5);
  });

  it('E5: unknown finding shows "Finding not found"', async () => {
    await open('/reports/F-9999');
    expect(screen.getByText('Finding not found')).toBeInTheDocument();
    expect(screen.getByRole('dialog').querySelector('.drawer-body')).toHaveTextContent(
      'No finding exists with ID F-9999.'
    );
  });

  it('E11/E12: updating status refreshes the drawer, table and dashboard', async () => {
    const { container } = await open('/reports/F-1001');
    const dialog = within(screen.getByRole('dialog'));
    const submit = dialog.getByText('Update status') as HTMLButtonElement;
    expect(submit).toBeDisabled();

    await fireEvent.change(dialog.getByLabelText('New status'), { target: { value: 'Resolved' } });
    await fireEvent.input(dialog.getByLabelText('Comment'), { target: { value: 'Patched Struts to 2.5.33' } });
    await settle();
    expect(submit).toBeEnabled();
    await fireEvent.click(submit);
    await settle();

    expect(screen.getByText('Finding F-1001 updated to "Resolved"')).toBeInTheDocument();
    expect(dialog.getByText('Patched Struts to 2.5.33')).toBeInTheDocument();
    expect(submit).toBeDisabled();
    const row = container.querySelector('tbody tr')!;
    expect(within(row as HTMLElement).getByText('Resolved')).toBeInTheDocument();

    await fireEvent.click(screen.getByText('Security Dashboard', { selector: '.nav-label' }));
    await settle();
    expect(statValue(container, 'Critical Risks').value).toBe('3');
    expect(statValue(container, 'Resolved Issues').value).toBe('7');
  });
});

describe('C5. Alert acknowledgement', () => {
  it('acknowledges an alert and shows an info toast', async () => {
    vi.useFakeTimers();
    try {
      await open('/dashboard');
      expect(screen.getByText('5 awaiting acknowledgement')).toBeInTheDocument();
      await fireEvent.click(screen.getAllByText('Acknowledge')[0]);
      await settle();
      expect(screen.getByText('4 awaiting acknowledgement')).toBeInTheDocument();
      expect(screen.getByText('Alert ALT-9921 acknowledged')).toBeInTheDocument();
      vi.advanceTimersByTime(4000);
      await settle();
      expect(screen.queryByText('Alert ALT-9921 acknowledged')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
