// AWU_WIDGET v1
// Always With You 💙 widget engine for Scriptable.
// This file lives on GitHub Pages. The loader on her iPad downloads it
// every time a widget refreshes, so editing this file updates her widgets.
//
// Widget parameters (set in Edit Widget > Parameter):
//   photo  note  weather  countdown  together  planner  song
//   voice  missme  clock  calendar  links  myspace  rates
//   Add a number to pick which one: "countdown 2" is the 2nd soonest, "photo 2" shows the 2nd photo.

let BASE = '';
let DATA = null;
let SLOT = 0; // "countdown 2" shows the 2nd soonest, for swiping through a widget stack
const VERSION = 'Sep 26 · daily weather'; // shown in the preview menu, so you can tell which copy her iPad is running

// ─────────────────────────────────────────────────────────────
//  THEME (matches the extension's blues)
// ─────────────────────────────────────────────────────────────
// Always light. Set to false to follow the iPad's dark mode again.
const LIGHT_ONLY = true;
const dyn = (light, dark, a = 1) => (LIGHT_ONLY ? new Color(light, a) : Color.dynamic(new Color(light, a), new Color(dark, a)));
let INK = dyn('#1a2d3f', '#eaf5ff');
let INK_MID = dyn('#4a6a82', '#b3cde2');
let INK_SOFT = dyn('#8aafc8', '#7f9db5');
let ACCENT = dyn('#1f7bbf', '#7ec8f7');
let PINK = dyn('#e46aa9', '#ff9fd0');
let TILE = dyn('#ffffff', '#1d3752', 0.72);
const WHITE = new Color('#ffffff');
let PILL = new Color('#1f7bbf'); // play buttons
let TODAY_DOT = new Color('#45a8e8'); // today on the calendar
let SPECIAL_DOT = dyn('#ffd6ec', '#5a2c48'); // special days on the calendar

const F = {
  r: s => Font.regularRoundedSystemFont(s),
  m: s => Font.mediumRoundedSystemFont(s),
  sb: s => Font.semiboldRoundedSystemFont(s),
  b: s => Font.boldRoundedSystemFont(s),
  h: s => Font.heavyRoundedSystemFont(s),
  script: s => new Font('SnellRoundhand-Bold', s),
  comic: s => new Font('ChalkboardSE-Bold', s), // iPad has no Comic Sans; this is the closest built-in font
  serif: s => new Font('Georgia-Italic', s),
};

// ─────────────────────────────────────────────────────────────
//  CHRISTMAS 🎄 (only on Dec 25, then everything is exactly as before)
// ─────────────────────────────────────────────────────────────
// data.json "christmas.mode": auto = on while it's Dec 25 for her or for him, on = force, off = never
let XMAS = false;
const XART = { bg: null, frame: null };
const XGREEN = new Color('#7fe0a0');
const artFam = fam => (fam === 'small' ? 'small' : fam === 'medium' ? 'medium' : 'large');

function isChristmas() {
  const c = DATA.christmas || {};
  if (c.mode === 'on') return true;
  if (c.mode !== 'auto') return false;
  const now = new Date();
  const xmas = p => p.mo === 12 && p.d === 25;
  return xmas(tzParts(now, null)) || xmas(tzParts(now, DATA.joshua.tz));
}

async function startChristmas(fam) {
  XMAS = true;
  INK = new Color('#fff4df'); // cream
  INK_MID = XGREEN;
  INK_SOFT = new Color('#fff4df', 0.72);
  ACCENT = new Color('#ff6b6b'); // red
  PINK = new Color('#ff9bb8');
  TILE = new Color('#ffffff', 0.14);
  PILL = new Color('#d92b3a');
  TODAY_DOT = new Color('#2fae66');
  SPECIAL_DOT = new Color('#ffffff', 0.22);
  const f = artFam(fam);
  try { XART.bg = await fetchCached(`${BASE}xmas/bg_${f}.jpg`, `xmas_bg_${f}.jpg`, 'image', 60 * 24 * 7); } catch (e) {}
  try { XART.frame = await fetchCached(`${BASE}xmas/frame_${f}.png`, `xmas_frame_${f}.png`, 'image', 60 * 24 * 7); } catch (e) {}
}

// Padding, nudged down on Christmas so the string of lights has room at the top
function setPad(w, t, l, b, r) {
  if (XMAS) w.setPadding(t + 9, l, Math.max(b - 4, 6), r);
  else w.setPadding(t, l, b, r);
}

function bg(w, style = 'soft') {
  if (XMAS) {
    // Blue sky with snow and a string of lights along the top
    if (XART.bg) { w.backgroundImage = XART.bg; return; }
    const x = new LinearGradient();
    x.colors = [new Color('#2e62b8'), new Color('#143478')];
    x.locations = [0, 1];
    w.backgroundGradient = x;
    return;
  }
  const sets = {
    soft: [['#f4fbff', '#0d1b2a'], ['#cfe9ff', '#15324d']],
    blush: [['#fff5fb', '#1c1526'], ['#d9ecff', '#16283d']],
    deep: [['#7ec8f7', '#1f5f94'], ['#1f7bbf', '#0b2c4a']],
  };
  const g = new LinearGradient();
  g.colors = sets[style].map(([l, d]) => dyn(l, d));
  g.locations = [0, 1];
  g.startPoint = new Point(0, 0);
  g.endPoint = new Point(1, 1);
  w.backgroundGradient = g;
}

function txt(stack, s, font, color, o = {}) {
  const t = stack.addText(String(s));
  t.font = font;
  t.textColor = color;
  if (o.lines != null) t.lineLimit = o.lines;
  if (o.scale) t.minimumScaleFactor = o.scale;
  if (o.align === 'center') t.centerAlignText();
  if (o.align === 'right') t.rightAlignText();
  if (o.shadow) {
    t.shadowColor = new Color('#000000', 0.4);
    t.shadowRadius = 3;
    t.shadowOffset = new Point(0, 1);
  }
  return t;
}

const eyebrow = (stack, s, color = ACCENT, size = 10) => txt(stack, s.toUpperCase(), F.b(size), color, { lines: 1, scale: 0.7 });

// A full-width row that puts its contents in the middle
// (Scriptable lines everything up on the left unless you do this)
function mid(parent) {
  const row = parent.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  row.addSpacer();
  const inner = row.addStack();
  inner.centerAlignContent();
  row.addSpacer();
  return inner;
}

// Same, but for a column of lines that are each centered
function midCol(parent) {
  const inner = mid(parent);
  inner.layoutVertically();
  inner.centerAlignContent();
  return inner;
}

function symbol(stack, name, size, color) {
  const sym = SFSymbol.named(name);
  if (!sym) return null;
  sym.applyFont(Font.systemFont(size));
  const im = stack.addImage(sym.image);
  im.imageSize = new Size(size, size);
  im.tintColor = color;
  return im;
}

