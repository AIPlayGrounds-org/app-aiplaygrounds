import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  directorySearch,
  pageContext,
  subscribe,
  track,
  trackPage,
} from '../src/scripts/analytics.ts';
import { referrerOrigin } from '../src/scripts/analytics-providers.ts';

test('analytics only passes event-specific values and never buffers earlier events', () => {
  const form = {
    page: 'academy',
    form_id: 'academy',
    cta_origin: 'private@example.test',
    academy_line: 'ai-engineering',
    name: 'private',
    submissionId: 'private',
  };
  const events = [];
  track('form_start', form);
  const unsubscribe = subscribe((event) => events.push(event));
  try {
    track('generate_lead', form);
    track('form_error', { ...form, reason: 'private' });
    track('outbound_click', {
      page: 'community',
      section: 'C6',
      destination: 'https://chat.whatsapp.com/private',
    });
    track('cta_click', {
      page: 'home',
      section: 'I1',
      cta_id: 'home_community',
      destination: '/comunidad/#private',
      destination_type: 'page',
    });
    const search = directorySearch('community');
    search(true);
    search(true);
    search(false);
    search(true);
    assert.deepEqual(events, [
      {
        name: 'generate_lead',
        params: {
          page: 'academy',
          form_id: 'academy',
          cta_origin: 'direct',
          academy_line: 'ai-engineering',
        },
      },
      { name: 'search_use', params: { page: 'community' } },
      { name: 'search_use', params: { page: 'community' } },
    ]);
  } finally {
    unsubscribe();
  }
});

test('only public routes and safe detail slugs have page contexts', () => {
  const events = [];
  const unsubscribe = subscribe((event) => events.push(event));
  try {
    trackPage(pageContext('/ai-labs/fixture-slug/'));
    trackPage(pageContext('/investigacion/fixture-slug/'));
    assert.deepEqual(
      events.map(({ name }) => name),
      ['page_view', 'product_view', 'page_view', 'research_view'],
    );
    for (const path of [
      '/design-system/',
      '/inicio-atlas/',
      '/ai-labs/a%40example.com/',
      '/ai-labs/fixture/deeper',
    ])
      assert.equal(pageContext(path), undefined);
    assert.equal(
      referrerOrigin('https://source.example/private?email=a@b.test#private'),
      'https://source.example',
    );
    assert.equal(referrerOrigin('file:///private'), '');
  } finally {
    unsubscribe();
  }
});
