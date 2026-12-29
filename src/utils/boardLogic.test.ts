import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOARD_LIMITS,
  buildInstagramEmbedUrl,
  buildShareUrl,
  buildSpotifyEmbedUrl,
  buildYouTubeEmbedUrl,
  computeNextTaskOrder,
  computeSupportSummary,
  filterInstagramReels,
  filterReleasesByYear,
  filterTasks,
  groupTasksByColumn,
  isValidFirestoreId,
  moveTaskAcrossColumns,
  normalizeColumnOrder,
  parseBoardIdFromSearch,
  reorderColumns,
  validateBoardInput,
  validateEmailAlert,
  validateSupportSubmission,
  validateTaskInput,
} from './boardLogic';
import { createSparkleBurst } from './gemEffects';
import type { BoardTaskDoc } from '../types/board';

const sampleTasks: BoardTaskDoc[] = [
  {
    id: 't1',
    title: 'Master WA3RA Dolby Atmos',
    description: 'Final stereo & spatial stems check',
    status: 'todo',
    priority: 'high',
    category: 'Audio',
    assigneeName: 'Achraf',
    assigneeUid: 'u1',
    order: 1000,
    createdBy: 'u1',
  },
  {
    id: 't2',
    title: 'Color grade clip rushes',
    description: '35mm Kodak LUT pass on studio scenes',
    status: 'in_progress',
    priority: 'medium',
    category: 'Visuals',
    assigneeName: 'Salma',
    assigneeUid: 'u2',
    order: 1000,
    createdBy: 'u1',
  },
  {
    id: 't3',
    title: 'Send Hit Radio press kit',
    description: 'EPK PDF + WAV preview links',
    status: 'done',
    priority: 'low',
    category: 'Press',
    assigneeName: 'Karim',
    assigneeUid: 'u3',
    order: 1000,
    createdBy: 'u2',
  },
];

test('validateTaskInput enforces required title and max bounds', () => {
  const emptyRes = validateTaskInput({
    title: '   ',
    description: 'desc',
    status: 'todo',
    priority: 'high',
    category: 'Audio',
    assigneeName: 'Alex',
  });
  assert.equal(emptyRes.ok, false);

  const longTitle = 'A'.repeat(BOARD_LIMITS.taskTitleMax + 1);
  const longRes = validateTaskInput({
    title: longTitle,
    description: '',
    status: 'todo',
    priority: 'medium',
    category: 'General',
    assigneeName: '',
  });
  assert.equal(longRes.ok, false);

  const validRes = validateTaskInput({
    title: '  Mix Beretta  ',
    description: '  Final vocal ride  ',
    status: 'in_progress',
    priority: 'high',
    category: 'Audio',
    assigneeName: 'Achraf',
  });
  assert.equal(validRes.ok, true);
  assert.equal(validRes.value?.title, 'Mix Beretta');
  assert.equal(validRes.value?.description, 'Final vocal ride');
});

test('validateBoardInput and validateEmailAlert reject malformed inputs', () => {
  assert.equal(validateBoardInput('', 'sub').ok, false);
  assert.equal(validateBoardInput('WA3RA Drop', 'Release checklist').ok, true);

  assert.equal(validateEmailAlert('not-an-email', true).ok, false);
  assert.equal(validateEmailAlert('artist@m48.studio', false).ok, false);
  assert.equal(validateEmailAlert('artist@m48.studio', true).ok, true);
});

test('isValidFirestoreId blocks path injection and oversized IDs', () => {
  assert.equal(isValidFirestoreId('m48-release_01'), true);
  assert.equal(isValidFirestoreId('bad id with spaces'), false);
  assert.equal(isValidFirestoreId('../secret'), false);
  assert.equal(isValidFirestoreId('a'.repeat(129)), false);
});