// Each widget has its own friend; leave the name off for a random one each refresh
const STICKERS = ['pengy', 'butterfly', 'dolphin', 'heart'];

async function sticker(stack, size, pick) {
  const name = pick || STICKERS[Math.floor(Math.random() * STICKERS.length)];
  if (name === 'heart') return txt(stack, '💗', F.r(Math.round(size * 0.8)), PINK);
  try {
    const img = await fetchCached(`${BASE}stickers/${name}.png`, `sticker_${name}.png`, 'image', 60 * 24 * 30);
    const im = stack.addImage(img);
    im.imageSize = new Size(size, size);
    return im;
  } catch (e) { return null; }
}

// ─────────────────────────────────────────────────────────────
//  NETWORK + CACHE (keeps working offline with the last copy)
// ─────────────────────────────────────────────────────────────
const fm = FileManager.local();
const CACHE = fm.joinPath(fm.cacheDirectory(), 'awu');

async function fetchCached(url, name, kind, maxAgeMin, opts = {}) {
  if (!fm.fileExists(CACHE)) fm.createDirectory(CACHE, true);
  const p = fm.joinPath(CACHE, name.replace(/[^a-z0-9._-]/gi, '_'));
  const read = () => (kind === 'json' ? JSON.parse(fm.readString(p)) : fm.readImage(p));
  if (maxAgeMin > 0 && fm.fileExists(p)) {
    const age = Date.now() - fm.modificationDate(p).getTime();
    if (age < maxAgeMin * 60000) return read();
  }
  try {
    const req = new Request(url);
    req.timeoutInterval = opts.timeout || 12;
    if (opts.headers) req.headers = opts.headers;
    if (kind === 'json') {
      const j = await req.loadJSON();
      if (req.response && req.response.statusCode >= 400) throw new Error('HTTP ' + req.response.statusCode);
      fm.writeString(p, JSON.stringify(j));
      return j;
    }
    const img = await req.loadImage();
    fm.writeImage(p, img);
    return img;
  } catch (e) {
    if (fm.fileExists(p)) return read();
    throw e;
  }
}

// ─────────────────────────────────────────────────────────────
//  DATE + TIME HELPERS
// ─────────────────────────────────────────────────────────────
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const startOfDay = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const parseDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysBetween = (a, b) => Math.round((startOfDay(b) - startOfDay(a)) / 86400000);
const nextMidnight = () => { const d = startOfDay(new Date()); d.setDate(d.getDate() + 1); return d; };
const minutesFromNow = m => new Date(Date.now() + m * 60000);
const earliest = (...ds) => new Date(Math.min(...ds.map(d => d.getTime())));

function fmtDate(d, pattern) {
  const df = new DateFormatter();
  df.dateFormat = pattern;
  return df.string(d);
}

// Wall-clock parts of `date` in time zone `tz` (null = her iPad's own time)
function tzParts(date, tz) {
  if (!tz) {
    return { y: date.getFullYear(), mo: date.getMonth() + 1, d: date.getDate(), h: date.getHours(), mi: date.getMinutes(), s: date.getSeconds(), wd: date.getDay() };
  }
  try {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23', weekday: 'short' });
    const o = {};
    f.formatToParts(date).forEach(p => { o[p.type] = p.value; });
    return { y: +o.year, mo: +o.month, d: +o.day, h: (+o.hour) % 24, mi: +o.minute, s: +o.second, wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday) };
  } catch (e) {
    const u = new Date(date.getTime() + (DATA.joshua.utcOffsetFallback || -5) * 3600000);
    return { y: u.getUTCFullYear(), mo: u.getUTCMonth() + 1, d: u.getUTCDate(), h: u.getUTCHours(), mi: u.getUTCMinutes(), s: u.getUTCSeconds(), wd: u.getUTCDay() };
  }
}

// The moment it was last midnight in `tz`. A timer counting up from here
// shows the live time of day in that zone, ticking every second.
function midnightIn(tz) {
  const now = new Date();
  const p = tzParts(now, tz);
  return new Date(now.getTime() - (p.h * 3600 + p.mi * 60 + p.s) * 1000 - now.getMilliseconds());
}

function hoursAhead() {
  const now = new Date();
  const a = tzParts(now, null), b = tzParts(now, DATA.joshua.tz);
  return Math.round((Date.UTC(a.y, a.mo - 1, a.d, a.h, a.mi) - Date.UTC(b.y, b.mo - 1, b.d, b.h, b.mi)) / 3600000);
}

function liveClock(stack, tz, font, color) {
  const d = stack.addDate(midnightIn(tz));
  d.applyTimerStyle();
  d.font = font;
  d.textColor = color;
  return d;
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return Math.abs(h);
}

