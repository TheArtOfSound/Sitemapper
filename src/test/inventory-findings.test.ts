import { describe, expect, it } from 'vitest';
import { inventoryFindings, type Issue } from '../../worker/render.js';

describe('report inventory evidence labels', () => {
  const cap: Issue = { severity: 'notice', code: 'INDEX_ONLY_NOT_FETCHED', message: 'Not live checked' };
  const warning: Issue = { severity: 'warning', code: 'ROBOTS_CONFLICT', message: 'Conflict' };
  it('does not treat unchecked or old inventory rows as clean', () => {
    expect(inventoryFindings({ deepChecked: false, issues: [cap] })).toBe('Not checked (cap)');
    expect(inventoryFindings({ deepChecked: false, issues: [] })).toBe('Not live-checked');
    expect(inventoryFindings({ deepChecked: false, status: 200, issues: [cap, warning] })).toBe('Not checked (cap) · Robots Conflict');
  });
  it('distinguishes a completed check from absent or bad HTTP evidence', () => {
    expect(inventoryFindings({ deepChecked: true, status: 200, issues: [] })).toBe('No findings in this check');
    expect(inventoryFindings({ deepChecked: true, issues: [] })).toBe('Check incomplete');
    expect(inventoryFindings({ deepChecked: true, status: 404, issues: [] })).toBe('HTTP status requires review');
    expect(inventoryFindings({ deepChecked: true, status: 200, issues: [warning] })).toBe('Robots Conflict');
  });
});
