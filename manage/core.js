/* Lyzior, Manage: the GitHub key (encrypted on the phone), GitHub itself, and the pictures.
   One action = one commit, on gh-pages (the site), then main follows. */
(function () {
  'use strict';
  var REPO = 'Lyzior/lyzior.github.io', API = 'https://api.github.com/repos/' + REPO, BRANCH = 'gh-pages', COPY = 'main';
  var STORE = 'lz-key', WHO = { name: 'Lyzior', email: 'lyzior@users.noreply.github.com' };
  var token = null, busy = false, wake = null, enc = new TextEncoder(), dec = new TextDecoder();

  // ---------- key ----------
  function b64(buf) { var s = '', b = new Uint8Array(buf); for (var i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); }
  function unb64(s) { var bin = atob(String(s).replace(/\s/g, '')), b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; }
  async function derive(pass, salt) {
    var k = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 600000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function keep(pass) {
    var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    var ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, await derive(pass, salt), enc.encode(token));
    localStorage.setItem(STORE, JSON.stringify({ salt: b64(salt), iv: b64(iv), ct: b64(ct) }));
    try { navigator.storage.persist().catch(function () {}); } catch (e) {}
  }
  async function open(pass) {
    var v = JSON.parse(localStorage.getItem(STORE));
    token = dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(v.iv) }, await derive(pass, unb64(v.salt)), unb64(v.ct)));
  }
  // a key is good when it can really write: a tiny file is sent, attached to nothing
  async function first(tok, pass) {
    token = tok;
    try { await gh('/git/blobs', { method: 'POST', body: { content: 'ok', encoding: 'utf-8' } }); } catch (e) { token = null; throw e; }
    await keep(pass);
  }

  // ---------- GitHub: weak networks drop requests, so each call is tried a few times ----------
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function gh(path, o, tries) {
    o = o || {}; tries = tries || 4;
    for (var n = 1; ; n++) {
      var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, o.body && o.body.encoding === 'base64' ? 120000 : 45000), err;
      try {
        var r = await fetch(API + path, { method: o.method || 'GET', cache: 'no-store', signal: ctl.signal, body: o.body ? JSON.stringify(o.body) : undefined,
          headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
        if (r.ok) return r.status === 204 ? null : await r.json();
        err = new Error('GitHub ' + r.status + ' ' + (await r.text()).slice(0, 160)); err.status = r.status;
      } catch (e) { err = new Error('connexion'); err.net = true; } finally { clearTimeout(t); }
      if (n >= tries || !(err.net || err.status >= 500 || err.status === 429 || (err.status === 403 && /rate limit/i.test(err.message)))) throw err;
      await sleep(n * 2500);
    }
  }
  function fail(e) {
    if (e.say) return e.message;
    if (e.status === 401) return 'La clé GitHub n’est plus valide (expirée ?). Va dans Plus › Réglages pour en mettre une nouvelle.';
    if (e.status === 403 || e.status === 404) return 'Cette clé n’a pas le droit d’écrire sur Lyzior. Il faut : propriétaire Lyzior, dépôt lyzior.github.io, Contents en « Read and write ».';
    if (e.net) return 'La connexion avec GitHub a coupé. Rien n’a été modifié. Vérifie ton réseau et réessaie.';
    return 'Ça n’a pas marché, rien n’a été modifié. Réessaie. (' + e.message + ')';
  }
  function say(m) { var e = new Error(m); e.say = true; return e; }

  // ---------- reading ----------
  async function tree(commit) {
    var c = await gh('/git/commits/' + commit), t = await gh('/git/trees/' + c.tree.sha + '?recursive=1'), files = {};
    t.tree.forEach(function (x) { if (x.type === 'blob') files[x.path] = { sha: x.sha, size: x.size }; });
    return { commit: commit, tree: c.tree.sha, files: files };
  }
  async function head() { return tree((await gh('/git/ref/heads/' + BRANCH)).object.sha); }
  async function bytes(sha) { return unb64((await gh('/git/blobs/' + sha)).content); }
  async function text(T, path) { if (!T.files[path]) throw say('« ' + path + ' » n’existe plus. Recharge.'); return dec.decode(await bytes(T.files[path].sha)); }
  async function load() { var T = await head(); return { T: T, d: JSON.parse(await text(T, 'data/site.json')) }; }
  async function sha(u8) {
    var h = enc.encode('blob ' + u8.length + '\0'), a = new Uint8Array(h.length + u8.length); a.set(h); a.set(u8, h.length);
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1', a))).map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
  }

  // ---------- writing ----------
  /* job: { message, blobs: [{path, b64}], edit(d, T) -> nothing or { path: text | {sha} | null } }
     edit changes the data; every page is then made again and only what differs is sent. */
  async function commit(job, status) {
    hold(true);
    try {
      var up = job.blobs || [];
      for (var i = 0; i < up.length; i++) {
        if (up[i].sha) continue;
        status('Envoi ' + (i + 1) + ' / ' + up.length + '…');
        up[i].sha = (await gh('/git/blobs', { method: 'POST', body: { content: up[i].b64, encoding: 'base64' } })).sha;
      }
      for (var n = 1; ; n++) {
        status('Mise à jour du site…');
        var T = await head(), d = JSON.parse(await text(T, 'data/site.json')), put = {}, now = {};
        Object.keys(T.files).forEach(function (p) { now[p] = T.files[p].sha; });
        up.forEach(function (f) { put[f.path] = { sha: f.sha }; });
        var more = (job.edit && await job.edit(d, T)) || {};
        Object.keys(more).forEach(function (p) { put[p] = more[p]; });
        if (typeof put['data/site.json'] === 'string') d = JSON.parse(put['data/site.json']);
        for (var p in put) { if (put[p] === null) delete now[p]; else now[p] = put[p].sha || await sha(enc.encode(put[p])); }
        var made = LZ.build(d, function (p) { return (now[p] || '0').slice(0, 7); });
        (d.built || []).forEach(function (p) { if (!made[p] && T.files[p]) put[p] = null; });
        d.built = Object.keys(made).sort();
        made['data/site.json'] = JSON.stringify(d, null, 1) + '\n';
        for (p in made) put[p] = made[p];
        var list = [];
        for (p in put) {
          if (put[p] === null) { if (T.files[p]) list.push({ path: p, mode: '100644', type: 'blob', sha: null }); continue; }
          var s = put[p].sha || await sha(enc.encode(put[p]));
          if (T.files[p] && T.files[p].sha === s) continue;
          list.push(put[p].sha ? { path: p, mode: '100644', type: 'blob', sha: s } : { path: p, mode: '100644', type: 'blob', content: put[p] });
        }
        if (!list.length) return { d: d, T: T, same: true };
        var nt = await gh('/git/trees', { method: 'POST', body: { base_tree: T.tree, tree: list } });
        try { var id = await push(nt.sha, T.commit, job.message); return { d: d, T: await tree(id), sha: id }; }
        catch (e) { if (e.status !== 422 || n > 2) throw e; }   // changed from elsewhere at the same moment: again, from the new version
      }
    } finally { hold(false); }
  }
  async function push(treeSha, parent, message) {
    var c = await gh('/git/commits', { method: 'POST', body: { message: message, tree: treeSha, parents: [parent], author: WHO, committer: WHO } });
    try { await gh('/git/refs/heads/' + BRANCH, { method: 'PATCH', body: { sha: c.sha, force: false } }); }
    catch (e) {   // the answer may be lost on the way: was it done?
      var r = await gh('/git/ref/heads/' + BRANCH); if (r.object.sha !== c.sha) throw e;
    }
    await gh('/git/refs/heads/' + COPY, { method: 'PATCH', body: { sha: c.sha, force: false } }, 2).catch(function () {});
    return c.sha;
  }

  // ---------- history ----------
  function log() { return gh('/commits?sha=' + BRANCH + '&per_page=40'); }
  function one(sha) { return gh('/commits/' + sha); }
  async function back(to, message, only) {   // the site as it was at `to`; only: these files and no others
    hold(true);
    try {
      var T = await head(), O = await tree(to), list = [], all = {};
      if (!O.files['data/site.json']) throw say('C’était avant la création de Manage : on ne peut pas revenir aussi loin d’ici.');
      (only || Object.keys(T.files).concat(Object.keys(O.files))).forEach(function (p) { if (!/^manage\//.test(p)) all[p] = 1; });   // never the app itself
      Object.keys(all).forEach(function (p) {
        var a = T.files[p], b = O.files[p];
        if (a && b && a.sha === b.sha) return;
        if (a || b) list.push({ path: p, mode: '100644', type: 'blob', sha: b ? b.sha : null });
      });
      if (!list.length) return null;
      var nt = await gh('/git/trees', { method: 'POST', body: { base_tree: T.tree, tree: list } });
      return await push(nt.sha, T.commit, message);
    } finally { hold(false); }
  }

  function hold(v) {   // a sleeping phone cuts the connection
    busy = v; document.body.classList.toggle('busy', v);
    if (v) { try { navigator.wakeLock.request('screen').then(function (w) { if (busy) wake = w; else w.release(); }).catch(function () {}); } catch (e) {} }
    else if (wake) { try { wake.release(); } catch (e) {} wake = null; }
  }
  addEventListener('beforeunload', function (e) { if (busy) { e.preventDefault(); e.returnValue = ''; } });

  // ---------- pictures: made lighter on the phone, without the place and date a photo carries ----------
  async function bitmap(file) {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) {}
    return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { no(say('Cette image n’a pas pu être lue.')); }; i.src = URL.createObjectURL(file); });
  }
  var square = null;
  function redSquare() { return square || (square = new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { square = null; no(say('Le carré rouge n’a pas pu être chargé. Réessaie.')); }; i.src = '/manage/icons/square.png?v=2'; })); }
  // o: { bw, sq, x, y } (x, y: middle of the red square, 0 to 1)
  async function picture(file, o) {
    o = o || {};
    var b = await bitmap(file), s = Math.min(1, 1400 / Math.max(b.width, b.height)), w = Math.round(b.width * s), h = Math.round(b.height * s);
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, w, h);
    if (o.bw) {
      var p = g.getImageData(0, 0, w, h), a = p.data;
      for (var i = 0; i < a.length; i += 4) a[i] = a[i + 1] = a[i + 2] = a[i] * .2126 + a[i + 1] * .7152 + a[i + 2] * .0722;
      g.putImageData(p, 0, 0);
    }
    if (o.sq) { var k = Math.round(Math.min(w, h) * .213); g.drawImage(await redSquare(), Math.round(o.x * w - k / 2), Math.round(o.y * h - k / 2), k, k); }
    var out = await new Promise(function (ok) { c.toBlob(ok, 'image/webp', .84); }), ext = 'webp';
    if (!out || out.type !== 'image/webp') { out = await new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', .86); }); ext = 'jpg'; }
    return { b64: b64(await out.arrayBuffer()), ext: ext, w: w, h: h };
  }

  window.LZC = { REPO: REPO, gh: gh, load: load, head: head, text: text, bytes: bytes, commit: commit, log: log, one: one, back: back, picture: picture,
    fail: fail, say: say, b64: b64, sleep: sleep, first: first, open: open, rekey: keep,
    has: function () { return !!localStorage.getItem(STORE); }, forget: function () { localStorage.removeItem(STORE); token = null; }, close: function () { token = null; }, busy: function () { return busy; } };
})();
