import test from 'node:test';
import assert from 'node:assert/strict';
import { buildView, jummahTimes, lutonNow } from '../js/times.js';

const JUMMAH = ['12:30', '13:15', '13:45'];
const row = (date, day, extra = {}) => ({
  date, day, fajr: '07:30', zuhr: '13:00', asr: '14:45', magrib: '16:00', isha: '19:00', sunrise: '08:08',
  begins: { fajr: '06:27', zuhr: '12:06', asr: '14:08', magrib: '16:00', isha: '17:33' }, ...extra,
});
const data = { lastChecked: '2026-12-23T09:48:41.794Z', timings: [
  row('24-12-2026', 'Thursday'), row('25-12-2026', 'Friday'), row('31-12-2026', 'Thursday'),
] };
const at = (iso, d = data) => buildView(d, lutonNow(new Date(iso)), JUMMAH);

test('shows the next jama’ah today', () => {
  const v = at('2026-12-24T07:00:00Z');
  assert.equal(v.heading, 'Fajr jama’ah is at 07:30');
  assert.equal(v.sub, 'Today, in 30 minutes.');
  assert.deepEqual(v.board[0], { name: 'Fajr', begins: '06:27', jamah: '07:30', next: true });
});

test('moves to the next prayer at the minute the jama’ah starts', () => {
  assert.match(at('2026-12-24T07:30:00Z').heading, /^Zuhr/);
});

test('moves to tomorrow after Isha', () => {
  const v = at('2026-12-24T21:00:00Z');
  assert.equal(v.sub, 'Tomorrow, in 10 hours 30 minutes.');
  assert.equal(v.dateLine, 'Friday 25 December');
});

test('steps through all three Jummah times on a Friday', () => {
  assert.equal(at('2026-12-25T12:00:00Z').heading, 'Jummah jama’ah is at 12:30');
  assert.equal(at('2026-12-25T12:50:00Z').heading, 'Jummah jama’ah is at 13:15');
  assert.equal(at('2026-12-25T13:20:00Z').heading, 'Jummah jama’ah is at 13:45');
  assert.equal(at('2026-12-25T13:50:00Z').heading, 'Asr jama’ah is at 14:45');
});

test('uses the feed’s own Jummah times when it lists them', () => {
  const d = { timings: [row('25-12-2026', 'Friday', { zuhr: '12:15   13:00' })] };
  assert.deepEqual(jummahTimes(d, lutonNow(new Date('2026-12-24T12:00:00Z')), JUMMAH), ['12:15', '13:00']);
});

test('says so when next month is not published', () => {
  const v = at('2026-12-31T21:00:00Z');
  assert.equal(v.heading, 'January’s times are not out yet');
});

test('copes with an empty feed and with missing begins times', () => {
  assert.equal(at('2026-12-24T07:00:00Z', { timings: [] }).heading, 'Prayer times are being updated');
  const d = { timings: [row('24-12-2026', 'Thursday', { begins: undefined, sunrise: undefined })] };
  const v = at('2026-12-24T07:00:00Z', d);
  assert.equal(v.board[0].begins, '');
  assert.equal(v.sunrise, '');
});

test('uses Luton time in summer', () => {
  assert.equal(lutonNow(new Date('2026-07-01T23:30:00Z')).d, 2);
  assert.equal(lutonNow(new Date('2026-07-01T23:30:00Z')).mins, 30);
});