test('filterTasks applies search, priority, category, and onlyMine filters', () => {
  const bySearch = filterTasks(sampleTasks, {
    search: 'dolby',
    priority: 'all',
    category: 'all',
    onlyMine: false,
  });
  assert.deepEqual(bySearch.map((t) => t.id), ['t1']);

  const byPriority = filterTasks(sampleTasks, {
    search: '',
    priority: 'medium',
    category: 'all',
    onlyMine: false,
  });
  assert.deepEqual(byPriority.map((t) => t.id), ['t2']);

  const byMine = filterTasks(sampleTasks, {
    search: '',
    priority: 'all',
    category: 'all',
    onlyMine: true,
    currentUid: 'u2',
    currentUserName: 'Salma',
  });
  assert.deepEqual(byMine.map((t) => t.id), ['t2', 't3']);
});

test('reorderColumns swaps column positions while preserving all three columns', () => {
  assert.deepEqual(reorderColumns(['todo', 'in_progress', 'done'], 'todo', 'done'), [
    'in_progress',
    'done',
    'todo',
  ]);
  assert.deepEqual(normalizeColumnOrder(['invalid', 'todo']), ['todo', 'in_progress', 'done']);
});

test('moveTaskAcrossColumns updates status and deterministic order', () => {
  const moved = moveTaskAcrossColumns(sampleTasks, 't1', 'in_progress', 0);
  const grouped = groupTasksByColumn(moved, ['todo', 'in_progress', 'done']);
  assert.equal(grouped.todo.length, 0);
  assert.deepEqual(
    grouped.in_progress.map((t) => t.id),
    ['t1', 't2']
  );
  assert.equal(grouped.in_progress[0].order, 1000);
  assert.equal(grouped.in_progress[1].order, 2000);
  assert.equal(computeNextTaskOrder(moved, 'in_progress'), 3000);
});

test('buildShareUrl and parseBoardIdFromSearch roundtrip safely', () => {
  const url = buildShareUrl('https://m48.example.com/', 'm48-wa3ra');
  assert.equal(url, 'https://m48.example.com/?board=m48-wa3ra#board');
  assert.equal(parseBoardIdFromSearch('?board=m48-wa3ra'), 'm48-wa3ra');
  assert.equal(parseBoardIdFromSearch('?board=bad%20id!'), null);
});

test('buildYouTubeEmbedUrl, buildSpotifyEmbedUrl, and buildInstagramEmbedUrl generate safe embed URLs', () => {
  assert.equal(
    buildYouTubeEmbedUrl('VlUcWj37578'),
    'https://www.youtube-nocookie.com/embed/VlUcWj37578?rel=0'
  );
  assert.equal(
    buildYouTubeEmbedUrl('VlUcWj37578', 'UUNLrkJhiaNR24ikmOmntxCw'),
    'https://www.youtube-nocookie.com/embed/videoseries?list=UUNLrkJhiaNR24ikmOmntxCw&rel=0'
  );
  assert.equal(
    buildSpotifyEmbedUrl('artist', '2ORmu3PJ825VSiXknGy6Ma'),
    'https://open.spotify.com/embed/artist/2ORmu3PJ825VSiXknGy6Ma?utm_source=generator&theme=0'
  );
  assert.equal(
    buildSpotifyEmbedUrl('album', '19yoWQ361CpjXcqwJCdFC8'),
    'https://open.spotify.com/embed/album/19yoWQ361CpjXcqwJCdFC8?utm_source=generator&theme=0'
  );
  assert.equal(
    buildSpotifyEmbedUrl('track', '7jPvJRZ8KRmxKwNaZ3WGRn'),
    'https://open.spotify.com/embed/track/7jPvJRZ8KRmxKwNaZ3WGRn?utm_source=generator&theme=0'
  );
  assert.equal(
    buildInstagramEmbedUrl('DclUwx6M5Ec'),
    'https://www.instagram.com/reel/DclUwx6M5Ec/embed/'
  );
  assert.equal(
    buildInstagramEmbedUrl('../bad id'),
    'https://www.instagram.com/reel/DclUwx6M5Ec/embed/'
  );
});