function duration(start, now) {
  let y = now.getFullYear() - start.getFullYear();
  let m = now.getMonth() - start.getMonth();
  let d = now.getDate() - start.getDate();
  if (d < 0) { m--; d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
  if (m < 0) { y--; m += 12; }
  const parts = [];
  if (y > 0) parts.push(`${y}yr`);
  if (m > 0) parts.push(`${m}mo`);
  parts.push(`${d}d`);
  return parts.join(' ');
}

// ─────────────────────────────────────────────────────────────
//  CONTENT
// ─────────────────────────────────────────────────────────────
const cleanNote = s => s.replace(/^💗\s*/, '').replace(/\s*💗$/, '').trim();

function noteOfDay() {
  const today = ymd(new Date());
  const sp = DATA.specialNote;
  if (sp && sp.text && sp.date === today) return { text: sp.text, special: true };
  return { text: cleanNote(DATA.loveNotes[hashStr(today) % DATA.loveNotes.length]), special: false };
}

function missMeNow() {
  const now = new Date();
  return DATA.missMe[hashStr(ymd(now) + ':' + now.getHours()) % DATA.missMe.length];
}

function milestones() {
  const today = startOfDay(new Date());
  const ty = today.getFullYear();
  return DATA.milestones
    .filter(m => m.date !== '')
    .map(m => {
      let date;
      if (m.date) date = parseDate(m.date);
      else if (m.year === 'next') date = new Date(ty + 1, m.month - 1, m.day);
      else if (typeof m.year === 'number') date = new Date(m.year, m.month - 1, m.day);
      else {
        date = new Date(ty, m.month - 1, m.day);
        if (date < today) date = new Date(ty + 1, m.month - 1, m.day);
      }
      return Object.assign({}, m, { date, days: daysBetween(today, date) });
    })
    .filter(m => !isNaN(m.date) && m.days >= 0)
    .sort((a, b) => a.days - b.days);
}

async function songOfDay() {
  const t = new Date();
  let id;
  const ov = DATA.songOverride;
  if (ov && ov.trackId && ov.date === ymd(t)) id = ov.trackId;
  else {
    // Same formula as the extension, so both show the same song each day
    const seed = t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate();
    let h = seed ^ 0xDEADBEEF;
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
    h = h ^ (h >>> 16);
    id = DATA.playlistTracks[Math.abs(h) % DATA.playlistTracks.length];
  }
  const url = `https://open.spotify.com/track/${id}`;
  // Open the track inside our playlist, so Spotify keeps playing from it after
  const pl = ((DATA.playlistUrl || '').match(/playlist\/(\w+)/) || [])[1];
  const openUrl = pl ? `${url}?context=${encodeURIComponent('spotify:playlist:' + pl)}` : url;
  let info = { title: 'Song of the Day' };
  try { info = await fetchCached(`https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`, `song_${id}.json`, 'json', 60 * 24 * 30); } catch (e) {}
  let art = null;
  if (info.thumbnail_url) {
    try { art = await fetchCached(info.thumbnail_url, `art_${id}.jpg`, 'image', 60 * 24 * 30); } catch (e) {}
  }
  return { url: openUrl, title: info.title || 'Song of the Day', art };
}

let WX_ERROR = ''; // last weather failure, shown in small print so we can tell why

// MET Norway symbol names -> the same weather codes Open-Meteo uses
function metnoCode(sym) {
  const s = sym.replace(/_(day|night|polartwilight)$/, '');
  if (s === 'clearsky') return 0;
  if (s === 'fair') return 1;
  if (s === 'partlycloudy') return 2;
  if (s === 'cloudy') return 3;
  if (s === 'fog') return 45;
  if (s.includes('thunder')) return 95;
  if (s.includes('snow')) return s.includes('showers') ? 85 : 73;
  if (s.includes('sleet')) return 67;
  if (s.includes('showers')) return 80;
  if (s.includes('heavyrain')) return 65;
  if (s.includes('lightrain')) return 61;
  if (s.includes('rain')) return 63;
  return 3;
}

// Weather is a once-a-day forecast: fetched after midnight in that city, then reused all day.
// Returns { code, max, min } for the city's current local date.
const localYmd = tz => { const p = tzParts(new Date(), tz); return `${p.y}-${pad(p.mo)}-${pad(p.d)}`; };

// Backup source (MET Norway): today's high, low and midday weather
async function metnoDay(p, key) {
  const u = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${p.lat.toFixed(3)}&lon=${p.lon.toFixed(3)}`;
  const j = await fetchCached(u, 'metno_' + key, 'json', 24 * 60, { timeout: 20, headers: { 'User-Agent': 'AlwaysWithYou/1.0 github.com/realplayer369' } });
  const today = localYmd(p.tz);
  const all = j.properties.timeseries;
  const day = all.filter(t => { const q = tzParts(new Date(t.time), p.tz); return `${q.y}-${pad(q.mo)}-${pad(q.d)}` === today; });
  const ts = day.length ? day : all.slice(0, 24);
  const temps = ts.map(t => t.data.instant.details.air_temperature);
  const noon = ts.find(t => tzParts(new Date(t.time), p.tz).h >= 12 && t.data.next_6_hours) || ts.find(t => t.data.next_6_hours) || ts[0];
  const sym = ((noon.data.next_6_hours || noon.data.next_1_hours || {}).summary || {}).symbol_code || 'cloudy';
  return { code: metnoCode(sym), max: Math.max(...temps), min: Math.min(...temps) };
}

async function weatherFor(p, name) {
  const key = `${name.replace('.json', '')}_${localYmd(p.tz)}.json`;
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`;
  try {
    const j = await fetchCached(u, key, 'json', 24 * 60, { timeout: 20 });
    return { code: j.daily.weather_code[0], max: j.daily.temperature_2m_max[0], min: j.daily.temperature_2m_min[0] };
  } catch (e) {
    try {
      return await metnoDay(p, key);
    } catch (e2) {
      WX_ERROR = `open-meteo: ${e.message || e} / met.no: ${e2.message || e2}`;
      throw e2;
    }
  }
}

function wxInfo(code, isDay) {
  const c = code;
  if (c === 0) return { sym: isDay ? 'sun.max.fill' : 'moon.stars.fill', label: 'Clear', sunny: isDay };
  if (c <= 2) return { sym: isDay ? 'cloud.sun.fill' : 'cloud.moon.fill', label: c === 1 ? 'Mostly clear' : 'Partly cloudy', sunny: isDay };
  if (c === 3) return { sym: 'cloud.fill', label: 'Cloudy' };
  if (c <= 48) return { sym: 'cloud.fog.fill', label: 'Foggy' };
  if (c <= 57) return { sym: 'cloud.drizzle.fill', label: 'Drizzle' };
  if (c <= 67) return { sym: c >= 65 ? 'cloud.heavyrain.fill' : 'cloud.rain.fill', label: 'Rain' };
  if (c <= 77) return { sym: 'cloud.snow.fill', label: 'Snow' };
  if (c <= 82) return { sym: 'cloud.rain.fill', label: 'Showers' };
  if (c <= 86) return { sym: 'cloud.snow.fill', label: 'Snow showers' };
  return { sym: 'cloud.bolt.rain.fill', label: 'Storms' };
}

// Photo filled to the widget's shape with a soft dark fade at the bottom
// focus is [x, y] from 0 to 1: which part of the photo to keep when it's cropped to the widget.
// [0.5, 0.5] is the middle, [0, 1] keeps the bottom-left corner. zoom 1.65 is 65% closer.
function composeBackground(img, family, fade = 0.6, focus = [0.5, 0.5], zoom = 1) {
  const A = { small: [1, 1], medium: [2.13, 1], large: [1, 1.05], extraLarge: [2.13, 1.05] }[family] || [1, 1];
  const H = 700, W = Math.round(H * A[0] / A[1]);
  const ctx = new DrawContext();
  ctx.size = new Size(W, H);
  ctx.opaque = true;
  ctx.respectScreenScale = false;
  const s = Math.max(W / img.size.width, H / img.size.height) * zoom;
  const dw = img.size.width * s, dh = img.size.height * s;
  ctx.drawImageInRect(img, new Rect((W - dw) * focus[0], (H - dh) * focus[1], dw, dh));
  const start = H * 0.45, steps = 40, sh = (H - start) / steps;
  for (let i = 0; i < steps; i++) {
    ctx.setFillColor(new Color('#0b1d30', fade * Math.pow(i / steps, 1.4)));
    ctx.fillRect(new Rect(0, start + sh * i, W, sh + 1));
  }
  // Christmas: candy cane frame and lights on top of the photo
  if (XMAS && XART.frame) ctx.drawImageInRect(XART.frame, new Rect(0, 0, W, H));
  return ctx.getImage();
}

// Grid of tappable tiles, columns share the width evenly
function grid(parent, items, cols, o = {}) {
  for (let i = 0; i < items.length; i += cols) {
    const row = parent.addStack();
    row.layoutHorizontally();
    row.spacing = o.gap || 8;
    for (let j = 0; j < cols; j++) {
      const it = items[i + j];
      const tile = row.addStack();
      tile.layoutHorizontally();
      tile.centerAlignContent();
      tile.setPadding(o.padV || 8, o.padH || 10, o.padV || 8, o.padH || 8);
      tile.cornerRadius = 12;
      // Emoji + name sit in the middle of the tile; wrapped names are centered line by line
      tile.addSpacer();
      if (it) {
        tile.backgroundColor = TILE;
        tile.url = it.url;
        txt(tile, it.emoji, F.r(o.emoji || 15), INK);
        tile.addSpacer(o.padH ? 4 : 6);
        txt(tile, it.label, F.sb(o.font || 12), INK, { lines: o.lines || 1, scale: o.lines > 1 ? 0.8 : 0.6, align: 'center' });
      }
      tile.addSpacer();
    }
    if (i + cols < items.length) parent.addSpacer(o.rowGap);
  }
}

// ─────────────────────────────────────────────────────────────
//  WIDGETS
// ─────────────────────────────────────────────────────────────
const W = {};

// 📸 Rotating photo of you two, just the photo (plus a Snapchat button once a username is set)
W.photo = async (w, fam) => {
  const hrs = DATA.photoRotateHours || 4, block = hrs * 3600000;
  const slot = Math.floor(Date.now() / block);
  // "photo 4" shows the 4th photo in data.json's photos list and stays put.
  // Numbers listed in photoSets (data.json) rotate through their own photos instead. Plain "photo" counts as "photo 1".
  const n = SLOT + 1;
  const set = (DATA.photoSets || {})[n] || [DATA.photos[n - 1] || DATA.photos[slot % DATA.photos.length]];
  const file = set[slot % set.length];
  const v = DATA.photoVersion || 1;
  let img = null, focus = (DATA.photoFocus || {})[file];
  // Christmas: the same photo with a Santa hat, framed so the hat stays in view
  const hat = XMAS && ((DATA.christmas || {}).focus || {})[file];
  if (hat) {
    try {
      img = await fetchCached(`${BASE}xmas/${file}?v=${v}`, `xmas_v${v}_${file}`, 'image', 60 * 24 * 7);
      focus = hat[artFam(fam)];
    } catch (e) { img = null; focus = (DATA.photoFocus || {})[file]; }
  }
  if (!img) img = await fetchCached(`${BASE}${file}?v=${v}`, `photo_v${v}_${file}`, 'image', 60 * 24 * 60);
  w.backgroundImage = composeBackground(img, fam, 0, focus, (DATA.photoZoom || {})[file]);
  w.url = BASE;
  w.refreshAfterDate = new Date((slot + 1) * block);
  // Small widgets are one big tap target, so the button only fits medium and up
  if (!DATA.snapchat || fam === 'small') return;
  w.setPadding(10, 10, 10, 10);
  w.addSpacer();
  // Small button in the bottom left corner
  const row = w.addStack();
  const pill = row.addStack();
  row.addSpacer();
  pill.centerAlignContent();
  pill.backgroundColor = new Color('#FFFC00');
  pill.cornerRadius = 9;
  pill.setPadding(3, 8, 3, 8);
  txt(pill, '👻 Snap', F.b(10), new Color('#000000'));
  pill.url = `https://www.snapchat.com/add/${encodeURIComponent(DATA.snapchat)}`;
};

// 💌 Love note of the day (or the one Joshua set for today)
W.note = async (w, fam) => {
  bg(w, 'blush');
  const small = fam === 'small', big = fam === 'large' || fam === 'extraLarge';
  const n = noteOfDay();
  const top = mid(w);
  // Dolphin on both sides; sizes kept small enough that both fit on the small widget
  const dolphin = small ? 16 : 24, gap = small ? 3 : 6;
  if (small) setPad(w, 12, 10, 12, 10);
  await sticker(top, dolphin, 'dolphin');
  top.addSpacer(gap);
  if (XMAS) {
    // MERRY CHRISTMAS (red) SOPHIE (green); two lines on the small widget so it fits
    const who = DATA.her.name.toUpperCase();
    if (small) {
      const col = top.addStack();
      col.layoutVertically();
      col.centerAlignContent();
      txt(col, 'MERRY CHRISTMAS', F.comic(11), ACCENT, { lines: 1, scale: 0.5, align: 'center' });
      txt(col, who, F.comic(12), XGREEN, { lines: 1, scale: 0.5, align: 'center' });
    } else {
      txt(top, 'MERRY CHRISTMAS', F.comic(18), ACCENT, { lines: 1, scale: 0.5 });
      top.addSpacer(5);
      txt(top, who, F.comic(18), XGREEN, { lines: 1, scale: 0.5 });
    }
  } else
  txt(top, n.special ? 'Just For Today' : 'For You Today', F.comic(small ? 12 : 18), ACCENT, { lines: 1, scale: 0.5 });
  top.addSpacer(gap);
  await sticker(top, dolphin, 'dolphin');
  w.addSpacer();
  txt(mid(w), n.text, F.serif(small ? 13 : big ? 24 : 17), INK, { scale: 0.5, lines: small ? 5 : 6, align: 'center' });
  w.addSpacer();
  txt(mid(w), 'love, Joshua 💙', F.m(small ? 10 : 11), INK_SOFT);
  w.url = BASE;
  w.refreshAfterDate = earliest(nextMidnight(), minutesFromNow(30));
};

// ☀️ Weather: Hornsby vs St. Louis, with live local times
function weatherColumn(parent, person, wx, tz) {
  const c = parent.addStack();
  c.layoutVertically();
  c.centerAlignContent();
  eyebrow(c, `${person.name} · ${person.city}`);
  c.addSpacer(4);
  if (!wx) {
    // Weather didn't load this time: keep the clock, try again soon
    txt(c, '—°', F.b(32), INK_SOFT);
    txt(c, 'weather on its way', F.m(12), INK_MID, { lines: 1, scale: 0.7 });
    if (WX_ERROR) txt(c, WX_ERROR.slice(0, 90), F.r(7), INK_SOFT, { lines: 2, align: 'center' });
    c.addSpacer(2);
    liveClock(c, tz, F.sb(11), ACCENT).centerAlignText();
    return;
  }
  // Today's forecast: the big number is the day's high
  const info = wxInfo(wx.code, true);
  const r = c.addStack();
  r.centerAlignContent();
  symbol(r, info.sym, 26, info.sunny ? new Color('#f5b83d') : new Color('#45a8e8'));
  r.addSpacer(6);
  txt(r, `${Math.round(wx.max)}°`, F.b(32), INK, { lines: 1, scale: 0.6 });
  // °F on its own line so the big number never gets cut off
  if (tz) txt(c, `${toF(wx.max)}°F`, F.m(11), INK_SOFT);
  txt(c, `${info.label} today`, F.m(12), INK_MID, { lines: 1, scale: 0.7 });
  txt(c, `H ${Math.round(wx.max)}°  L ${Math.round(wx.min)}°`, F.m(11), INK_SOFT);
  c.addSpacer(2);
  liveClock(c, tz, F.sb(11), ACCENT).centerAlignText();
}

W.weather = async (w, fam) => {
  bg(w, 'soft');
  // One slow request shouldn't blank the whole widget
  const [a, b] = await Promise.all([
    weatherFor(DATA.her, 'wx_her.json').catch(() => null),
    weatherFor(DATA.joshua, 'wx_him.json').catch(() => null),
  ]);
  if (fam === 'small') {
    weatherColumn(mid(w), DATA.her, a, null);
    w.addSpacer();
    if (b) txt(mid(w), `${DATA.joshua.name}: ${Math.round(b.max)}° · ${wxInfo(b.code, true).label}`, F.sb(10), INK_SOFT, { lines: 1, scale: 0.7 });
  } else {
    w.addSpacer();
    const row = w.addStack();
    row.centerAlignContent();
    row.addSpacer();
    weatherColumn(row, DATA.her, a, null);
    row.addSpacer();
    // Fixed width so the heart, distance and "km" all sit on the same center line
    const m = row.addStack();
    m.layoutVertically();
    m.centerAlignContent();
    m.size = new Size(56, 0);
    txt(m, '💙', F.r(18), INK, { align: 'center' });
    m.addSpacer(2);
    txt(m, DATA.distance.km, F.sb(10), INK_SOFT, { align: 'center', lines: 1, scale: 0.7 });
    txt(m, 'km', F.m(9), INK_SOFT, { align: 'center' });
    row.addSpacer();
    weatherColumn(row, DATA.joshua, b, DATA.joshua.tz);
    row.addSpacer();
    w.addSpacer();
  }
  w.url = BASE;
  // Redraw just after midnight in whichever city hits it first; retry sooner if a forecast is missing
  const hisMidnight = new Date(midnightIn(DATA.joshua.tz).getTime() + 86400000 + 120000);
  w.refreshAfterDate = a && b ? earliest(nextMidnight(), hisMidnight) : minutesFromNow(30);
};

// ⏳ Countdowns, the top one ticks live
function heroCountdown(parent, m, fam) {
  const small = fam === 'small';
  const card = parent.addStack();
  card.layoutVertically();
  card.backgroundColor = TILE;
  card.cornerRadius = 16;
  card.setPadding(10, 12, 10, 12);
  const names = midCol(card);
  txt(names, m.name, F.b(small ? 13 : 16), INK, { lines: 1, scale: 0.7 });
  txt(names, fmtDate(m.date, 'd MMMM yyyy'), F.m(small ? 9 : 11), INK_SOFT, { lines: 1 });
  card.addSpacer(6);
  if (m.days === 0) {
    txt(mid(card), 'Today! 🎉', F.h(small ? 22 : 30), PINK);
    return;
  }
  const big = F.h(small ? 26 : 40);
  const row = mid(card);
  txt(row, `${m.days - 1} ${m.days - 1 === 1 ? 'day' : 'days'}`, big, ACCENT, { lines: 1, scale: 0.6 });
  const t = mid(card).addDate(nextMidnight());
  t.applyTimerStyle();
  t.centerAlignText();
  t.font = F.b(small ? 15 : 20);
  t.textColor = INK;
  txt(mid(card), 'hrs   min   sec', F.m(9), INK_SOFT);
}

W.countdown = async (w, fam) => {
  bg(w, 'soft');
  const list = milestones();
  w.url = BASE;
  w.refreshAfterDate = earliest(nextMidnight(), minutesFromNow(60));
  if (!list.length) { txt(mid(w), 'Nothing to count down to yet 💙', F.sb(13), INK); return; }
  const n = Math.min(SLOT, list.length - 1);
  const top = mid(w);
  const fly = fam === 'small' ? 16 : 24;
  await sticker(top, fly, 'butterfly');
  top.addSpacer(6);
  eyebrow(top, 'counting down');
  top.addSpacer(6);
  await sticker(top, fly, 'butterfly');
  w.addSpacer(6);
  heroCountdown(w, list[n], fam);
  const after = list[n + 1];
  if (fam === 'medium' && after) {
    w.addSpacer();
    txt(mid(w), `then ${after.emoji} ${after.name} in ${after.days}d`, F.sb(11), INK_MID, { lines: 1, scale: 0.7 });
  }
  if (fam === 'large' || fam === 'extraLarge') {
    w.addSpacer(10);
    list.slice(n + 1, n + 6).forEach((m, i) => {
      if (i > 0) w.addSpacer();
      const r = w.addStack();
      r.centerAlignContent();
      txt(r, m.emoji, F.r(15), INK);
      r.addSpacer(8);
      txt(r, m.name, F.sb(13), INK, { lines: 1, scale: 0.7 });
      r.addSpacer();
      txt(r, m.days === 0 ? 'today!' : `${m.days}d`, F.b(13), ACCENT);
    });
  }
};

// 💙 Together since + distance
W.together = async (w, fam) => {
  bg(w, 'soft');
  const start = parseDate(DATA.togetherSince), now = new Date();
  const small = fam === 'small';
  const row = w.addStack();
  row.addSpacer();
  const left = row.addStack();
  left.layoutVertically();
  left.centerAlignContent();
  const top = left.addStack();
  top.centerAlignContent();
  if (small) {
    await sticker(top, 22, 'pengy');
    top.addSpacer(4);
  }
  eyebrow(top, 'together since');
  left.addSpacer();
  txt(left, daysBetween(start, now).toLocaleString(), F.h(40), ACCENT, { lines: 1, scale: 0.6 });
  txt(left, 'days of us', F.sb(12), INK_MID);
  left.addSpacer(4);
  txt(left, duration(start, now), F.sb(12), INK);
  txt(left, fmtDate(start, 'd MMMM yyyy'), F.m(10), INK_SOFT);
  row.addSpacer();
  if (!small) {
    const right = row.addStack();
    right.layoutVertically();
    right.centerAlignContent();
    const t2 = right.addStack();
    t2.centerAlignContent();
    await sticker(t2, 24, 'pengy');
    t2.addSpacer(4);
    eyebrow(t2, 'our distance');
    right.addSpacer();
    txt(right, DATA.distance.label, F.b(15), INK);
    txt(right, `${DATA.distance.km} km`, F.h(24), ACCENT, { lines: 1, scale: 0.6 });
    txt(right, `${DATA.distance.mi} miles`, F.sb(12), INK_MID);
    right.addSpacer(4);
    txt(right, 'and still right here', F.m(10), INK_SOFT);
    row.addSpacer();
  }
  w.url = BASE;
  w.refreshAfterDate = earliest(nextMidnight(), minutesFromNow(60));
};

// 🗒️ Notion planner shortcut
W.planner = async (w, fam) => {
  bg(w, 'deep');
  w.addSpacer();
  symbol(mid(w), 'book.closed.fill', 24, WHITE);
  w.addSpacer(6);
  txt(mid(w), 'my planner', F.script(fam === 'small' ? 26 : 32), WHITE, { lines: 1, scale: 0.6 });
  txt(mid(w), fmtDate(new Date(), 'yyyy') + ' ✦', F.sb(13), new Color('#ffffff', 0.85));
  w.addSpacer();
  w.url = DATA.notionUrl;
};

// 🎧 Song of the day
W.song = async (w, fam) => {
  const s = await songOfDay();
  w.url = s.url;
  w.refreshAfterDate = earliest(nextMidnight(), minutesFromNow(60));
  if (fam === 'small' && s.art) {
    w.backgroundImage = composeBackground(s.art, 'small', 0.75);
    w.setPadding(12, 12, 12, 12);
    w.addSpacer();
    eyebrow(mid(w), '♫ song of the day', new Color('#ffffff', 0.85), 9);
    txt(mid(w), s.title, F.b(14), WHITE, { lines: 2, scale: 0.7, shadow: true, align: 'center' });
    return;
  }
  bg(w, 'soft');
  const big = fam === 'large' || fam === 'extraLarge';
  w.addSpacer();
  const row = big ? midCol(w) : mid(w);
  const artSize = big ? 200 : 110;
  if (s.art) {
    const im = row.addImage(s.art);
    im.imageSize = new Size(artSize, artSize);
    im.cornerRadius = 14;
  } else {
    symbol(row, 'music.note', 60, new Color('#45a8e8'));
  }
  row.addSpacer(big ? 12 : 14);
  const col = row.addStack();
  col.layoutVertically();
  col.centerAlignContent();
  eyebrow(col, '♫ song of the day');
  col.addSpacer(4);
  txt(col, s.title, F.b(big ? 20 : 17), INK, { lines: 2, scale: 0.6, align: 'center' });
  txt(col, 'from our love potion 💙', F.m(11), INK_MID);
  col.addSpacer(8);
  const pill = col.addStack();
  pill.centerAlignContent();
  pill.backgroundColor = PILL;
  pill.cornerRadius = 10;
  pill.setPadding(4, 10, 4, 10);
  symbol(pill, 'play.fill', 10, WHITE);
  pill.addSpacer(4);
  txt(pill, 'tap to play', F.sb(11), WHITE);
  w.addSpacer();
};

// Numbered rows like the site's voice notes list
function noteRows(parent, notes, cols, size) {
  for (let i = 0; i < notes.length; i += cols) {
    if (i > 0) parent.addSpacer(4);
    const row = parent.addStack();
    row.spacing = 6;
    for (let j = 0; j < cols; j++) {
      const n = notes[i + j];
      const cell = row.addStack();
      cell.centerAlignContent();
      cell.setPadding(4, 8, 4, 6);
      cell.cornerRadius = 9;
      if (n) {
        cell.backgroundColor = TILE;
        txt(cell, String(i + j + 1), F.m(size - 2), INK_SOFT);
        cell.addSpacer(6);
        txt(cell, n.emoji, F.r(size), INK);
        cell.addSpacer(5);
        txt(cell, n.label, F.sb(size), INK, { lines: 1, scale: 0.6 });
      }
      cell.addSpacer();
    }
  }
}

// 🎙️ Voice notes: "listen when…" card, tap opens the full list on the site to pick one
W.voice = async (w, fam) => {
  bg(w, 'blush');
  const notes = DATA.voiceNotes;
  const small = fam === 'small', medium = fam === 'medium';
  const head = mid(w);
  if (!small) {
    await sticker(head, medium ? 24 : 30, 'heart');
    head.addSpacer(8);
  }
  const ht = head.addStack();
  ht.layoutVertically();
  ht.centerAlignContent();
  eyebrow(ht, '🎙️ voice notes');
  txt(ht, 'listen when…', F.script(small ? 22 : 26), ACCENT, { lines: 1, scale: 0.6 });
  w.addSpacer(small ? 2 : 8);
  if (small) txt(mid(w), `${notes.length} notes from me`, F.m(11), INK_MID);
  else noteRows(w, medium ? notes.slice(0, 4) : notes, 2, medium ? 11 : 12);
  w.addSpacer();
  const pill = mid(w);
  pill.backgroundColor = PILL;
  pill.cornerRadius = 10;
  pill.setPadding(4, 10, 4, 10);
  symbol(pill, 'play.fill', 10, WHITE);
  pill.addSpacer(4);
  const more = medium && notes.length > 4 ? `  ·  +${notes.length - 4} more` : '';
  txt(pill, `Listen when…${more}`, F.sb(small ? 10 : 11), WHITE, { lines: 1, scale: 0.7 });
  w.url = BASE + '#vmemoShell';
};

// 🥺 Miss me? rotates every hour, tap plays the miss-me voice note
W.missme = async (w, fam) => {
  bg(w, 'blush');
  const small = fam === 'small', medium = fam === 'medium';
  const msg = missMeNow();
  const top = mid(w);
  eyebrow(top, 'do I miss you?', PINK);
  if (!small) {
    top.addSpacer(6);
    await sticker(top, medium ? 24 : 34);
  }
  w.addSpacer();
  txt(mid(w), msg.title, F.script(small ? 22 : medium ? 28 : 40), ACCENT, { lines: 1, scale: 0.5 });
  w.addSpacer(small ? 2 : 6);
  txt(mid(w), msg.body, F.serif(small ? 11 : medium ? 14 : 20), INK, { scale: 0.5, lines: small ? 4 : 5, align: 'center' });
  w.addSpacer();
  const pill = mid(w);
  pill.backgroundColor = TILE;
  pill.cornerRadius = 10;
  pill.setPadding(4, 10, 4, 10);
  txt(pill, 'tap to hear me 💗', F.sb(small ? 10 : 12), PINK);
  w.url = BASE + DATA.missMeVoice;
  const nextHour = new Date();
  nextHour.setMinutes(60, 0, 0);
  w.refreshAfterDate = nextHour;
};

// 🕰️ Her time and his time, both ticking live
function clockRow(parent, name, tz, fam, showDay) {
  const p = tzParts(new Date(), tz);
  const r = parent.addStack();
  r.layoutVertically();
  r.centerAlignContent();
  const head = r.addStack();
  head.centerAlignContent();
  txt(head, p.h >= 6 && p.h < 18 ? '☀️' : '🌙', F.r(11), INK);
  head.addSpacer(4);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  eyebrow(head, showDay ? `${name} · ${days[p.wd]}` : name, ACCENT, 10);
  liveClock(r, tz, F.b(fam === 'small' ? 24 : 30), INK).centerAlignText();
}

W.clock = async (w, fam) => {
  bg(w, 'soft');
  const diff = hoursAhead();
  const her = tzParts(new Date(), null), him = tzParts(new Date(), DATA.joshua.tz);
  w.addSpacer();
  if (fam === 'small') {
    const col = midCol(w);
    clockRow(col, 'you', null, fam, false);
    col.addSpacer(6);
    clockRow(col, DATA.joshua.name, DATA.joshua.tz, fam, her.d !== him.d);
  } else {
    const row = w.addStack();
    row.addSpacer();
    clockRow(row, 'you', null, fam, false);
    row.addSpacer();
    clockRow(row, DATA.joshua.name, DATA.joshua.tz, fam, her.d !== him.d);
    row.addSpacer();
  }
  w.addSpacer();
  const note = diff === 0 ? 'same time zone 💙' : `you're ${Math.abs(diff)}h ${diff > 0 ? 'ahead of' : 'behind'} him`;
  txt(mid(w), note, F.m(10), INK_SOFT, { lines: 1, scale: 0.7 });
  w.url = BASE;
  w.refreshAfterDate = earliest(nextMidnight(), minutesFromNow(60));
};

// 📅 Love calendar with special days marked
W.calendar = async (w, fam) => {
  bg(w, 'soft');
  const now = new Date();
  const y = now.getFullYear(), mo = now.getMonth();
  const isSpecial = d => DATA.specialDays.some(s => s.month === mo + 1 && s.day === d);
  const row = w.addStack();
  row.layoutHorizontally();
  row.addSpacer();

  if (fam !== 'small') {
    const left = row.addStack();
    left.layoutVertically();
    left.centerAlignContent();
    eyebrow(left, fmtDate(now, 'EEEE'));
    txt(left, String(now.getDate()), F.h(46), ACCENT);
    txt(left, fmtDate(now, 'MMMM'), F.script(20), INK, { lines: 1, scale: 0.7 });
    left.addSpacer();
    const next = milestones()[0];
    if (next) txt(left, next.days === 0 ? `${next.emoji} today!` : `${next.emoji} in ${next.days}d`, F.sb(10), INK_MID, { lines: 1 });
    row.addSpacer();
  }

  const cal = row.addStack();
  cal.layoutVertically();
  cal.spacing = 1;
  const cw = fam === 'small' ? 17 : 24, ch = fam === 'small' ? 15 : 17;
  const head = cal.addStack();
  ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach(d => {
    const c = head.addStack();
    c.size = new Size(cw, ch);
    c.centerAlignContent();
    txt(c, d, F.b(9), INK_SOFT);
  });
  const first = new Date(y, mo, 1).getDay();
  const dim = new Date(y, mo + 1, 0).getDate();
  let day = 1 - first;
  while (day <= dim) {
    const wk = cal.addStack();
    for (let i = 0; i < 7; i++, day++) {
      const c = wk.addStack();
      c.size = new Size(cw, ch);
      c.centerAlignContent();
      c.cornerRadius = ch / 2;
      if (day < 1 || day > dim) continue;
      const today = day === now.getDate();
      const special = isSpecial(day);
      if (today) c.backgroundColor = TODAY_DOT;
      else if (special) c.backgroundColor = SPECIAL_DOT;
      txt(c, String(day), F[today || special ? 'b' : 'm'](fam === 'small' ? 8 : 10), today ? WHITE : special ? PINK : INK);
    }
  }
  row.addSpacer();
  w.url = BASE;
  w.refreshAfterDate = earliest(nextMidnight(), minutesFromNow(60));
};

// 📝 Her space on the site: each tile jumps to that card
W.myspace = async (w, fam) => {
  bg(w, 'soft');
  const small = fam === 'small', medium = fam === 'medium';
  const head = w.addStack();
  head.centerAlignContent();
  eyebrow(head, 'my space');
  head.addSpacer();
  if (!small) txt(head, 'tap to open ✦', F.script(16), ACCENT);
  w.addSpacer(8);
  const items = [
    { emoji: '✅', label: 'To-do list', url: BASE + '#todoList' },
    { emoji: '📝', label: 'Scratch pad', url: BASE + '#scratchPad' },
    { emoji: '📋', label: 'Quick copy', url: BASE + '#clipList' },
  ];
  if (small) grid(w, items, 1, { font: 11, emoji: 12, padV: 5, gap: 4 });
  else if (medium) grid(w, items, 3, { font: 12, emoji: 15, padV: 14, gap: 6 });
  else grid(w, items, 1, { font: 17, emoji: 22, padV: 20 });
  w.url = BASE;
};

// 💱 Quick conversions: exchange rate, temperature, distance (same three as the site)
const toF = c => Math.round(c * 9 / 5 + 32);
const toMi = km => km * 0.621371;
const num = (n, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

// Row of small "from / to" tiles
function convRow(parent, pairs) {
  const row = parent.addStack();
  row.spacing = 6;
  row.addSpacer();
  pairs.forEach(([from, to]) => {
    const c = row.addStack();
    c.layoutVertically();
    c.backgroundColor = TILE;
    c.cornerRadius = 10;
    c.setPadding(4, 8, 4, 8);
    txt(c, from, F.m(10), INK_SOFT, { lines: 1, scale: 0.7 });
    txt(c, to, F.b(12), INK, { lines: 1, scale: 0.6 });
  });
  row.addSpacer();
}

async function conversions() {
  const r = await fetchCached('https://api.frankfurter.dev/v1/latest?from=AUD&to=USD', 'rate_aud_usd.json', 'json', 180);
  let herC = null;
  try { herC = Math.round((await weatherFor(DATA.her, 'wx_her.json')).max); } catch (e) {}
  const km = Number(String(DATA.distance.km).replace(/,/g, ''));
  return { rate: r.rates.USD, updated: fmtDate(parseDate(r.date), 'd MMM'), herC, km };
}

W.rates = async (w, fam) => {
  bg(w, 'soft');
  const c = await conversions();
  const small = fam === 'small', medium = fam === 'medium';
  const rows = [
    { head: '💱 exchange rate', main: `A$1 = $${c.rate.toFixed(4)} USD`, sub: `$1 = A$${(1 / c.rate).toFixed(4)} · updated ${c.updated}`,
      tiles: [10, 20, 50, 100].map(a => [`A$${a}`, `$${(a * c.rate).toFixed(2)}`]) },
    { head: '🌡️ temperature', main: c.herC == null ? '20°C = 68°F' : `${c.herC}°C = ${toF(c.herC)}°F`, sub: c.herC == null ? '' : `today's high in ${DATA.her.city}`,
      tiles: [0, 10, 20, 30].map(t => [`${t}°C`, `${toF(t)}°F`]) },
    { head: '📏 distance', main: `${DATA.distance.km} km = ${DATA.distance.mi} mi`, sub: `${DATA.distance.label}, and still right here`,
      tiles: [1, 5, 10, 100].map(k => [`${k} km`, `${num(toMi(k), 1)} mi`]) },
  ];
  w.url = BASE + '#audUsdRate';
  w.refreshAfterDate = minutesFromNow(60);

  if (small) {
    eyebrow(mid(w), 'conversions');
    w.addSpacer();
    rows.forEach((r, i) => {
      if (i > 0) w.addSpacer(6);
      txt(mid(w), r.head.split(' ')[0] + ' ' + r.main.replace(' USD', ''), F.sb(11), INK, { lines: 1, scale: 0.6 });
    });
    w.addSpacer();
    txt(mid(w), `rate updated ${c.updated}`, F.m(9), INK_SOFT);
    return;
  }

  if (medium) {
    const cols = w.addStack();
    cols.spacing = 8;
    cols.addSpacer();
    rows.forEach(r => {
      const col = cols.addStack();
      col.layoutVertically();
      col.centerAlignContent();
      col.backgroundColor = TILE;
      col.cornerRadius = 12;
      col.setPadding(8, 8, 8, 8);
      eyebrow(col, r.head, ACCENT, 9);
      col.addSpacer();
      r.main.replace(' USD', '').split(' = ').forEach((part, i) => txt(col, i ? `= ${part}` : part, F.b(i ? 13 : 15), i ? ACCENT : INK, { lines: 1, scale: 0.5 }));
      col.addSpacer();
      txt(col, r.tiles[1][0] + ' = ' + r.tiles[1][1], F.m(9), INK_SOFT, { lines: 1, scale: 0.7 });
    });
    cols.addSpacer();
    return;
  }

  rows.forEach((r, i) => {
    if (i > 0) w.addSpacer();
    eyebrow(mid(w), r.head);
    txt(mid(w), r.main, F.b(16), INK, { lines: 1, scale: 0.6 });
    if (r.sub) txt(mid(w), r.sub, F.m(10), INK_SOFT, { lines: 1, scale: 0.7 });
    w.addSpacer(4);
    convRow(w, r.tiles);
  });
};

// 🔗 Quick links
W.links = async (w, fam) => {
  bg(w, 'soft');
  const head = w.addStack();
  head.centerAlignContent();
  eyebrow(head, 'quick links');
  head.addSpacer();
  const medium = fam === 'medium';
  txt(head, 'always & forever ✦', F.script(medium ? 13 : 16), ACCENT);
  if (medium) {
    // All links in a tight 3-column grid; long names wrap instead of shrinking
    setPad(w, 12, 14, 12, 14);
    w.addSpacer(5);
    grid(w, DATA.links, 3, { font: 10, emoji: 12, padV: 3, padH: 7, gap: 5, rowGap: 4, lines: 2 });
    w.addSpacer();
    return;
  }
  w.addSpacer(8);
  if (fam === 'small') grid(w, DATA.links, 2, { font: 13, emoji: 16, padV: 9 });
  else grid(w, DATA.links, 3, { font: 12, emoji: 16, padV: 12, padH: 8, gap: 6, lines: 2 });
};

// ─────────────────────────────────────────────────────────────
//  ENTRY POINT
// ─────────────────────────────────────────────────────────────
const ALIASES = { photos: 'photo', notes: 'note', love: 'note', countdowns: 'countdown', days: 'together', notion: 'planner', music: 'song', voices: 'voice', voicenotes: 'voice', miss: 'missme', 'miss me': 'missme', clocks: 'clock', time: 'clock', cal: 'calendar', link: 'links', quicklinks: 'links', 'quick links': 'links', space: 'myspace', 'my space': 'myspace', todo: 'myspace', rate: 'rates', money: 'rates', exchange: 'rates', conversions: 'rates', convert: 'rates' };

const PICKER = [
  ['photo', 'large', 'Photo of us'], ['note', 'medium', 'Love note'], ['weather', 'medium', 'Weather x2'],
  ['countdown', 'large', 'Countdowns'], ['together', 'small', 'Together since'], ['planner', 'small', 'Planner'],
  ['song', 'medium', 'Song of the day'], ['voice', 'large', 'Voice notes'], ['missme', 'large', 'Miss me?'],
  ['clock', 'small', 'Two clocks'], ['calendar', 'medium', 'Calendar'], ['links', 'large', 'Quick links'],
  ['myspace', 'medium', 'My space'], ['rates', 'medium', 'Conversions'],
];

function helpWidget(param) {
  const w = new ListWidget();
  bg(w, 'soft');
  txt(w, '💙 Always With You', F.b(13), INK);
  w.addSpacer(4);
  txt(w, param ? `"${param}" isn't a widget name.` : 'Pick what this widget shows:', F.m(11), INK_MID);
  txt(w, 'Long press > Edit Widget > Parameter, then type one of:', F.m(10), INK_SOFT, { lines: 3 });
  w.addSpacer(4);
  txt(w, PICKER.map(p => p[0]).join(' · '), F.sb(10), ACCENT, { lines: 4, scale: 0.7 });
  return w;
}

function errorWidget(e) {
  const w = new ListWidget();
  bg(w, 'soft');
  txt(w, '💙', F.r(22), INK);
  w.addSpacer(6);
  txt(w, 'hold on, reconnecting…', F.sb(13), INK);
  txt(w, String(e).slice(0, 140), F.r(9), INK_SOFT, { lines: 4 });
  w.refreshAfterDate = minutesFromNow(15);
  return w;
}

async function build(type, fam) {
  const w = new ListWidget();
  setPad(w, 14, 16, 14, 16);
  w.refreshAfterDate = minutesFromNow(30);
  await W[type](w, fam);
  return w;
}

async function run(opts) {
  BASE = opts.base.endsWith('/') ? opts.base : opts.base + '/';
  let type = (opts.param || '').trim().toLowerCase();
  // A trailing number picks which one, e.g. "countdown 2"
  const numbered = type.match(/^(.*?)[\s:#-]*(\d+)$/);
  SLOT = 0;
  if (numbered && numbered[1]) { type = numbered[1]; SLOT = Math.max(0, +numbered[2] - 1); }
  type = ALIASES[type] || type;
  let fam = opts.family || 'medium';

  if (!opts.inWidget) {
    const a = new Alert();
    a.title = 'Always With You 💙';
    a.message = `Preview a widget\nversion: ${VERSION}`;
    PICKER.forEach(p => a.addAction(`${p[2]}  (${p[1]})`));
    a.addCancelAction('Close');
    const i = await a.presentSheet();
    if (i < 0 || i >= PICKER.length) { Script.complete(); return; }
    type = PICKER[i][0];
    fam = PICKER[i][1];
  }

  let widget;
  try {
    DATA = await fetchCached(`${BASE}data.json?t=${Date.now()}`, 'data.json', 'json', 0);
    if (isChristmas()) await startChristmas(fam);
    widget = W[type] ? await build(type, fam) : helpWidget(type);
  } catch (e) {
    widget = errorWidget(e);
  }

  if (opts.inWidget) Script.setWidget(widget);
  else if (fam === 'small') await widget.presentSmall();
  else if (fam === 'large') await widget.presentLarge();
  else await widget.presentMedium();
  Script.complete();
}

module.exports = { run };
