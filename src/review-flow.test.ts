import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { resolveReviewAction } from './review-flow.ts';

describe('resolveReviewAction', () => {
  it('opens the store when the native prompt is unavailable', async () => {
    let calls = 0;
    const action = await resolveReviewAction({
      isAvailableAsync: async () => false,
      requestReview: async () => {
        calls += 1;
        return undefined;
      },
    });
    assert.equal(action, 'store');
    assert.equal(calls, 0);
  });

  it('opens the store when iOS requestReview resolves without confirming a sheet', async () => {
    const action = await resolveReviewAction(
      {
        isAvailableAsync: async () => true,
        requestReview: async () => undefined,
      },
      'ios'
    );
    assert.equal(action, 'store');
  });

  it('opens the store when requestReview reports that no sheet appeared', async () => {
    const action = await resolveReviewAction({
      isAvailableAsync: async () => true,
      requestReview: async () => false,
    });
    assert.equal(action, 'store');
  });

  it('opens the store when requestReview throws', async () => {
    const action = await resolveReviewAction({
      isAvailableAsync: async () => true,
      requestReview: async () => {
        throw new Error('no scene');
      },
    });
    assert.equal(action, 'store');
  });

  it('keeps the native prompt when the module confirms it', async () => {
    const action = await resolveReviewAction(
      {
        isAvailableAsync: async () => true,
        requestReview: async () => true,
      },
      'ios'
    );
    assert.equal(action, 'native');
  });

  it('keeps the Android prompt when Play resolves without a boolean', async () => {
    const action = await resolveReviewAction(
      {
        isAvailableAsync: async () => true,
        requestReview: async () => undefined,
      },
      'android'
    );
    assert.equal(action, 'native');
  });

  it('opens the store when the module is missing', async () => {
    const action = await resolveReviewAction(null);
    assert.equal(action, 'store');
  });
});
