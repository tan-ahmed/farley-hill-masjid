// Turns the prayer times feed into what the page shows. No page code here, so it can be tested.
// Feed format: https://github.com/tan-ahmed/luton-prayer-times-data/blob/main/docs/data-contract.md

export const PRAYERS = [
  ['fajr', 'Fajr'],
  ['zuhr', 'Zuhr'],
  ['asr', 'Asr'],
  ['magrib', 'Maghrib'],
  ['isha', 'Isha'],
];

const DAY = 1440;
const pad = (n) => String(n).padStart(2, '0');
const toMins = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const dateOf = (now, add = 0) => new Date(Date.UTC(now.y, now.m - 1, now.d + add));
const keyOf = (d) => `${pad(d.getUTCDate())}-${pad(d.getUTCMonth() + 1)}-${d.getUTCFullYear()}`;
const format = (d, options) => d.toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });
const isTime = (t) => /^\d{2}:\d{2}$/.test(t || '');

/** The date and time in Luton, whatever the visitor's own clock is set to. */
export function lutonNow(date = new Date()) {
  const p = {};
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London', hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(date);
  for (const x of parts) p[x.type] = Number(x.value);
  return { y: p.year, m: p.month, d: p.day, mins: p.hour * 60 + p.minute };
}

/** Jama'ah times for one prayer. On a Friday, Zuhr is Jummah and can have several. */
export function jamahTimes(row, prayer, jummah) {
  const list = String(row?.[prayer] ?? '').match(/\d{2}:\d{2}/g) || [];
  if (prayer === 'zuhr' && row?.day === 'Friday') return list.length > 1 ? list : jummah;
  return list;
}

/** The Jummah times to show all week: this week's from the feed if it lists them, else the config's. */
export function jummahTimes(data, now, jummah) {
  const rows = new Map(data.timings.map((t) => [t.date, t]));
  for (let add = 0; add < 7; add++) {
    const row = rows.get(keyOf(dateOf(now, add)));
    if (row?.day === 'Friday') return jamahTimes(row, 'zuhr', jummah);
  }
  return jummah;
}

export function buildView(data, now, jummah) {
  const rows = new Map(data.timings.map((t) => [t.date, t]));
  const rowFor = (add) => rows.get(keyOf(dateOf(now, add)));

  let next = null;
  for (const add of [0, 1]) {
    const row = rowFor(add);
    for (const [id] of row && !next ? PRAYERS : []) {
      const time = jamahTimes(row, id, jummah).find((t) => add * DAY + toMins(t) > now.mins);
      if (time) {
        next = { id, time, add, wait: add * DAY + toMins(time) - now.mins };
        break;
      }
    }
  }

  // After the last jama'ah, the board moves on to tomorrow.
  const add = next?.add ?? 0;
  const row = rowFor(add);
  const label = (id, name) => (id === 'zuhr' && row?.day === 'Friday' ? 'Jummah' : name);
  const nextMonth = format(new Date(Date.UTC(now.y, now.m, 1)), { month: 'long' });

  let heading = 'Prayer times are being updated';
  let sub = 'Please check the board at the masjid for today.';
  if (next) {
    const hours = Math.floor(next.wait / 60);
    const mins = next.wait % 60;
    const wait = [hours && plural(hours, 'hour'), mins && plural(mins, 'minute')].filter(Boolean).join(' ');
    heading = `${label(next.id, PRAYERS.find(([id]) => id === next.id)[1])} jama’ah is at ${next.time}`;
    sub = `${add ? 'Tomorrow' : 'Today'}, in ${wait}.`;
  } else if (row) {
    heading = `${nextMonth}’s times are not out yet`;
    sub = 'Please check the board at the masjid for tomorrow’s Fajr.';
  }

  const month = [];
  for (let i = 0; i < 31; i++) {
    const date = dateOf(now, i);
    if (date.getUTCMonth() !== now.m - 1) break;
    const r = rowFor(i);
    if (!r) continue;
    month.push({
      day: format(date, { weekday: 'short', day: 'numeric' }),
      today: i === 0,
      prayers: PRAYERS.map(([id]) => ({
        begins: isTime(r.begins?.[id]) ? r.begins[id] : '',
        jamah: jamahTimes(r, id, jummah),
      })),
    });
  }

  return {
    heading,
    sub,
    dateLine: format(dateOf(now, add), { weekday: 'long', day: 'numeric', month: 'long' }),
    sunrise: isTime(row?.sunrise) ? row.sunrise : '',
    board: PRAYERS.map(([id, name]) => ({
      name: label(id, name),
      begins: isTime(row?.begins?.[id]) ? row.begins[id] : '',
      jamah: next?.id === id ? next.time : jamahTimes(row, id, jummah)[0] || '',
      next: next?.id === id,
    })),
    month,
    monthTitle: `The rest of ${format(dateOf(now), { month: 'long' })}`,
    nextMonth,
    checked: data.lastChecked
      ? new Date(data.lastChecked).toLocaleDateString('en-GB', { timeZone: 'Europe/London', day: 'numeric', month: 'long', year: 'numeric' })
      : '',
  };
}
