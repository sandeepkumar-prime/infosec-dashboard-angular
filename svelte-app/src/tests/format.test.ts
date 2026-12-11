import { describe, expect, it } from 'vitest';
import { dueStatus, relativeTime, truncate } from '../lib/format';

// Port of shared/pipes/pipes.spec.ts (pipes became plain functions)
describe('format', () => {
  it('relativeTime formats minutes, hours and days', () => {
    // reference 2026-11-18T09:00:00Z
    expect(relativeTime('2026-11-18T09:00:00Z')).toBe('Just now');
    expect(relativeTime('2026-11-18T08:42:00Z')).toBe('18 min ago');
    expect(relativeTime('2026-11-18T03:30:00Z')).toBe('5 h ago');
    expect(relativeTime('2026-11-16T22:48:00Z')).toBe('1 d ago');
  });

  it('truncate shortens long text and keeps short text', () => {
    expect(truncate('Short text', 20)).toBe('Short text');
    expect(truncate('Remote code execution in Apache Struts', 20)).toBe('Remote code executio…');
  });

  it('dueStatus describes overdue, today and future due dates', () => {
    // today = 2026-11-18
    expect(dueStatus('2026-11-11')).toBe('Overdue by 7 days');
    expect(dueStatus('2026-11-17')).toBe('Overdue by 1 day');
    expect(dueStatus('2026-11-18')).toBe('Due today');
    expect(dueStatus('2026-11-19')).toBe('Due in 1 day');
    expect(dueStatus('2026-12-01')).toBe('Due in 13 days');
  });
});
