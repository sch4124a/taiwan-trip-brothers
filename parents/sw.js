/* 부모님 타이베이 여행 앱의 서비스 워커(12/26): 인터넷이 없을 때(비행기 모드) 이 기기에 저장해 둔 화면을 보여 줘요.
   범위는 이 파일이 있는 폴더(parents/)뿐이에요. 윗 폴더의 형제 앱은 건드리지 않아요.
   - 화면(./ 와 ./edit.html): 인터넷이 되면 늘 새로 받아서 보여 주고, 받은 것을 이 기기에 저장해요.
     4초 안에 못 받거나 서버가 고장이면 저장해 둔 화면을 보여 주고, 뒤늦게 받은 것은 다음에 쓰게 저장해요.
   - 아이콘: 저장해 둔 것을 먼저 쓰고 뒤에서 새로 받아요.
   - 글꼴(cdn.jsdelivr.net의 pretendard): 한 번 받은 조각은 저장해 두고 써요.
   - 그 밖의 것(version.json, 가족 일정과 평점, 날씨, 번역, 사진)은 손대지 않아요. 저장하지도 않아요.
   가족 열쇠는 주소의 # 뒤와 기기 저장소에만 있어서 여기까지 오지 않아요. */
'use strict';
const CN = 'pp27-v1';
const SCOPE = new URL('./', self.location.href).href;
const PAGES = { index: SCOPE, edit: SCOPE + 'edit.html' };
const ICONS = ['book-tw-32.png', 'book-tw-180.png', 'book-tw-192.png', 'book-tw-key-32.png', 'book-tw-key-180.png', 'book-tw-key-192.png'].map(function (f) { return SCOPE + 'icons/' + f; });
const FONT = 'https://cdn.jsdelivr.net/npm/pretendard@';
const WAIT = 4000;
const meta = function (k) { return SCOPE + '__off/' + k + '.json'; };
const verOf = function (t) { const m = /<meta name="tpe-ver" content="(\d{14})"/.exec(t); return m ? m[1] : ''; };
const pageKey = function (u) {
  const p = u.pathname.slice(new URL(SCOPE).pathname.length);
  return p === '' || p === 'index.html' ? 'index' : p === 'edit.html' ? 'edit' : '';
};
const wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
const getPage = function (k, url) { return fetch(url || PAGES[k], { cache: 'no-cache', credentials: 'same-origin' }); };

/* 받은 화면이 우리 앱이 맞으면(버전 표시가 있으면) 저장하고 그 버전을 돌려줘요. 아니면 ''이고 저장해 둔 것은 그대로 둬요 */
async function keep(k, res) {
  if (!res || !res.ok) return '';
  const t = await res.text(), v = verOf(t);
  if (!v) return '';
  const c = await caches.open(CN);
  await c.put(PAGES[k], new Response(t, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
  await c.put(meta(k), new Response(JSON.stringify({ v: v, at: Date.now() }), { headers: { 'Content-Type': 'application/json' } }));
  return v;
}
async function saveAll() {
  const ks = Object.keys(PAGES);
  const vs = await Promise.all(ks.map(function (k) { return getPage(k).then(function (r) { return keep(k, r); }); }));
  return vs.every(function (v) { return !!v; });
}

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    if (!(await saveAll())) throw new Error('pages not saved');
    const c = await caches.open(CN);
    await Promise.all(ICONS.map(function (u) {
      return fetch(u).then(function (r) { return r && r.ok ? c.put(u, r) : null; }).catch(function () { return null; });
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    const ks = await caches.keys();
    await Promise.all(ks.filter(function (k) { return k.indexOf('pp27-') === 0 && k !== CN; }).map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
  })());
});

const NONE = '<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>부모님 타이베이 여행</title>'
  + '<p style="font:17px/1.6 sans-serif;padding:24px">인터넷이 없고, 이 기기에 저장해 둔 화면도 아직 없어요. 인터넷이 될 때 한 번 열어 주세요.</p></html>';

async function page(e, k, url) {
  const net = getPage(k, url);
  /* 받은 화면은 (늦게 오더라도) 저장해요. 이 일은 응답을 돌려준 뒤에도 이어져야 해서 먼저 걸어 둬요 */
  e.waitUntil(net.then(function (r) { return r && r.ok ? keep(k, r.clone()) : ''; }).catch(function () { return ''; }));
  const good = net.then(function (r) { return r && r.status < 500 ? r : null; }).catch(function () { return null; });
  const first = await Promise.race([good, wait(WAIT).then(function () { return null; })]);
  if (first) return first;
  let hit = null;
  try { const c = await caches.open(CN); hit = await c.match(PAGES[k]); } catch (x) { hit = null; }
  if (hit) return hit;
  const late = await good;
  if (late) return late;
  return net.catch(function () { return new Response(NONE, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }); });
}

/* 글꼴: 저장해 둔 조각이 있으면 그것을, 없으면 받아서 저장해 두고 돌려줘요.
   저장소를 못 쓰는 등 무슨 일이 있어도 글꼴이 안 나오면 안 되니, 탈이 나면 서비스 워커가 없을 때와 똑같이 그냥 받아요 */
async function font(q, u) {
  let c = null;
  try {
    c = await caches.open(CN);
    const hit = await c.match(u.href);
    if (hit) return hit;
  } catch (x) { return fetch(q); }
  let r = null;
  try { r = await fetch(u.href, { mode: 'cors', credentials: 'omit' }); } catch (x) { return fetch(q); }
  if (r && r.ok) { try { await c.put(u.href, r.clone()); } catch (x) { } }
  return r;
}

async function icon(e, q, u) {
  let c = null, hit = null;
  try { c = await caches.open(CN); hit = await c.match(u.href); } catch (x) { return fetch(q); }
  const net = fetch(q).then(function (r) {
    if (!r || !r.ok) return r;
    return c.put(u.href, r.clone()).then(function () { return r; }, function () { return r; });
  });
  if (hit) { e.waitUntil(net.catch(function () { return null; })); return hit; }
  return net;
}

self.addEventListener('fetch', function (e) {
  const q = e.request;
  if (q.method !== 'GET') return;
  let u;
  try { u = new URL(q.url); } catch (x) { return; }
  if (u.href.indexOf(FONT) === 0) { e.respondWith(font(q, u)); return; }
  if (u.origin !== self.location.origin || u.href.indexOf(SCOPE) !== 0) return;
  const k = pageKey(u);
  /* 여기서 뜻밖의 탈이 나면 서비스 워커가 없을 때처럼 그냥 인터넷에서 받아요 */
  if (k && q.mode === 'navigate') { e.respondWith(page(e, k, u.href).catch(function () { return fetch(q); })); return; }
  if (u.href.indexOf(SCOPE + 'icons/') === 0) { e.respondWith(icon(e, q, u)); return; }
});

/* 화면에서 '다시 저장하기'를 누르면: 두 화면을 새로 받아 저장하고 됐는지 알려 줘요 */
self.addEventListener('message', function (e) {
  const d = e.data || {};
  if (d.type !== 'save') return;
  e.waitUntil((async function () {
    let ok = false;
    try { ok = await saveAll(); } catch (x) { ok = false; }
    if (e.ports && e.ports[0]) e.ports[0].postMessage({ ok: ok });
  })());
});