test('filterInstagramReels filters artist and collaborator reels accurately', () => {
  const sampleReels = [
    { id: 'DclUwx6M5Ec', category: 'artist' as const },
    { id: 'DezQXngs9Ti', category: 'artist' as const },
    { id: 'DgNp3m6oxp-', category: 'collab' as const },
  ];
  assert.equal(filterInstagramReels(sampleReels, 'all').length, 3);
  assert.deepEqual(
    filterInstagramReels(sampleReels, 'artist').map((r) => r.id),
    ['DclUwx6M5Ec', 'DezQXngs9Ti']
  );
  assert.deepEqual(
    filterInstagramReels(sampleReels, 'collab').map((r) => r.id),
    ['DgNp3m6oxp-']
  );
});

test('filterReleasesByYear filters official releases by era accurately', () => {
  const sampleReleases = [
    { id: 'wa3ra', year: '2026' },
    { id: 'lole-lole-v2', year: '2025' },
    { id: '4life', year: '2024' },
    { id: 'freezn', year: '2020' },
  ];
  assert.equal(filterReleasesByYear(sampleReleases, 'all').length, 4);
  assert.deepEqual(
    filterReleasesByYear(sampleReleases, '2026').map((r) => r.id),
    ['wa3ra']
  );
  assert.deepEqual(
    filterReleasesByYear(sampleReleases, '2024').map((r) => r.id),
    ['4life']
  );
  assert.deepEqual(
    filterReleasesByYear(sampleReleases, 'earlier').map((r) => r.id),
    ['freezn']
  );
});

test('validateSupportSubmission enforces 1..100 integer USD bounds and defaults empty alias', () => {
  assert.equal(
    validateSupportSubmission({ amountUsd: 0, supporterName: 'Fan', message: '' }).ok,
    false
  );
  assert.equal(
    validateSupportSubmission({ amountUsd: 101, supporterName: 'Fan', message: '' }).ok,
    false
  );
  assert.equal(
    validateSupportSubmission({ amountUsd: 10.5, supporterName: 'Fan', message: '' }).ok,
    false
  );

  const okRes = validateSupportSubmission({
    amountUsd: 100,
    supporterName: '   ',
    message: '  Big drop!  ',
  });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.value?.amountUsd, 100);
  assert.equal(okRes.value?.supporterName, 'Visiteur M48');
  assert.equal(okRes.value?.message, 'Big drop!');
});

test('computeSupportSummary aggregates gems, USD, and supporter counts accurately', () => {
  const summary = computeSupportSummary({
    'section-clips': {
      targetId: 'section-clips',
      targetType: 'section',
      title: 'Clips',
      gemsCount: 105,
      usdTotal: 100,
      supportersCount: 6,
    },
    'clip-wa3ra': {
      targetId: 'clip-wa3ra',
      targetType: 'clip',
      title: 'WA3RA',
      gemsCount: 12,
      usdTotal: 10,
      supportersCount: 3,
    },
  });
  assert.deepEqual(summary, {
    totalGems: 117,
    totalUsd: 110,
    totalSupporters: 9,
  });
});

test('createSparkleBurst builds upward floating particles for gem and tip intensities', () => {
  const gemBurst = createSparkleBurst({ x: 320, y: 480 }, 'gem', 42);
  assert.equal(gemBurst.x, 320);
  assert.equal(gemBurst.y, 480);
  assert.equal(gemBurst.particles.length, 10);
  assert.ok(gemBurst.particles.every((p) => p.dy < 0 && p.durationMs >= 600));

  const tipBurst = createSparkleBurst({ x: 640, y: 500 }, 'tip', 42);
  assert.equal(tipBurst.particles.length, 16);
  assert.ok(tipBurst.particles.some((p) => p.shape === 'diamond'));
  assert.ok(tipBurst.particles.some((p) => p.shape === 'spark'));
});
