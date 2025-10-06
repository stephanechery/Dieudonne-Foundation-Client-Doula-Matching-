import { describe, expect, it } from 'vitest';
import { rankDoulas, scoreDoula, defaultMatcherConfig } from '../lib/matcher';

describe('matcher', () => {
  const client = {
    id: 'client-1',
    zip: '46205',
    preferredLanguage: 'English',
    stage: 'prenatal' as const,
    specialties: ['Birth planning']
  };

  const doulas = [
    {
      id: 'doula-1',
      zip: '46205',
      languages: ['English'],
      specialties: ['Birth planning'],
      yearsExperience: 6,
      certifications: ['CD(DONA)'],
      maxRadiusMiles: 25,
      currentCaseload: 2,
      capacity: 5
    },
    {
      id: 'doula-2',
      zip: '46226',
      languages: ['Spanish'],
      specialties: ['Postpartum care'],
      yearsExperience: 10,
      certifications: ['CPD'],
      maxRadiusMiles: 15,
      currentCaseload: 4,
      capacity: 4
    }
  ];

  it('scores doulas with weight signals', () => {
    const score = scoreDoula(client, doulas[0], defaultMatcherConfig);
    expect(score.signals.language).toBe(1);
    expect(score.signals.distance).toBeGreaterThan(0.9);
  });

  it('ranks doulas with deterministic ordering', () => {
    const ranked = rankDoulas(client, doulas, defaultMatcherConfig);
    expect(ranked[0].doulaId).toBe('doula-1');
    expect(ranked).toHaveLength(1);
  });
});
