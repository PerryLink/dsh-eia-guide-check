import { describe, it, expect } from 'vitest';
import { runEiaGuideCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-eia-guide-check v2 compliance', () => {
  it('blocks project overlapping ecological redline', () => {
    const res = runEiaGuideCheckV2(
      { docId: 'EIA-1', text: 'Site survey', fields: { overlapsEcologicalRedline: true } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.passedDeterministicGate).toBe(false);
    expect(res.deterministicFindings[0]?.ruleId).toBe('EIA-REDLINE-01');
  });
});
