import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { bracketFromBounds, isAgeBracket } from './age-bracket.ts';

describe('bracketFromBounds', () => {
  it('returns null when the store shares no bounds', () => {
    assert.equal(bracketFromBounds(null, null), null);
  });

  it('maps Play default bands onto the four California brackets', () => {
    assert.equal(bracketFromBounds(0, 12), 'under13');
    assert.equal(bracketFromBounds(13, 15), '13to15');
    assert.equal(bracketFromBounds(16, 17), '16to17');
    assert.equal(bracketFromBounds(18, null), '18plus');
  });

  it('treats a missing lower bound as under the first gate', () => {
    assert.equal(bracketFromBounds(null, 12), 'under13');
  });
});

describe('isAgeBracket', () => {
  it('accepts only the stored bracket names', () => {
    assert.equal(isAgeBracket('13to15'), true);
    assert.equal(isAgeBracket('14'), false);
    assert.equal(isAgeBracket(null), false);
  });
});
