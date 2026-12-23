import config from '../config.js';
import { buildView, jummahTimes, lutonNow } from './times.js';

const CACHE_KEY = 'farley-hill-times';
const $ = (id) => document.getElementById(id);

/** Make an element. Text always goes in as text, never as HTML. */
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function renderJummah(times) {
  $('jummah-times').replaceChildren(...times.map((t) => el('li', { textContent: t })));
}

function render(data) {
  const now = lutonNow();
  const view = buildView(data, now, config.jummah);

  for (const node of document.querySelectorAll('[data-text]')) {
    const text = view[node.dataset.text];
    if (node.textContent !== text) node.textContent = text;
  }
  $('sunrise').hidden = !view.sunrise;
  $('checked').hidden = !view.checked;

  $('board').replaceChildren(...view.board.map((p) => {
    const row = el('tr', { className: p.next ? 'next' : '' },
      el('th', { scope: 'row', textContent: p.name }),
      el('td', { textContent: p.begins }),
      el('td', { textContent: p.jamah }));
    if (p.next) row.setAttribute('aria-current', 'true');
    return row;
  }));

  $('month').hidden = !view.month.length;
  $('month-rows').replaceChildren(...view.month.map((d) => el('tr', { className: d.today ? 'today' : '' },
    el('th', { scope: 'row' }, d.day,
      el('span', { className: 'row-label', textContent: 'Begins' }),
      el('span', { className: 'row-label strong', textContent: 'Jama’ah' })),
    ...d.prayers.map((p) => el('td', {}, el('div', { className: 'pair' },
      el('span', { textContent: p.begins || '–' }),
      el('span', { textContent: p.jamah.join('\n') })))))));

  renderJummah(jummahTimes(data, now, config.jummah));
}

/** Contact and bank details from config.js. Blanks are highlighted or hidden, depending on showBlanks. */
function renderDetails() {
  const { showBlanks, phone, email, womensSpace, bank } = config;
  const fill = (id, value, blank, href) => {
    const row = $(id);
    row.hidden = !value && !showBlanks;
    const target = row.querySelector('[data-value]');
    target.textContent = value || blank;
    target.classList.toggle('blank', !value);
    if (value && href) target.href = href;
  };
  fill('phone', phone, 'Phone number to fill in', `tel:${phone.replace(/\s/g, '')}`);
  fill('email', email, 'Email to fill in', `mailto:${email}`);
  fill('womens-space', womensSpace, 'Yes or no, and which entrance');
  $('contact').hidden = !(showBlanks || phone || email || womensSpace);

  fill('account-name', bank.accountName, 'Account name to fill in');
  fill('sort-code', bank.sortCode, 'Sort code to fill in');
  fill('account-number', bank.accountNumber, 'Account number to fill in');
  // Never show part of a set of bank details to someone trying to donate.
  const canDonate = bank.accountName && bank.sortCode && bank.accountNumber;
  $('donate').hidden = $('donate-link').hidden = !(showBlanks || canDonate);
}

let data = { timings: [] };

async function load() {
  try {
    const res = await fetch(config.feed);
    if (!res.ok) throw new Error(`Feed answered ${res.status}`);
    const fresh = await res.json();
    if (!Array.isArray(fresh.timings) || !fresh.timings.length) throw new Error('Feed has no times');
    data = fresh;
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(fresh)); } catch { /* private browsing */ }
  } catch (error) {
    // Keep showing the last times this visitor loaded.
    console.warn('Could not refresh prayer times:', error);
  }
  render(data);
}

renderDetails();
renderJummah(config.jummah);
try {
  const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
  if (Array.isArray(cached?.timings)) { data = cached; render(data); }
} catch { /* nothing saved yet */ }
load();
setInterval(() => render(data), 15_000);
setInterval(load, 60 * 60_000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
