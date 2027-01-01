/* Lyzior, Manage: the screens. Each screen is a function in VIEW that returns its HTML;
   a route { v: screen, … } is kept in the browser's history, so Android's back button just works.
   Fields with data-f are kept in F (the draft of the screen); data-a are the actions, in ACT. */
(function () {
  'use strict';
  var C = window.LZC, H = window.LZH, h = LZ.esc, D = null, T = null, R = { v: 'home' }, F = {}, sure = null, sheet = null, on = false, q = '', dead = false;
  function $(i) { return document.getElementById(i); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) { return ''; } }
  function pl(n, w) { return n.toLocaleString('fr-FR') + ' ' + w.split(' ').map(function (x) { return x + (n > 1 ? 's' : ''); }).join(' '); }
  function slug(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-$/, ''); }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function now() { var d = new Date(); return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + 'T' + two(d.getHours()) + ':' + two(d.getMinutes()); }
  function stamp() { return now().replace(/\D/g, '') + two(new Date().getSeconds()); }
  function fdate(s) { var d = new Date(s); return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }
  function ago(s) { var t = (Date.now() - new Date(s)) / 1000; if (t < 90) return 'à l’instant'; if (t < 3600) return 'il y a ' + Math.round(t / 60) + ' min'; if (t < 86400) return 'il y a ' + Math.round(t / 3600) + ' h'; t = Math.round(t / 86400); return t === 1 ? 'hier' : 'il y a ' + t + ' jours'; }
  function size(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' Mo' : n > 1024 ? Math.round(n / 1024) + ' Ko' : n + ' o'; }
  function svg(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
  var I = {
    images: svg('<path d="M3.5 4.500h17v15h-17z"/><circle cx="9" cy="10" r="1.7"/><path d="m20.500 15.5-4.500-4.5-8.5 8.500"/>'),
    articles: svg('<path d="M6 3.5h8.5l4 4v13H6z"/><path d="M14 3.500V8h4.500M9 12.5h6.500M9 16h6.5"/>'),
    videos: svg('<path d="M3 5.500h18v13H3z"/><path d="m10.500 9.500 4.500 2.500-4.500 2.500z"/>'),
    links: svg('<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>'),
    page: svg('<path d="M4 18 8.500 6 13 18M5.500 14h6M15 18l2.750-7.500L20.500 18M16 15.500h3.500"/>'),
    hub: svg('<path d="M3.500 18.500v-12h6l2 2.500h9v9.500z"/>'), add: svg('<path d="M3.500 18.500v-12h6l2 2.500h9v9.500z"/><path d="M12 11.500v4.500M9.750 13.750h4.500"/>'),
    design: svg('<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17M12 7.500h5.500M12 12h8.500M12 16.500h5.500"/>'),
    hist: svg('<path d="M4.500 12a7.500 7.500 0 1 0 2.500-5.600L4.500 8.500"/><path d="M4.500 4.500v4h4M12 8v4.500l3 1.500"/>'),
    set: svg('<path d="M4 7.500h9M17.500 7.500H20M4 16.500h2.500M11 16.500h9"/><circle cx="15.250" cy="7.500" r="2.250"/><circle cx="8.750" cy="16.500" r="2.250"/>'),
    down: svg('<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 19.500h14"/>'), out: svg('<path d="M10 4.500H5.500v15H10M14 8l4 4-4 4M18 12H9.500"/>'), find: svg('<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>')
  };
  var KIND = { images: 'Images', articles: 'Articles', videos: 'Vidéos', links: 'Liens' }, LN = { en: 'English', fr: 'Français', es: 'Español', ar: 'العربية', ru: 'Русский', zh: '中文' };
  var KW = { images: 'image', articles: 'article', videos: 'vidéo', links: 'lien' };

  // ---------- data ----------
  function N(s) { return LZ.node(D, s); }
  function nm(n) { return n.names.fr || LZ.name(n); }
  function of(kind) { return D.nodes.filter(function (n) { return n.kind === kind; }); }
  function id(kind, x) { return kind === 'images' ? x.src : kind === 'articles' ? x.slug : kind === 'videos' ? x.id : x.url; }
  function at(n, i) { for (var k = 0; k < n.items.length; k++) if (id(n.kind, n.items[k]) === i) return k; return -1; }
  function pic(kind, x) { return kind === 'images' ? x.src : kind === 'videos' ? 'https://i.ytimg.com/vi/' + x.id + '/mqdefault.jpg' : x.img || ''; }
  // a picture just published may not be online yet: then it comes from GitHub
  function img(src) { return '<img src="' + h(src) + '" alt="" loading="lazy"' + (src.charAt(0) === '/' ? ' data-raw="https://raw.githubusercontent.com/' + C.REPO + '/gh-pages' + h(src) + '"' : '') + '>'; }
  document.addEventListener('error', function (e) { var r = e.target.getAttribute && e.target.getAttribute('data-raw'); if (r) { e.target.removeAttribute('data-raw'); e.target.src = r; } }, true);
  async function reload() {
    try { var x = await C.load(); D = x.d; T = x.T; dead = false; } catch (e) { dead = C.fail(e); }
    if (on) draw(true);
  }
  function free(base, taken) { var s = base, n = 2; while (taken.indexOf(s) >= 0) s = base + '-' + n++; return s; }
  // names no place may take: folders of the site itself, and what already sits beside it
  function takenIn(d, parent) {
    var l = d.nodes.map(function (n) { return n.slug; }).concat(['manage', 'fonts', 'data', 'uploads', 'img']), p = parent && LZ.node(d, parent);
    return p && p.kind === 'articles' ? l.concat(p.items.map(function (x) { return x.slug; })) : l;
  }

  // ---------- messages ----------
  var fade;
  function msg(kind, text, link) {
    clearTimeout(fade); var b = $('appMsg'); b.innerHTML = ''; if (!text) return;
    var p = document.createElement('p'); p.className = 'msg ' + kind; p.textContent = text; p.setAttribute('role', kind === 'err' ? 'alert' : 'status');
    if (C.busy() && kind === 'info') p.classList.add('spin');
    if (link) { var a = document.createElement('a'); a.href = link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Voir la page'; p.append(' ', a); }
    p.onclick = function (e) { if (e.target.tagName !== 'A' && !p.classList.contains('spin')) b.innerHTML = ''; };
    b.appendChild(p);
    if (kind === 'ok' || (kind === 'info' && !C.busy())) fade = setTimeout(function () { b.innerHTML = ''; }, 9000);
  }
  function info(t) { msg('info', t); }
  // does one change on the site, then goes on
  async function change(job, done, then, link) {
    if (C.busy()) return;
    try {
      var r = await C.commit(job, info); D = r.d; T = r.T; sure = null;
      if (r.same) { msg('info', 'Rien n’a changé.'); } else { follow(r.sha); msg('ok', done + ' En ligne d’ici 1 à 2 minutes.', typeof link === 'function' ? link() : link); }
      if (then) then(); else draw();
      return true;
    } catch (e) { msg('err', C.fail(e)); return false; }
  }

  // ---------- is it online? (GitHub's public list, read without the key) ----------
  var live = { s: '', n: 0, sha: '', at: '' }, lt;
  async function last() {
    var j = await (await fetch('https://api.github.com/repos/' + C.REPO + '/actions/runs?event=dynamic&per_page=5', { cache: 'no-store' })).json();
    return j.workflow_runs.filter(function (r) { return /pages-build-deployment/.test(r.path) && r.head_branch === 'gh-pages'; })[0];
  }
  function dot(s) { live.s = s; $('live').className = 'live ' + (s && R.v !== 'home' ? s : 'hidden'); var b = $('hState'); if (b) { b.className = 'state ' + (s || (live.at ? 'on' : '')); b.textContent = state(); } }
  function state() { return live.s === 'wait' ? 'Mise en ligne en cours…' : live.s === 'bad' ? 'La dernière mise en ligne a échoué' : live.at ? 'À jour · ' + ago(live.at) : location.host; }
  function follow(sha) { live.sha = sha; live.n = 0; dot('wait'); clearTimeout(lt); lt = setTimeout(look, 20000); }
  async function look() {
    clearTimeout(lt); if (++live.n > 24) return dot('');
    try {
      var r = await last();
      if (r && (r.head_sha === live.sha || live.n > 5) && r.status === 'completed') {
        if (r.conclusion === 'success') { live.at = r.updated_at; dot(''); if (!C.busy()) msg('ok', 'C’est en ligne ✓'); return; }
        if (r.conclusion === 'failure') { dot('bad'); return msg('err', 'GitHub n’a pas réussi à mettre le site à jour. Ton travail est enregistré : va dans Site › Reconstruire pour relancer.'); }
      }
    } catch (e) {}
    lt = setTimeout(look, 12000);
  }

  // ---------- moving around ----------
  var TOP = { home: 'home', man: 'man', gal: 'man', item: 'man', node: 'man', site: 'site', touch: 'site', struct: 'site', words: 'site', more: 'more', design: 'more', files: 'more', file: 'more', hist: 'more', past: 'more', set: 'more', pub: '' };
  function go(r) {
    if (C.busy()) return info('Attends la fin de l’envoi.');
    closeSheet(); R = r; F = {}; sure = null; q = ''; history.pushState(r, ''); draw(); scrollTo(0, 0);
  }
  function swap(r) { R = r; F = {}; sure = null; history.replaceState(r, ''); draw(); scrollTo(0, 0); }
  addEventListener('popstate', function (e) {
    if (!on) return;
    if (sheet) { closeSheet(); return history.pushState(R, ''); }
    if (C.busy()) { history.pushState(R, ''); return info('Attends la fin de l’envoi.'); }
    R = e.state && e.state.v ? e.state : { v: 'home' }; F = {}; sure = null; draw(); scrollTo(0, 0);
  });
  function draw(soft) {
    if (soft && F.dirty) return;
    if (R.v !== 'home' && R.v !== 'more' && R.v !== 'set' && !D) $('view').innerHTML = dead ? trouble() : '<div class="skel"></div>';
    else $('view').innerHTML = (VIEW[R.v] || VIEW.home)();
    $('mainTitle').textContent = title();
    $('backBtn').classList.toggle('hidden', /^(home|man|site|more)$/.test(R.v));
    document.querySelectorAll('#mnav [data-top]').forEach(function (b) { b.classList.toggle('on', b.dataset.top === TOP[R.v]); });
    var k = document.querySelector('.kind.on'); if (k) k.parentNode.scrollLeft = k.offsetLeft - 90;
    dot(live.s);
    if (D && AFTER[R.v]) AFTER[R.v]();
  }
  function trouble() { return '<div class="box"><p>' + h(dead) + '</p><button type="button" class="btn2" data-a="retry">Réessayer</button></div>'; }
  function title() {
    var d = new Date().getHours();
    return { home: d > 4 && d < 18 ? 'Bonjour' : 'Bonsoir', man: 'Modifier', site: 'Site', more: 'Plus', pub: 'Publier', design: 'Design', files: 'Fichiers', file: 'Fichier', hist: 'Historique', past: 'Changement', set: 'Réglages', touch: 'Changer', struct: 'Structure', words: 'Petits mots',
      gal: D && R.g && N(R.g) ? nm(N(R.g)) : '', item: 'Modifier', node: D && R.g && N(R.g) ? nm(N(R.g)) : 'Page' }[R.v] || 'Lyzior';
  }

  // ---------- pieces ----------
  function field(f, label, o) {
    o = o || {}; var v = F[f] == null ? (F[f] = o.v || '') : F[f], a = ' id="f-' + f + '" data-f="' + f + '" dir="' + (o.dir || 'auto') + '"' + (o.max ? ' maxlength="' + o.max + '"' : '') + (o.ph ? ' placeholder="' + h(o.ph) + '"' : '');
    return '<label for="f-' + f + '">' + label + (o.opt ? ' <span class="small">(facultatif)</span>' : '') + '</label>' +
      (o.area ? '<textarea' + a + (o.big ? ' style="min-height:17rem"' : '') + '>' + h(v) + '</textarea>' : '<input type="' + (o.type || 'text') + '"' + a + ' value="' + h(v) + '">');
  }
  function toggle(f, label) { return '<label class="toggle"><input type="checkbox" data-f="' + f + '"' + (F[f] ? ' checked' : '') + '><i></i>' + label + '</label>'; }
  function chips(f, rows) { return '<div class="cats">' + rows.map(function (r) { return '<label><input type="radio" name="r-' + f + '" data-f="' + f + '" value="' + h(r[0]) + '"' + (F[f] === r[0] ? ' checked' : '') + '><span>' + h(r[1]) + '</span></label>'; }).join('') + '</div>'; }
  function ask(a, label, yes) { return sure === a ? '<div class="sure"><p>Tu es sûr ?</p><button type="button" class="btn danger" data-a="' + a + '">' + yes + '</button><button type="button" class="link" data-a="nosure">Annuler</button></div>' : '<button type="button" class="btn danger outline" data-a="sure" data-v="' + a + '">' + label + '</button>'; }
  function row(a, v, ic, name, sub, end) { return '<button type="button" data-a="' + a + '" data-v="' + h(v) + '">' + ic + '<span>' + name + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + (end != null ? '<b>' + end + '</b>' : '') + '</button>'; }
  function box(t, x, c) { return '<div class="box ' + (c || '') + '">' + (t ? '<p class="group">' + t + '</p>' : '') + x + '</div>'; }
  function names(v) {   // the six languages of a title
    LZ.LANGS.forEach(function (l) { if (F['n_' + l] == null) F['n_' + l] = (v && v[l]) || ''; });
    return '<details class="tr"><summary>Dans les 6 langues</summary>' + LZ.LANGS.map(function (l) { return field('n_' + l, LN[l], { dir: l === 'ar' ? 'rtl' : 'ltr' }); }).join('') + '<button type="button" class="btn2" data-a="trans">✦ Traduire tout seul</button></details>';
  }
  function getNames() { var o = {}; LZ.LANGS.forEach(function (l) { var v = (F['n_' + l] || '').trim(); if (v) o[l] = v; }); return o; }
  var FORMAT = '<details class="help"><summary>Comment mettre en forme ?</summary>Ligne vide = nouveau paragraphe.<br><code>## </code> titre de partie · <code>&gt; </code> citation · <code>- </code> liste<br><code>**gras**</code> · <code>*italique*</code> · <code>[texte](https://lien)</code></details>';
  function writer(f) { return '<div class="lblrow"><label for="f-' + f + '">Texte</label><button type="button" class="aibtn" data-a="ai" data-v="' + f + '">✦ M’aider à écrire</button></div>' + FORMAT + field(f, '', { area: 1, big: 1 }).replace(/^<label.*?<\/label>/, '') + '<button type="button" class="link" data-a="prev" data-v="' + f + '">Voir l’aperçu</button><div id="prev" class="preview hidden"></div>'; }
  function choose(f, label) { return '<label class="pick">' + I.images + '<strong>' + label + '</strong><input type="file" accept="image/*" data-file="' + f + '"></label>'; }

  // ---------- one picture about to be sent: black and white, red square where you touch ----------
  function sending(x, i, n) {
    return '<div class="send"><div class="head"><b>' + (n > 1 ? 'Image ' + (i + 1) : 'Image') + '</b><button type="button" class="rm" data-a="drop" data-v="' + i + '">Retirer</button></div>' +
      '<button type="button" class="place' + (x.bw ? ' bw' : '') + '" data-a="place" data-v="' + i + '" aria-label="Placer le carré rouge"><img src="' + x.url + '" alt="">' + (x.sq ? '<img class="sq" src="/manage/icons/square.png?v=2" alt="" style="left:' + x.x * 100 + '%;top:' + x.y * 100 + '%;width:' + (x.k || 21.3) + '%">' : '') + '</button>' +
      '<div class="opts"><label class="toggle"><input type="checkbox" data-pic="bw" data-v="' + i + '"' + (x.bw ? ' checked' : '') + '><i></i>Noir et blanc</label>' +
      '<label class="toggle"><input type="checkbox" data-pic="sq" data-v="' + i + '"' + (x.sq ? ' checked' : '') + '><i></i>Carré rouge' + (x.sq ? ' : touche l’image' : '') + '</label></div>' +
      (x.bare ? '' : '<label>Titre <span class="small">(facultatif)</span><input type="text" dir="auto" data-pic="title" data-v="' + i + '" value="' + h(x.title) + '"></label><label>Légende <span class="small">(facultatif)</span><textarea dir="auto" data-pic="cap" data-v="' + i + '">' + h(x.cap) + '</textarea></label>') + '</div>';
  }
  async function pick(file, bare) {
    var url = URL.createObjectURL(file), im = new Image(), x = { file: file, url: url, title: '', cap: '', bare: bare, bw: ls('lz-bw') !== '0', sq: ls('lz-sq') !== '0', x: .17, y: .83, k: 21.3 };
    im.src = url; try { await im.decode(); } catch (e) { throw C.say('« ' + file.name + ' » n’est pas une image que ce téléphone sait lire.'); }
    x.k = 21.3 * Math.min(1, im.naturalHeight / im.naturalWidth); x.r = im.naturalWidth / im.naturalHeight; return x;
  }
  function where(kind) {
    var l = of(kind), k = 'lz-in-' + kind; if (F.g == null || !N(F.g)) F.g = l.some(function (n) { return n.slug === ls(k); }) ? ls(k) : (l[0] || {}).slug;
    return chips('g', l.map(function (n) { return [n.slug, nm(n)]; })) + '<button type="button" class="link" data-a="new" data-v="' + kind + '">+ Nouvelle catégorie</button>';
  }
  var PICS = [], COVER = null, BACK = null;
  function yt(u) { var m = String(u).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:shorts\/|embed\/|live\/|v\/|watch\?(?:.*&)?v=))([A-Za-z0-9_-]{11})/); return m ? m[1] : ''; }
  function web(u) { u = String(u || '').trim(); if (u && !/^[a-z]+:/i.test(u)) u = 'https://' + u; try { u = new URL(u); return /^https?:$/.test(u.protocol) && /\./.test(u.hostname) ? u.href : ''; } catch (e) { return ''; } }
  function draft(k) { try { return JSON.parse(ls('lz-draft-' + k) || '{}'); } catch (e) { return {}; } }

  // =====================================================================
  var VIEW = {
    home: function () {
      var a = draft('articles'), t = (a.title || a.md || '').trim().slice(0, 60);
      return (prompter && !alone() ? '<button type="button" class="install" data-a="install">' + I.down + '<span><b>Installer Lyzior</b><small>Sur ton écran d’accueil, comme une vraie appli</small></span></button>' : '') +
        '<p id="hState" class="state">' + h(state()) + '</p><label class="find">' + I.find + '<input type="search" id="hQ" placeholder="Chercher dans le site" autocomplete="off" value="' + h(q) + '" aria-label="Chercher dans le site"></label><div id="hRes"></div><div id="hMain">' +
        '<div class="quick">' + [['images', 'Image'], ['articles', 'Article'], ['videos', 'Vidéo'], ['links', 'Lien']].map(function (x) { return '<button type="button" data-a="pub" data-v="' + x[0] + '"><i>' + I[x[0]] + '</i>' + x[1] + '</button>'; }).join('') + '</div>' +
        (t ? '<button type="button" class="draft" data-a="pub" data-v="articles"><span><small>Brouillon en cours</small><b dir="auto">' + h(t) + '</b></span><em>Reprendre</em></button>' : '') +
        (!D ? dead ? trouble() : '<div class="skel"></div>' : '<h3>Dernières publications</h3><div class="strip">' + all().sort(function (a, b) { return a.at < b.at ? 1 : -1; }).slice(0, 14).map(function (x) {
          return '<button type="button" class="last" data-a="item" data-v="' + h(x.g + ' ' + x.id) + '"><span class="ph">' + (x.img ? img(x.img) : I[x.kind]) + '</span><b dir="auto">' + h(x.title || 'Sans titre') + '</b><small>' + h(x.sub) + '</small></button>'; }).join('') + '</div>' +
          '<h3>Ce qui est en ligne</h3><div class="list">' + Object.keys(KIND).map(function (k) { return row('tab', k, I[k], KIND[k], '', of(k).reduce(function (s, n) { return s + n.items.length; }, 0)); }).join('') + '</div>') + '</div>';
    },
    more: function () {
      return '<h3>Le site</h3><div class="list">' + row('to', 'design', I.design, 'Design', 'Couleurs, police, formes') + row('to', 'hist', I.hist, 'Historique', 'Annuler un changement, revenir en arrière') + row('to', 'files', I.hub, 'Fichiers', 'Tout ce qui compose le site') + '</div>' +
        '<h3>L’appli</h3><div class="list">' + (alone() ? '' : row('install', '', I.down, 'Installer sur le téléphone')) + row('to', 'set', I.set, 'Réglages', 'Mot de passe, clé GitHub') + row('logout', '', I.out, 'Se déconnecter') + '</div>';
    },

    // ---------- publish ----------
    pub: function () {
      var m = R.m, tabs = '<div class="kinds">' + [['images', 'Images'], ['articles', 'Article'], ['videos', 'Vidéo'], ['links', 'Lien'], ['new', 'Nouveau']].map(function (x) { return '<button type="button" class="kind' + (x[0] === m ? ' on' : '') + '" data-a="mode" data-v="' + x[0] + '"><b>' + x[1] + '</b></button>'; }).join('') + '</div>';
      if (!F.init) { F.init = 1; if (m !== 'images' && m !== 'new') Object.assign(F, draft(m)); }
      if (m === 'images') {
        var n = PICS.length;
        return tabs + box('Les images', '<label class="pick">' + I.images + '<strong>Ajouter des images</strong>une ou plusieurs à la fois<input type="file" accept="image/*" multiple data-file="pics"></label>' + PICS.map(function (x, i) { return sending(x, i, n); }).join('')) + box('Où ?', where('images')) +
          '<div class="actionbar"><button type="button" class="btn" data-a="sendPics"' + (n ? '' : ' disabled') + '>' + (n ? 'Publier ' + pl(n, 'image') : 'Choisis des images') + '</button></div>';
      }
      if (m === 'articles') {
        F.lang = F.lang || 'en';
        return tabs + box('Où ?', where('articles')) + box('L’article', field('title', 'Titre') + field('sum', 'Résumé', { area: 1, opt: 1 }) + '<label>Langue du texte</label>' + chips('lang', LZ.LANGS.map(function (l) { return [l, LN[l]]; })) +
          '<label class="sublabel">Image de couverture <span class="small">(facultatif)</span></label>' + cover() + writer('md')) + '<div class="actionbar"><button type="button" class="btn" data-a="sendPost">Publier l’article</button></div>';
      }
      if (m === 'videos') return tabs + box('La vidéo', field('url', 'Lien YouTube', { type: 'url', ph: 'https://youtube.com/shorts/…' }) + '<div id="vc"></div>' + field('title', 'Titre') + toggle('short', 'Vidéo verticale (Short)')) + box('Où ?', where('videos')) + '<div class="actionbar"><button type="button" class="btn" data-a="sendVid">Publier la vidéo</button></div>';
      if (m === 'links') return tabs + box('Le lien', field('url', 'Adresse', { type: 'url', ph: 'https://…' }) + field('title', 'Titre') + field('note', 'Petite phrase', { opt: 1 })) + box('Où ?', where('links')) + '<div class="actionbar"><button type="button" class="btn" data-a="sendLink">Publier le lien</button></div>';
      F.kind = F.kind || R.k || 'images'; if (F.in == null) F.in = F.kind === 'images' && N('artmisc') ? 'artmisc' : '';
      return tabs + box('Quoi ?', chips('kind', [['images', 'Galerie d’images'], ['articles', 'Catégorie d’articles'], ['videos', 'Thème de vidéos'], ['links', 'Liste de liens'], ['page', 'Page de texte'], ['hub', 'Rubrique qui en contient d’autres']])) +
        box('Dans quoi ?', chips('in', [['', 'Accueil']].concat(F.kind === 'hub' ? [] : of('hub').map(function (n) { return [n.slug, nm(n)]; })))) +
        box('Le nom', field('name', 'Nom', { max: 50 }) + '<p class="addr" id="addr"></p>' + (F.kind === 'page' ? writer('md') : '')) +
        '<div class="actionbar"><button type="button" class="btn" data-a="create">Créer</button><p class="hint">' + (F.kind === 'page' ? 'Le nom sera traduit tout seul dans les 6 langues.' : 'Elle apparaîtra sur le site dès qu’il y aura quelque chose dedans.') + '</p></div>';
    },

    // ---------- edit ----------
    man: function () {
      var t = R.t || 'images', l = t === 'pages' ? [] : of(t);
      var tabs = '<div class="tabs">' + Object.keys(KIND).concat('pages').map(function (k) { return '<button type="button" class="' + (k === t ? 'on' : '') + '" data-a="mtab" data-v="' + k + '">' + (KIND[k] || 'Pages') + '</button>'; }).join('') + '</div>';
      if (t === 'pages') return tabs + '<p class="sub">Toutes les pages du site. Touche-en une pour changer son nom, son texte ou la supprimer.</p>' + D.nodes.filter(function (n) { return !n.parent; }).map(function (n) {
        return '<div class="mlist">' + nrow(n) + LZ.kids(D, n.slug).map(function (k) { return nrow(k, 1) + LZ.kids(D, k.slug).map(function (z) { return nrow(z, 1); }).join(''); }).join('') + '</div>'; }).join('');
      if (l.length === 1) return tabs + list(l[0]);
      return tabs + '<div class="list">' + l.map(function (n) { return row('gal', n.slug, I[t], h(nm(n)), n.parent ? 'dans ' + h(nm(N(n.parent))) : '', n.items.length); }).join('') + '</div>';
    },
    gal: function () { var n = N(R.g); return n && n.items ? list(n) : gone(); },
    item: function () {
      var n = N(R.g), i = n ? at(n, R.id) : -1; if (i < 0) return gone();
      var x = n.items[i], k = n.kind, others = of(k).filter(function (o) { return o !== n; }), o = '';
      if (k === 'images') o = box('', '<div class="hero">' + img(x.src) + '</div>' + field('title', 'Titre', { v: x.title }) + names(x.names) + field('cap', 'Légende', { v: x.cap, area: 1, opt: 1 }) + '<button type="button" class="btn" data-a="save">Enregistrer</button>') +
        box('Remplacer l’image', COVER ? sending(COVER, 0, 1) + '<button type="button" class="btn" data-a="swapPic">Remplacer par celle-ci</button>' : choose('cover1', 'Choisir la nouvelle image') + '<p class="small">Le titre et la légende restent les mêmes.</p>');
      if (k === 'articles') {
        F.lang = F.lang || x.lang; if (F.noimg == null) F.noimg = false;
        o = box('', field('title', 'Titre', { v: x.title }) + field('sum', 'Résumé', { v: x.sum, area: 1, opt: 1 }) + '<label>Langue du texte</label>' + chips('lang', LZ.LANGS.map(function (l) { return [l, LN[l]]; })) + '<label class="sublabel">Image de couverture</label>' + cover(x.img) + (F.md == null && (F.md = x.md || ''), writer('md')) + '<button type="button" class="btn" data-a="save">Enregistrer</button>');
      }
      if (k === 'videos') { if (F.short == null) F.short = !!x.short; o = box('', '<div class="hero">' + img('https://i.ytimg.com/vi/' + x.id + '/hqdefault.jpg') + '</div>' + field('title', 'Titre', { v: x.title }) + toggle('short', 'Vidéo verticale (Short)') + '<button type="button" class="btn" data-a="save">Enregistrer</button>'); }
      if (k === 'links') o = box('', field('title', 'Titre', { v: x.title }) + field('url', 'Adresse', { v: x.url, type: 'url' }) + field('note', 'Petite phrase', { v: x.note, opt: 1 }) + '<button type="button" class="btn" data-a="save">Enregistrer</button>');
      return o + box('Place', '<label>Position : ' + (i + 1) + ' sur ' + n.items.length + '</label><div class="row">' + [['0', 'En premier', i], [i - 1, '↑ Avant', i], [i + 1, '↓ Après', i < n.items.length - 1]].map(function (b) { return '<button type="button" class="btn2" data-a="pos" data-v="' + b[0] + '"' + (b[2] ? '' : ' disabled') + '>' + b[1] + '</button>'; }).join('') + '</div>' +
        (others.length ? '<label>Changer de catégorie</label><div class="row">' + sel('mv', others) + '<button type="button" class="btn2" data-a="move">Déplacer</button></div>' : '')) + box('Supprimer', ask('del', 'Supprimer', 'Oui, supprimer') + (k === 'videos' ? '<p class="small">Elle reste sur YouTube.</p>' : ''), 'zone');
    },
    node: function () {
      var n = N(R.g); if (!n) return gone();
      var kids = LZ.kids(D, n.slug).length, c = (n.items || []).length, u = LZ.url(D, n);
      if (n.kind === 'images' && F.ai == null) F.ai = !!n.ai;
      if (F.show == null) F.show = !n.off;
      return '<p class="sub">' + (LZ.shown(D, n) ? '<a href="' + h(u) + '" target="_blank" rel="noopener">' + h(location.host + u) + '</a>' : 'Pas visible sur le site' + (n.off ? '.' : ' tant qu’il n’y a rien dedans.')) + '</p>' +
        box('Son nom', names(n.names).replace('<details class="tr"><summary>Dans les 6 langues</summary>', '<div>').replace('</details>', '</div>') + '<p class="small">Une langue vide reprend l’anglais. L’adresse de la page ne change pas.</p>') +
        (n.kind === 'page' ? box('', (F.md == null && (F.md = n.md || ''), writer('md'))) : '') + box('', toggle('show', 'Visible sur le site') + (n.kind === 'images' ? toggle('ai', 'Dire que les images sont faites avec l’IA') : '')) +
        '<div class="actionbar"><button type="button" class="btn" data-a="saveNode">Enregistrer</button></div>' + (n.items ? '<div class="list">' + row('gal', n.slug, I[n.kind], 'Ce qu’il y a dedans', '', c) + '</div><br>' : '') +
        box('Supprimer', c || kids ? '<p class="small">' + (kids ? 'Elle contient d’autres pages' : 'Il y a ' + pl(c, KW[n.kind]) + ' dedans') + '. Vide-la d’abord, ou cache-la avec « Visible sur le site ».</p>' : ask('delNode', 'Supprimer cette page', 'Oui, supprimer « ' + h(nm(n)) + ' »'), 'zone');
    },

    // ---------- site ----------
    site: function () {
      function tile(a, v, s, t, x) { return '<button type="button" class="stile" data-a="' + a + '" data-v="' + v + '"><span class="si">' + s + '</span><span><b>' + t + '</b><small>' + x + '</small></span><span class="small">›</span></button>'; }
      return '<p class="sub">Ici tu aménages le site lui-même.</p><div class="stiles">' + tile('to', 'touch', '✎', 'Textes et images des pages', 'Ouvre une page, touche un texte ou une image et change-le.') + tile('to', 'struct', '☰', 'Menu et structure', 'Ordre, rubriques, pages cachées ou remises.') +
        tile('to', 'words', 'Aa', 'Petits mots', '« Heure », « Fermer »… dans les 6 langues.') + tile('rebuild', '', '⟳', 'Reconstruire tout le site', 'Refait toutes les pages. Utile si la mise en ligne a échoué.') + '</div>';
    },
    touch: function () { return '<p class="sub">Touche un texte ou une image.</p><div class="pframe"><iframe id="tf" title="Le site"></iframe></div><div id="tp"></div>'; },
    struct: function () {
      function one(n, kid) {
        var s = LZ.kids(D, n.parent), i = s.indexOf(n), hubs = n.kind === 'hub' ? [] : of('hub').filter(function (x) { return x !== n && x.slug !== n.parent && !x.parent; });
        return '<div class="row-item srow sec' + (kid ? ' kid' : '') + '"><span class="' + (n.off ? 'pgoff' : '') + '"><b dir="auto">' + h(nm(n)) + '</b><small>' + (n.off ? 'cachée' : LZ.shown(D, n) ? 'visible' : 'vide, pas encore visible') + '</small></span><span class="ops">' +
          '<button type="button" class="btn2 sm" aria-label="Monter" data-a="nup" data-v="' + n.slug + '"' + (i ? '' : ' disabled') + '>↑</button><button type="button" class="btn2 sm" aria-label="Descendre" data-a="ndown" data-v="' + n.slug + '"' + (i < s.length - 1 ? '' : ' disabled') + '>↓</button>' +
          '<button type="button" class="btn2 sm' + (n.off ? '' : ' red') + '" data-a="noff" data-v="' + n.slug + '">' + (n.off ? 'Remettre' : 'Cacher') + '</button>' +
          (hubs.length || n.parent ? '<select data-mv="' + n.slug + '" aria-label="Déplacer"><option value="">Déplacer vers…</option>' + (n.parent ? '<option value="/">Accueil</option>' : '') + hubs.map(function (x) { return '<option value="' + x.slug + '">' + h(nm(x)) + '</option>'; }).join('') + '</select>' : '') + '</span></div>';
      }
      return '<p class="sub">L’ordre d’ici est celui du site. « Cacher » retire la page du site, sans rien supprimer.</p>' + LZ.kids(D, '').map(function (n) { return '<div class="mlist">' + one(n) + LZ.kids(D, n.slug).map(function (k) { return one(k, 1); }).join('') + '</div>'; }).join('');
    },
    words: function () {
      var W = { splash: 'Phrase de l’ouverture (carte de tarot)', time: 'Sur la ligne rouge', made: 'Sous les images faites avec l’IA', day: 'Lu à voix haute : la ligne rouge', prev: 'Lu à voix haute : précédente', next: 'Lu à voix haute : suivante', shut: 'Lu à voix haute : fermer' };
      return Object.keys(W).map(function (k) { if (!D.words[k]) return ''; return box(W[k], (k === 'splash' ? ['en'] : LZ.LANGS).map(function (l) { return field('w_' + k + '_' + l, LN[l], { v: D.words[k][l], dir: l === 'ar' ? 'rtl' : 'ltr' }); }).join('')); }).join('') + '<div class="actionbar"><button type="button" class="btn" data-a="saveWords">Enregistrer</button></div>';
    },

    // ---------- design, files, history, settings ----------
    design: function () {
      if (!F.init) { F.init = 1; Object.keys(LZ.DESIGN).forEach(function (k) { F[k] = D.design[k] != null ? D.design[k] : LZ.DESIGN[k]; }); F.pg = F.pg || '/'; }
      function r(f, t, a, b, s) { return '<label>' + t + ' : <b id="v-' + f + '">' + F[f] + '</b><input type="range" data-f="' + f + '" min="' + a + '" max="' + b + '" step="' + s + '" value="' + F[f] + '"></label>'; }
      return '<div class="pframe small"><iframe id="df" title="Aperçu"></iframe></div><div class="row"><select data-f="pg" aria-label="Page de l’aperçu">' + pagesList().map(function (p) { return '<option value="' + h(p[0]) + '"' + (F.pg === p[0] ? ' selected' : '') + '>Aperçu : ' + h(p[1]) + '</option>'; }).join('') + '</select></div>' +
        box('Couleurs', '<div class="colors">' + [['red', 'Le rouge'], ['light', 'Côté clair'], ['dark', 'Côté sombre']].map(function (c) { return '<label class="color"><input type="color" data-f="' + c[0] + '" value="' + h(F[c[0]]) + '"><span>' + c[1] + '</span></label>'; }).join('') + '</div><p class="small" style="margin-top:.8rem">Les textes prennent seuls la couleur opposée au fond. Évite les fonds gris moyens, on ne lirait plus rien.</p>') +
        box('Texte', '<label>Police<select data-f="font">' + ['Inter Tight', 'Archivo', 'Work Sans', 'Manrope', 'DM Sans', 'Space Grotesk', 'Outfit', 'Sora', 'Public Sans', 'Libre Franklin'].map(function (x) { return '<option' + (F.font === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label>' + r('size', 'Taille du texte', 16, 26, 1) + r('weight', 'Épaisseur du grand titre', 300, 900, 50)) +
        box('Formes', r('edge', 'Épaisseur de la ligne rouge', 2, 20, 2) + r('cols', 'Images par rangée, sur ordinateur', 2, 6, 1) + toggle('square', 'Images coupées en carré')) +
        box('CSS en plus <span class="small">(avancé)</span>', '<textarea class="code" id="dExtra" spellcheck="false" data-f="extra">' + h(F.extra) + '</textarea>') + box('', '<button type="button" class="link" data-a="plain">Revenir au design d’origine</button>') +
        '<div class="actionbar"><button type="button" class="btn" data-a="saveDesign">Enregistrer le design</button></div>';
    },
    files: function () {
      var dir = R.d || '', pre = dir ? dir + '/' : '', dirs = {}, files = [], w = (F.fq || '').toLowerCase();
      Object.keys(T.files).forEach(function (p) { if (w ? p.toLowerCase().indexOf(w) < 0 : p.indexOf(pre)) return; var r = w ? p : p.slice(pre.length), i = w ? -1 : r.indexOf('/'); if (i >= 0) dirs[r.slice(0, i)] = (dirs[r.slice(0, i)] || 0) + 1; else files.push(w ? p : pre + r); });
      function f(a, v, n, s) { return '<button type="button" class="row-item srow" data-a="' + a + '" data-v="' + h(v) + '"><span><b>' + h(n) + '</b><small>' + s + '</small></span><span class="small">›</span></button>'; }
      return (dir ? '<p class="crumbs"><b style="display:inline">' + h(dir) + '</b></p>' : '<p class="sub">Le cœur du site, fichier par fichier. Pour les textes et les images, passe plutôt par Modifier.</p>') + '<input type="search" data-f="fq" id="fQ" placeholder="Chercher un fichier" value="' + h(F.fq || '') + '" aria-label="Chercher un fichier">' +
        '<div class="row"><label class="btn2">Envoyer des fichiers ici<input type="file" multiple class="hidden" data-file="up"></label><button type="button" class="btn2" data-a="nfile">Nouveau fichier</button></div>' +
        '<div class="mlist" id="fl">' + Object.keys(dirs).sort().map(function (d) { return f('dir', pre + d, d + '/', pl(dirs[d], 'fichier')); }).join('') + files.sort().map(function (p) { return f('file', p, w ? p : p.slice(pre.length), size(T.files[p].size)); }).join('') + (files.length || Object.keys(dirs).length ? '' : '<p class="small">Rien trouvé.</p>') + '</div>';
    },
    file: function () {
      var p = R.p, x = T.files[p], made = (D.built || []).indexOf(p) >= 0, neu = R.neu;
      if (!x && !neu) return gone();
      return '<p class="crumbs"><b style="display:inline">' + h(p || 'Nouveau fichier') + '</b>' + (x ? ' · ' + size(x.size) : '') + '</p>' + (made ? '<p class="msg">Cette page est faite par l’appli : la changer ici ne tiendrait pas. Passe par Modifier ou Design.</p>' : '') +
        (neu || isText(p) ? box('', (neu ? field('path', 'Nom du fichier', { v: R.d ? R.d + '/' : '', dir: 'ltr' }) : '') + '<textarea class="code" id="fT" spellcheck="false" data-f="body" aria-label="Contenu"' + (made ? ' readonly' : '') + '>' + h(F.body == null ? neu ? '' : 'Chargement…' : F.body) + '</textarea>' + (made ? '' : '<button type="button" class="btn" data-a="saveFile">Enregistrer</button>')) : isImg(p) ? box('', img('/' + p)) : '') +
        (neu ? '' : '<div class="row"><button type="button" class="btn2" data-a="dl">Télécharger</button>' + (made ? '' : '<label class="btn2">Remplacer<input type="file" class="hidden" data-file="rep"></label>') + '</div>' + (made || core(p) ? (core(p) && !made ? '<p class="small">Ce fichier est indispensable au site : il ne peut pas être supprimé ni renommé d’ici.</p>' : '') : box('Ce fichier', field('mvp', 'Renommer ou déplacer', { v: p, dir: 'ltr' }) + '<button type="button" class="btn2" data-a="mvFile">Renommer</button><br><br>' + ask('delFile', 'Supprimer ce fichier', 'Oui, supprimer ce fichier'), 'zone')));
    },
    hist: function () {
      if (!F.log) { C.log().then(function (l) { F.log = l; if (R.v === 'hist') draw(); }, function (e) { msg('err', C.fail(e)); }); return '<div class="skel"></div>'; }
      return '<p class="sub">Les 40 derniers changements. Touche-en un pour l’annuler ou remettre le site comme il était.</p><div class="mlist">' + F.log.map(function (c) { return '<button type="button" class="row-item srow" data-a="past" data-v="' + c.sha + '"><span><b dir="auto">' + h(c.commit.message.split('\n')[0]) + '</b><small>' + fdate(c.commit.author.date) + '</small></span><span class="small">›</span></button>'; }).join('') + '</div>';
    },
    past: function () {
      if (!F.c) { C.one(R.sha).then(function (c) { F.c = c; if (R.v === 'past') draw(); }, function (e) { msg('err', C.fail(e)); }); return '<div class="skel"></div>'; }
      var c = F.c, f = c.files || [], lab = { added: 'ajouté', removed: 'supprimé', modified: 'modifié', renamed: 'renommé' };
      return box('', '<p dir="auto"><b>' + h(c.commit.message.split('\n')[0]) + '</b></p><p class="small">' + fdate(c.commit.author.date) + ' · ' + pl(f.length, 'fichier') + '</p><div class="flist">' + f.slice(0, 60).map(function (x) { return '<div><span class="st st-' + x.status + '">' + (lab[x.status] || x.status) + '</span> ' + h(x.filename) + '</div>'; }).join('') + '</div>') +
        box('Annuler ce changement', '<p class="small">Remet ces fichiers comme juste avant. Si des changements plus récents les ont touchés, ils sont annulés aussi.</p>' + (f.length < 300 && c.parents.length ? ask('undo', 'Annuler ce changement', 'Oui, l’annuler') : '<p class="small">Pas possible pour celui-ci.</p>')) +
        box('Remettre tout le site à cet état', '<p class="small">Comme juste après ce changement. Ce qui a été fait depuis reste dans l’historique.</p>' + ask('restore', 'Remettre le site à cet état', 'Oui, remettre le site comme le ' + fdate(c.commit.author.date)), 'zone');
    },
    set: function () {
      return box('Mot de passe sur ce téléphone', field('a', 'Nouveau mot de passe', { type: 'password' }) + field('b', 'Répète-le', { type: 'password' }) + '<button type="button" class="btn2" data-a="setPass">Changer le mot de passe</button>') +
        box('Clé GitHub', '<p class="small">Si elle a expiré, ou pour en mettre une autre.</p>' + ask('setKey', 'Changer de clé GitHub', 'Oui, oublier la clé de ce téléphone')) +
        box('Le site', '<button type="button" class="btn2" data-a="rebuild">Reconstruire tout le site</button><p class="small" style="margin-top:.8rem">Adresse de l’appli : ' + h(location.host) + '/manage/. Aucun lien n’y mène, et elle ne sert à rien sans la clé.</p>');
    }
  };
  function gone() { return '<div class="box"><p>Cet élément n’existe plus.</p></div>'; }
  function isText(p) { return /\.(html?|css|js|json|md|txt|xml|svg|csv|webmanifest)$|(^|\/)(CNAME|\.nojekyll)$/i.test(p); }
  function isImg(p) { return /\.(jpe?g|png|webp|gif|avif)$/i.test(p); }
  function core(p) { return /^(manage\/|data\/site\.json$|site\.(css|js)$|gallery\.js$|fonts\/|\.nojekyll$|CNAME$)/.test(p); }
  function sel(f, l) { return '<select data-f="' + f + '" aria-label="Déplacer vers"><option value="">Déplacer vers…</option>' + l.map(function (n) { return '<option value="' + n.slug + '"' + (F[f] === n.slug ? ' selected' : '') + '>' + h(nm(n)) + '</option>'; }).join('') + '</select>'; }
  function nrow(n, kid) { return '<button type="button" class="row-item srow' + (kid ? ' kid' : '') + '" data-a="node" data-v="' + n.slug + '"><span class="' + (n.off ? 'pgoff' : '') + '"><b dir="auto">' + h(nm(n)) + '</b><small>' + (n.off ? 'cachée' : n.items ? pl(n.items.length, KW[n.kind]) : n.kind === 'hub' ? 'rubrique' : 'page de texte') + '</small></span><span class="small">›</span></button>'; }
  function list(n) {
    var c = n.items.length, k = n.kind, p = F.sel || {}, s = Object.keys(p).length;
    if (!c) return '<div class="box"><p>Rien ici pour l’instant.</p><button type="button" class="btn2" data-a="pubIn" data-v="' + n.slug + '">Publier ici</button></div>';
    var head = '<div class="bar"><span class="small">' + pl(c, KW[k]) + ', dans l’ordre du site</span><button type="button" class="link" data-a="multi">' + (F.sel ? 'Terminer' : 'Sélectionner') + '</button></div>';
    var body = k === 'images' ? '<div class="mgrid">' + n.items.map(function (x) { return '<button type="button" class="tile' + (p[x.src] ? ' on' : '') + '" data-a="item" data-v="' + h(n.slug + ' ' + x.src) + '" aria-label="' + h(x.title || 'Image') + '">' + img(x.src) + (F.sel ? '<span class="tick">' + (p[x.src] ? '✓' : '') + '</span>' : '') + '</button>'; }).join('') + '</div>'
      : '<div class="mlist">' + n.items.map(function (x) { var i = id(k, x), m = pic(k, x); return '<button type="button" class="row-item' + (p[i] ? ' on' : '') + '" data-a="item" data-v="' + h(n.slug + ' ' + i) + '">' + (m ? img(m) : '<span class="noimg ico">' + I[k] + '</span>') + '<span><b dir="auto">' + (p[i] ? '✓ ' : '') + h(x.title) + '</b><small>' + h(k === 'links' ? x.url : x.at.slice(0, 10)) + '</small></span></button>'; }).join('') + '</div>';
    var others = of(k).filter(function (o) { return o !== n; });
    return head + body + (F.sel ? '<div class="selbar"><b>' + pl(s, 'sélectionné') + '</b>' + (s ? (others.length ? '<div class="row">' + sel('mv', others) + '<button type="button" class="btn2" data-a="moveMany">Déplacer</button></div>' : '') + ask('delMany', 'Supprimer', 'Oui, supprimer') : '<span class="small">Touche ce que tu veux choisir</span>') + '</div>' : '');
  }
  function cover(src) {
    var s = COVER ? COVER.url : F.noimg ? '' : src;
    return COVER ? sending(COVER, 0, 1) : '<div class="cover">' + (s ? img(s) : '') + '<div><label class="link">' + (s ? 'Changer l’image' : 'Choisir une image') + '<input type="file" accept="image/*" class="hidden" data-file="cover"></label>' + (s ? '<br><button type="button" class="link" data-a="noCover">Retirer</button>' : '') + '</div></div>';
  }
  function all() { var o = []; D.nodes.forEach(function (n) { (n.items || []).forEach(function (x) { o.push({ kind: n.kind, g: n.slug, id: id(n.kind, x), title: x.title, names: x.names, sub: nm(n), more: [x.cap, x.sum, x.note, x.url, x.md].join(' '), at: x.at || '', img: pic(n.kind, x) }); }); }); return o; }
  function pagesList() {
    var o = [['/', 'Accueil']];
    D.nodes.forEach(function (n) { if (!LZ.shown(D, n)) return; o.push([LZ.url(D, n), nm(n)]); if (n.kind === 'articles') n.items.forEach(function (x) { o.push([LZ.url(D, n) + x.slug + '/', x.title]); }); });
    return o;
  }
  // a page of the site as it will be, made here
  function paint(f, url, d, then) {
    var html = LZ.build(d, function () { return 'p'; })[url.slice(1) + 'index.html']; if (!html) html = LZ.build(d, function () { return 'p'; })['index.html'];
    f.onload = function () { then(f.contentDocument); };
    f.srcdoc = html.replace('<head>', '<head><base href="' + location.origin + url + '">').replace(/<link rel="stylesheet" href="\/custom[^>]*>/, '').replace('</head>', '<style id="cst">' + LZ.design(d.design).replace(/<\//g, '<\\/') + '</style></head>');
  }
  var AFTER = {
    home: find,
    pub: function () {
      if (R.m === 'videos') vcheck();
      if (R.m === 'new') addr();
    },
    touch: function () { touch(R.u || '/'); },
    design: function () { paint($('df'), F.pg, { words: D.words, design: designNow(), nodes: D.nodes }, function (doc) { doc.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); }, true); }); },
    file: function () {
      var p = R.p; if (R.neu || F.body != null || !isText(p) || !T.files[p]) return;
      C.text(T, p).then(function (t) { if (R.p === p) { F.body = t; if ($('fT')) $('fT').value = t; } }, function (e) { msg('err', C.fail(e)); });
    }
  };
  function designNow() { var o = {}; Object.keys(LZ.DESIGN).forEach(function (k) { var v = F[k]; if (/^(size|weight|edge|cols)$/.test(k)) v = +v; if (v !== LZ.DESIGN[k]) o[k] = v; }); return o; }
  function addr() { var s = slug(F.name), p = F.in && N(F.in); $('addr').innerHTML = s ? 'Adresse : <b>' + h(location.host + (p ? LZ.url(D, p) : '/') + s) + '/</b>' : ''; }
  var vlast = '';
  function vcheck() {
    var v = yt(F.url), b = $('vc'); if (!b) return; b.innerHTML = v ? '<div class="vcard"><img src="https://i.ytimg.com/vi/' + v + '/mqdefault.jpg" alt=""><span class="small">Vidéo reconnue.</span></div>' : '';
    if (!v || v === vlast) return; vlast = v;
    if (/\/shorts\//.test(F.url)) { F.short = true; var c = document.querySelector('[data-f=short]'); if (c) c.checked = true; }
    fetch('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + v)).then(function (r) { return r.json(); }).then(function (j) { if (j.title && v === vlast && !F.title) { F.title = j.title; if ($('f-title')) $('f-title').value = j.title; } }).catch(function () {});
  }
  function flat(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').toLowerCase(); }
  function find() {
    if (!$('hRes')) return; var w = flat(q).split(/\s+/).filter(Boolean); $('hMain').classList.toggle('hidden', !!w.length); if (!w.length || !D) return $('hRes').innerHTML = '';
    var l = all().filter(function (x) { var t = flat([x.title, x.sub, x.more, Object.values(x.names || {}).join(' ')].join(' ')); return w.every(function (y) { return t.indexOf(y) >= 0; }); });
    var pg = D.nodes.filter(function (n) { var t = flat(Object.values(n.names).join(' ') + ' ' + (n.md || '')); return w.every(function (y) { return t.indexOf(y) >= 0; }); });
    $('hRes').innerHTML = '<p class="count">' + (l.length + pg.length ? pl(l.length + pg.length, 'résultat') : 'Rien trouvé.') + '</p><div class="mlist">' + pg.map(function (n) { return nrow(n); }).join('') + l.slice(0, 40).map(function (x) { return '<button type="button" class="row-item" data-a="item" data-v="' + h(x.g + ' ' + x.id) + '">' + (x.img ? img(x.img) : '<span class="noimg ico">' + I[x.kind] + '</span>') + '<span><b dir="auto">' + h(x.title || 'Sans titre') + '</b><small>' + h(x.sub) + '</small></span></button>'; }).join('') + '</div>';
  }

  // ---------- touch a page to change it ----------
  function touch(u) {
    R.u = u; history.replaceState(R, ''); $('tp').innerHTML = '';
    paint($('tf'), u, D, function (doc) {
      var hit;
      doc.addEventListener('click', function (e) {
        if (e.target.closest('.langs')) return;   // the languages still work, to see the page in each
        e.preventDefault(); e.stopPropagation();
        var x = e.target.closest('[data-e]') || (e.target.closest('figure') || doc.createElement('i')).querySelector('[data-e]'), a = e.target.closest('a');
        var inside = a && a.getAttribute('href').charAt(0) === '/' ? a.getAttribute('href') : '';
        if (hit) hit.style.outline = ''; hit = x; if (!x && !inside) return $('tp').innerHTML = '';
        if (x) { x.style.outline = '4px solid #e30613'; x.style.outlineOffset = '-4px'; }
        $('tp').innerHTML = '<div class="tagpanel"><b dir="auto">' + h(((x || a).textContent || (x.querySelector('img') || {}).alt || 'Image').trim().slice(0, 80)) + '</b>' + (x ? '<button type="button" class="btn2" data-a="edit" data-v="' + h(x.dataset.e) + '">Modifier</button>' : '') + (inside ? '<button type="button" class="btn2" data-a="visit" data-v="' + h(inside) + '">Ouvrir la page</button>' : '') + '</div>';
      }, true);
    });
  }

  // =====================================================================
  function openSheet(html) {
    closeSheet(); sheet = document.createElement('div'); sheet.className = 'sheetwrap';
    sheet.innerHTML = '<div class="veil" data-a="close"></div><div class="sheet" role="dialog" aria-modal="true"><button type="button" class="grab" data-a="close" aria-label="Fermer"></button>' + html + '</div>';
    document.body.appendChild(sheet); document.body.classList.add('noscroll');
  }
  function closeSheet() { if (!sheet) return; H.stop(); sheet.remove(); sheet = null; document.body.classList.remove('noscroll'); }
  function clearPics() { PICS.forEach(function (x) { URL.revokeObjectURL(x.url); }); PICS = []; }
  function place() { ls('lz-in-' + R.m, F.g); return F.g; }
  function editItem(fn, done, then, blobs, what) {   // change one element of one place
    var g = R.g, i = R.id;
    return change({ message: what || 'Modifier : ' + nm(N(g)), blobs: blobs, edit: function (d, T) { var n = LZ.node(d, g), k = n ? at(n, i) : -1; if (k < 0) throw C.say('Cet élément n’existe plus. Recharge.'); return fn(d, n, n.items[k], k, T); } }, done, then);
  }
  function unused(d, src) { return src && src.charAt(0) === '/' && !d.nodes.some(function (n) { return (n.items || []).some(function (x) { return x.src === src || x.img === src; }); }); }
  function drop(d, srcs) { var o = {}; srcs.forEach(function (s) { if (unused(d, s)) o[s.slice(1)] = null; }); return o; }
  async function file(x, name) { var p = await C.picture(x.file, x), d = new Date(), path = 'uploads/' + d.getFullYear() + '/' + two(d.getMonth() + 1) + '/' + stamp() + (name ? '-' + name : '') + '.' + p.ext; return { path: path, b64: p.b64, src: '/' + path, w: p.w, h: p.h }; }
  async function needCover() { if (!COVER) return null; info('Préparation de l’image…'); return file(COVER, slug(F.title).slice(0, 24)); }
  function need(v, m) { if (!v) { msg('err', m); return false; } return true; }
  function done(k) { ls('lz-draft-' + k, ''); COVER = null; }

  var ACT = {
    retry: function () { dead = false; draw(); reload(); }, close: closeSheet, nosure: function () { sure = null; redraw(); }, sure: function (v) { sure = v; redraw(); },
    install: install, logout: function () { on = false; D = null; C.close(); gate(); },
    to: function (v) { go({ v: v }); }, tab: function (v) { go({ v: 'man', t: v }); }, mtab: function (v) { swap({ v: 'man', t: v }); }, gal: function (v) { go({ v: 'gal', g: v }); }, node: function (v) { go({ v: 'node', g: v }); },
    item: function (v) { var i = v.indexOf(' '), g = v.slice(0, i), x = v.slice(i + 1); if (F.sel && (R.v === 'gal' || R.v === 'man')) { if (F.sel[x]) delete F.sel[x]; else F.sel[x] = 1; sure = null; return redraw(); } COVER = null; go({ v: 'item', g: g, id: x }); },
    pub: function (v) { closeSheet(); COVER = null; go({ v: 'pub', m: v }); }, mode: function (v) { COVER = null; swap({ v: 'pub', m: v }); }, pubIn: function (v) { var k = N(v).kind; ls('lz-in-' + k, v); ACT.pub(k); },
    multi: function () { F.sel = F.sel ? null : {}; redraw(); },
    edit: function (v) { var p = v.split(':'); if (p[0] === 'node') go({ v: 'node', g: p[1] }); else if (p[0] === 'word') go({ v: 'words' }); else { COVER = null; go({ v: 'item', g: p[1], id: p.slice(2).join(':') }); } },
    visit: function (v) { touch(v); },
    drop: function (v) { if (COVER) COVER = null; else PICS.splice(+v, 1); redraw(); },
    place: function (v, b, e) { var x = COVER || PICS[+v]; if (!x.sq || !e.detail) return; var r = b.getBoundingClientRect(), kx = x.k / 200, ky = kx * x.r; x.x = Math.min(1 - kx, Math.max(kx, (e.clientX - r.left) / r.width)); x.y = Math.min(1 - ky, Math.max(ky, (e.clientY - r.top) / r.height)); var s = b.querySelector('.sq'); s.style.left = x.x * 100 + '%'; s.style.top = x.y * 100 + '%'; },
    noCover: function () { F.noimg = true; redraw(); },
    prev: function (v, b) { var p = $('prev'); p.classList.toggle('hidden'); p.innerHTML = LZ.md(F[v]); b.textContent = p.classList.contains('hidden') ? 'Voir l’aperçu' : 'Masquer l’aperçu'; },
    'new': function (v) { BACK = { m: v, F: F }; go({ v: 'pub', m: 'new', k: v }); },
    trans: async function (v, b) {
      var s = F.title || F.n_fr || F.n_en || LZ.LANGS.map(function (l) { return F['n_' + l]; }).filter(Boolean)[0]; if (!need(s, 'Écris d’abord un titre.')) return;
      b.disabled = true; b.textContent = 'Je traduis…'; var f = F, r = (await H.translate([s.trim()]))[0];
      if (f !== F) return; b.disabled = false; b.textContent = '✦ Traduire tout seul';
      if (!r) return msg('err', 'Les IA gratuites sont occupées. Réessaie dans une minute.');
      LZ.LANGS.forEach(function (l) { F['n_' + l] = r[l]; var e = $('f-n_' + l); if (e) e.value = r[l]; }); F.dirty = 1; msg('ok', 'Traduit. Relis, puis enregistre.');
    },

    sendPics: async function () {
      if (C.busy() || F.work) return; var g = place(), l = PICS.slice(), up = [], items = [], n = N(g); F.work = 1;
      try {
        for (var i = 0; i < l.length; i++) { info('Préparation de l’image ' + (i + 1) + ' / ' + l.length + '…'); var f = await file(l[i], (i + 1) + (slug(l[i].title) ? '-' + slug(l[i].title).slice(0, 24) : '')); up.push(f); items.push({ src: f.src, w: f.w, h: f.h, title: l[i].title.trim(), cap: l[i].cap.trim(), at: now() }); }
        var tr = await H.translate(items.map(function (x) { return x.title; }), info);
      } catch (e) { F.work = 0; return msg('err', C.fail(e)); }
      items.forEach(function (x, i) { if (tr[i]) x.names = tr[i]; if (!x.cap) delete x.cap; });
      F.work = 0;
      await change({ message: nm(n) + ' : ' + pl(items.length, 'image'), blobs: up, edit: function (d) { var n = LZ.node(d, g); n.items = items.concat(n.items); } }, pl(items.length, 'image publiée') + '.', function () { clearPics(); swap({ v: 'gal', g: g }); }, LZ.url(D, n));
    },
    sendPost: async function () {
      var a = { title: (F.title || '').trim(), sum: (F.sum || '').trim(), lang: F.lang, md: (F.md || '').trim(), at: now() }, g = place(), s;
      if (!need(a.title, 'Il manque le titre.') || !need(a.md, 'Il manque le texte.') || C.busy()) return;
      try { var c = await needCover(); } catch (e) { return msg('err', C.fail(e)); }
      if (c) { a.img = c.src; a.w = c.w; a.h = c.h; }
      await change({ message: 'Article : ' + a.title, blobs: c ? [c] : [], edit: function (d) { var n = LZ.node(d, g); s = a.slug = free(slug(a.title) || 'article-' + stamp(), n.items.map(function (x) { return x.slug; }).concat(takenIn(d))); n.items.unshift(a); } }, 'Article publié.', function () { done('articles'); swap({ v: 'item', g: g, id: s }); }, function () { return LZ.url(D, N(g)) + s + '/'; });
    },
    sendVid: async function () {
      var v = { id: yt(F.url), title: (F.title || '').trim(), short: !!F.short, at: now() }, g = place();
      if (!need(v.id, 'Ce lien YouTube n’est pas reconnu.') || !need(v.title, 'Il manque le titre.')) return;
      await change({ message: 'Vidéo : ' + v.title, edit: function (d) { var n = LZ.node(d, g); if (at(n, v.id) >= 0) throw C.say('Cette vidéo est déjà ici.'); n.items.unshift(v); } }, 'Vidéo publiée.', function () { done('videos'); vlast = ''; swap({ v: 'gal', g: g }); }, function () { return LZ.url(D, N(g)); });
    },
    sendLink: async function () {
      var v = { url: web(F.url), title: (F.title || '').trim(), note: (F.note || '').trim(), at: now() }, g = place();
      if (!need(v.url, 'Cette adresse n’est pas valable.') || !need(v.title, 'Il manque le titre.')) return;
      await change({ message: 'Lien : ' + v.title, edit: function (d) { var n = LZ.node(d, g); if (at(n, v.url) >= 0) throw C.say('Ce lien est déjà ici.'); n.items.unshift(v); } }, 'Lien publié.', function () { done('links'); swap({ v: 'gal', g: g }); }, function () { return LZ.url(D, N(g)); });
    },
    create: async function () {
      var name = (F.name || '').trim(), k = F.kind, p = k === 'hub' ? '' : F.in || '', s, text = (F.md || '').trim(), b = BACK;
      if (!need(name, 'Il manque le nom.') || (k === 'page' && !need(text, 'Il manque le texte.')) || F.work) return;
      F.work = 1; info('Traduction du nom…'); var tr = (await H.translate([name]))[0]; F.work = 0;
      await change({ message: 'Nouveau : ' + name, edit: function (d) { s = free(slug(name) || k, takenIn(d, p)); var n = { slug: s, parent: p, kind: k, names: tr || { en: name } }; if (k === 'page') n.md = text; else if (k !== 'hub') n.items = []; d.nodes.push(n); } }, '« ' + name + ' » créé' + (tr ? '.' : ' (pas encore traduit).'), function () {
        if (k === 'page' || k === 'hub') return swap({ v: 'node', g: s });
        ls('lz-in-' + k, s); var old = b && b.m === k ? b.F : null; BACK = null; swap({ v: 'pub', m: k }); if (old) { F = old; F.g = s; redraw(); }
      }, k === 'page' ? function () { return LZ.url(D, N(s)); } : null);
    },

    save: async function () {
      var k = N(R.g).kind, t = (F.title || '').trim(), c = null, nid;
      if (k !== 'images' && !need(t, 'Il manque le titre.')) return;
      if (k === 'links' && !need(web(F.url), 'Cette adresse n’est pas valable.')) return;
      if (k === 'articles') { if (!need(F.md.trim(), 'Il manque le texte.')) return; try { c = await needCover(); } catch (e) { return msg('err', C.fail(e)); } }
      await editItem(function (d, n, x) {
        x.title = t; nid = R.id;
        if (k === 'images') { var o = getNames(); x.cap = F.cap.trim(); if (!x.cap) delete x.cap; if (Object.keys(o).length) { if (!o.en) o.en = t; x.names = o; x.title = t || o.en; if (t && !LZ.LANGS.some(function (l) { return o[l] === t; })) delete x.names; } else delete x.names; }
        if (k === 'videos') x.short = !!F.short;
        if (k === 'links') { var u = web(F.url); if (u !== x.url && at(n, u) >= 0) throw C.say('Ce lien est déjà ici.'); nid = x.url = u; x.note = F.note.trim(); }
        if (k === 'articles') { x.sum = F.sum.trim(); x.lang = F.lang; x.md = F.md.trim(); var old = x.img; if (c) { x.img = c.src; x.w = c.w; x.h = c.h; } else if (F.noimg) { delete x.img; delete x.w; delete x.h; } if (old && old !== x.img) return drop(d, [old]); }
      }, 'Enregistré.', function () { COVER = null; swap({ v: 'item', g: R.g, id: nid }); }, c ? [c] : []);
    },
    swapPic: async function () {
      if (C.busy()) return; try { info('Préparation de l’image…'); var c = await file(COVER, slug(F.title).slice(0, 24)); } catch (e) { return msg('err', C.fail(e)); }
      await editItem(function (d, n, x) { var old = x.src; x.src = c.src; x.w = c.w; x.h = c.h; return drop(d, [old]); }, 'Image remplacée.', function () { COVER = null; swap({ v: 'item', g: R.g, id: c.src }); }, [c], 'Image remplacée');
    },
    pos: function (v) { editItem(function (d, n, x, k) { n.items.splice(k, 1); n.items.splice(+v, 0, x); }, 'Déplacé.'); },
    move: function () { var to = F.mv, i = R.id; if (!need(to, 'Choisis où la déplacer.')) return; editItem(function (d, n, x, k) { put(d, n, [x], to); i = id(n.kind, x); }, 'Déplacé dans ' + nm(N(to)) + '.', function () { swap({ v: 'item', g: to, id: i }); }); },
    del: function () { var g = R.g; editItem(function (d, n, x, k) { n.items.splice(k, 1); return drop(d, [x.src || x.img]); }, 'Supprimé.', function () { leave({ v: 'gal', g: g }); }, null, 'Supprimer : ' + nm(N(g))); },
    moveMany: function () { var g = R.g || of(R.t || 'images')[0].slug, to = F.mv, s = F.sel; if (!need(to, 'Choisis où les déplacer.')) return; change({ message: 'Déplacer vers ' + nm(N(to)), edit: function (d) { var n = LZ.node(d, g); put(d, n, n.items.filter(function (x) { return s[id(n.kind, x)]; }), to); } }, 'Déplacé.', function () { F.sel = null; redraw(); }); },
    delMany: function () { var g = R.g || of(R.t || 'images')[0].slug, s = F.sel; change({ message: 'Supprimer : ' + nm(N(g)), edit: function (d) { var n = LZ.node(d, g), out = n.items.filter(function (x) { return s[id(n.kind, x)]; }); n.items = n.items.filter(function (x) { return !s[id(n.kind, x)]; }); return drop(d, out.map(function (x) { return x.src || x.img; })); } }, 'Supprimé.', function () { F.sel = null; redraw(); }); },

    saveNode: function () {
      var g = R.g, o = getNames(), f = F; if (!need(Object.keys(o).length, 'Il faut au moins un nom.')) return;
      if (!o.en) o.en = o.fr || o[Object.keys(o)[0]];
      change({ message: 'Page : ' + (o.fr || o.en), edit: function (d) { var n = LZ.node(d, g); if (!n) throw C.say('Cette page n’existe plus.'); n.names = o; if (f.show) delete n.off; else n.off = true; if (n.kind === 'page') n.md = f.md.trim(); if (n.kind === 'images') { if (f.ai) n.ai = true; else delete n.ai; } } }, 'Enregistré.', function () { F = {}; draw(); });
    },
    delNode: function () { var g = R.g; change({ message: 'Supprimer la page : ' + nm(N(g)), edit: function (d) { var n = LZ.node(d, g); if (!n) return; if ((n.items || []).length || LZ.kids(d, g).length) throw C.say('Elle n’est plus vide. Recharge.'); d.nodes.splice(d.nodes.indexOf(n), 1); } }, 'Page supprimée.', function () { leave({ v: 'man', t: 'pages' }); }); },
    nup: function (v) { shift(v, -1); }, ndown: function (v) { shift(v, 1); },
    noff: function (v) { change({ message: (N(v).off ? 'Remettre : ' : 'Cacher : ') + nm(N(v)), edit: function (d) { var n = LZ.node(d, v); if (n.off) delete n.off; else n.off = true; } }, N(v).off ? 'Remise.' : 'Cachée.'); },
    saveWords: function () { var f = F; change({ message: 'Petits mots', edit: function (d) { Object.keys(d.words).forEach(function (k) { LZ.LANGS.forEach(function (l) { var v = (f['w_' + k + '_' + l] || '').trim(); if (v) d.words[k][l] = v; }); }); } }, 'Enregistré.', function () { F = {}; draw(); }); },
    rebuild: function () {   // even with nothing new, a commit makes GitHub publish again
      change({ message: 'Reconstruire le site', edit: function (d) { d.again = now(); } }, 'Site reconstruit.');
    },
    plain: function () { Object.keys(LZ.DESIGN).forEach(function (k) { F[k] = LZ.DESIGN[k]; }); F.dirty = 1; redraw(); info('Touche « Enregistrer le design » pour confirmer.'); },
    saveDesign: function () { var o = designNow(); change({ message: 'Design', edit: function (d) { d.design = o; } }, 'Design enregistré.', function () { F.dirty = 0; redraw(); }); },

    dir: function (v) { go({ v: 'files', d: v }); }, file: function (v) { go({ v: 'file', p: v }); }, nfile: function () { go({ v: 'file', neu: 1, d: R.d || '' }); },
    saveFile: function () {
      var p = R.neu ? clean(F.path) : R.p, t = F.body; if (!need(p && !/\/$/.test(p), 'Il manque le nom du fichier.') || !need(t != null, 'Le fichier n’est pas encore chargé.')) return;
      if (/\.(json|webmanifest)$/.test(p)) { try { JSON.parse(t); } catch (e) { return msg('err', 'Ce JSON a une erreur, rien n’a été enregistré : ' + e.message); } }
      if (R.neu && !need(!T.files[p], 'Ce fichier existe déjà.')) return;
      var o = {}; o[p] = t; change({ message: 'Fichier : ' + p, edit: function () { return o; } }, 'Enregistré.', function () { swap({ v: 'file', p: p }); });
    },
    mvFile: function () { var p = R.p, to = clean(F.mvp); if (!need(to && to !== p, 'Écris un nouveau nom.') || !need(!T.files[to], 'Ce nom est déjà pris.')) return; change({ message: 'Renommer : ' + p, edit: function (d, T) { var o = {}; o[p] = null; o[to] = { sha: T.files[p].sha }; d.nodes.forEach(function (n) { (n.items || []).forEach(function (x) { if (x.src === '/' + p) x.src = '/' + to; if (x.img === '/' + p) x.img = '/' + to; }); }); return o; } }, 'Renommé.', function () { swap({ v: 'file', p: to }); }); },
    delFile: function () { var p = R.p; change({ message: 'Supprimer : ' + p, edit: function (d) { if (!unused(d, '/' + p)) throw C.say('Cette image est sur le site. Supprime-la dans Modifier.'); var o = {}; o[p] = null; return o; } }, 'Supprimé.', function () { leave({ v: 'files', d: p.indexOf('/') > 0 ? p.replace(/\/[^\/]*$/, '') : '' }); }); },
    dl: async function () { try { var b = await C.bytes(T.files[R.p].sha), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([b])); a.download = R.p.split('/').pop(); a.click(); } catch (e) { msg('err', C.fail(e)); } },

    past: function (v) { go({ v: 'past', sha: v }); },
    undo: function () { var c = F.c; rewind(c.parents[0].sha, 'Annuler : ' + c.commit.message.split('\n')[0], [].concat.apply([], c.files.map(function (f) { return [f.filename, f.previous_filename].filter(Boolean); }))); },
    restore: function () { var c = F.c; rewind(c.sha, 'Remettre le site comme le ' + fdate(c.commit.author.date)); },
    setPass: async function () { if (!need((F.a || '').length >= 6, 'Au moins 6 caractères.') || !need(F.a === F.b, 'Les deux ne sont pas pareils.')) return; try { await C.rekey(F.a); F = {}; draw(); msg('ok', 'Mot de passe changé sur ce téléphone.'); } catch (e) { msg('err', 'Le mot de passe n’a pas pu être enregistré.'); } },
    setKey: function () { C.forget(); on = false; D = null; gate(); },

    // ---------- writing help ----------
    ai: function (v) { aiF = v; var t = $('f-' + v), s = t.value, a = t.selectionStart, b = t.selectionEnd; if (a === b) { a = s.lastIndexOf('\n\n', Math.max(0, a - 1)); a = a < 0 ? 0 : a + 2; b = s.indexOf('\n\n', a); if (b < 0) b = s.length; } aiP = { a: a, b: b, t: s.slice(a, b) }; aiTab = s.trim() ? 'fix' : 'write'; aiDraw(); },
    aiTab: function (v) { aiTab = v; aiDraw(); }, aiBack: function () { H.stop(); aiDraw(); },
    aiWrite: async function () {
      var idea = $('aiIdea').value.trim(); if (!idea) return $('aiIdea').focus(); ls('lz-idea', idea);
      var l = sheet.querySelector('[name=aiL]:checked').value, n = sheet.querySelector('[name=aiS]:checked').value, me = sheet;
      var sys = 'You write for a personal site. Plain, warm, human voice: concrete examples, varied sentences, no cliches, no long dashes. Never invent facts, numbers or quotes. Format, labels in English:\nTITLE: ...\nSUMMARY: one sentence\n(then the text; "## " before each heading)';
      aiWait('J’écris… compte une petite minute.');
      try {
        aiOut = await H.ask(sys, ('Write in ' + EN[l] + ', about ' + n + ' words. The idea:\n' + idea).slice(0, H.MAX - sys.length), 5000, function (s) { var m = /^\W*TITLE\W*?:\s*\**\s*(.+)\n+\W*SUMMARY\W*?:\s*\**\s*(.+)\n([\s\S]+)$/i.exec(s); return m && m[3].trim().length > 200 ? { title: m[1].replace(/^[#*"\s]+|[*"\s]+$/g, ''), sum: m[2].replace(/^[*\s]+|[*\s]+$/g, ''), md: m[3].replace(/^#\s+/gm, '## ').replace(/^\*\s+/gm, '- ').trim(), lang: l } : null; }, aiSt);
        if (sheet !== me) return;
        $('aiBox').innerHTML = '<div class="preview out"><h1 dir="auto">' + h(aiOut.title) + '</h1><p class="small" dir="auto">' + h(aiOut.sum) + '</p>' + LZ.md(aiOut.md) + '</div><button type="button" class="btn" data-a="aiUse">Utiliser ce texte</button><div class="two"><button type="button" class="btn2" data-a="aiBack">Un autre</button><button type="button" class="btn2" data-a="close">Laisser tomber</button></div>';
      } catch (e) { aiFail(e, me); }
    },
    aiUse: function () { var o = aiOut, had = (F[aiF] || '').trim(); if ('title' in F && !(F.title || '').trim()) F.title = o.title; if ('sum' in F && !(F.sum || '').trim()) F.sum = o.sum; if (F.lang && !had) F.lang = o.lang; F[aiF] = had ? had + '\n\n' + o.md : o.md; F.dirty = 1; ls('lz-idea', ''); closeSheet(); redraw(); keepDraft(); msg('ok', 'Texte ajouté. Relis-le avant de publier.'); },
    aiFix: async function (k) {
      var me = sheet; aiWait('Je retouche…');
      try { aiOut = await H.ask('You edit a text. Reply with the edited text only: no comment, no quotes. Keep the markup (##, >, -, **).', FIX[k][1] + '\n\n' + aiP.t, 3000, function (s) { return s || null; }, aiSt); if (sheet !== me) return; $('aiBox').innerHTML = '<blockquote dir="auto" class="pass">' + h(aiOut) + '</blockquote><button type="button" class="btn" data-a="aiPut">Remplacer dans mon texte</button><div class="two"><button type="button" class="btn2" data-a="aiBack">Essayer autre chose</button><button type="button" class="btn2" data-a="close">Garder le mien</button></div>'; }
      catch (e) { aiFail(e, me); }
    },
    aiPut: function () { var s = F[aiF]; if (s.slice(aiP.a, aiP.b) !== aiP.t) return; F[aiF] = s.slice(0, aiP.a) + aiOut + s.slice(aiP.b); F.dirty = 1; closeSheet(); redraw(); keepDraft(); msg('ok', 'Passage remplacé.'); }
  };
  function put(d, n, l, to) {   // move elements to another place of the same kind
    var o = LZ.node(d, to); if (!o) throw C.say('Cette catégorie n’existe plus.');
    l.forEach(function (x) { var i = id(n.kind, x); if (at(o, i) >= 0) { if (n.kind !== 'articles') throw C.say('« ' + (x.title || 'Image') + ' » y est déjà.'); x.slug = free(x.slug, o.items.map(function (y) { return y.slug; })); } });
    n.items = n.items.filter(function (x) { return l.indexOf(x) < 0; }); o.items = l.concat(o.items);
  }
  function shift(v, by) { change({ message: 'Ordre des pages', edit: function (d) { var n = LZ.node(d, v), s = LZ.kids(d, n.parent), o = s[s.indexOf(n) + by]; if (!o) return; var a = d.nodes.indexOf(n), b = d.nodes.indexOf(o); d.nodes[a] = o; d.nodes[b] = n; } }, 'Ordre changé.'); }
  async function rewind(to, m, only) {
    if (C.busy()) return; info('Je remets…');
    try { var s = await C.back(to, m, only); if (!s) { sure = null; redraw(); return info('C’est déjà comme ça.'); } follow(s); msg('ok', 'C’est fait. En ligne d’ici 1 à 2 minutes.'); D = null; swap({ v: 'hist' }); await reload(); } catch (e) { msg('err', C.fail(e)); }
  }
  function clean(p) { return String(p || '').trim().replace(/^\/+/, '').split('/').filter(function (x) { return x !== '..' && x !== '.'; }).join('/'); }
  function leave(r) { swap(r); }
  function redraw() { var y = scrollY; draw(); scrollTo(0, y); }

  var aiF, aiP, aiTab, aiOut, EN = { en: 'English', fr: 'French', es: 'Spanish', ar: 'Modern Standard Arabic', ru: 'Russian', zh: 'Simplified Chinese' };
  var FIX = { fix: ['Corriger les fautes', 'Correct spelling and grammar only. Change nothing else.'], nat: ['Rendre plus naturel', 'Rewrite so it sounds natural and personal, same meaning, same language.'], cut: ['Raccourcir', 'Make it about half as long, same meaning, same language.'] };
  LZ.LANGS.forEach(function (l) { FIX['t' + l] = ['→ ' + LN[l], 'Translate into ' + EN[l] + '.']; });
  function aiDraw() {
    function opt(n, o, c) { return '<div class="cats">' + o.map(function (x) { return '<label><input type="radio" name="' + n + '" value="' + x[0] + '"' + (x[0] === c ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join('') + '</div>'; }
    var w = aiTab === 'write', p = aiP.t;
    openSheet('<h2>M’aider à écrire</h2><div class="tabs"><button type="button" data-a="aiTab" data-v="write" class="' + (w ? 'on' : '') + '">Écrire un texte</button><button type="button" data-a="aiTab" data-v="fix" class="' + (w ? '' : 'on') + '">Retoucher un passage</button></div><div id="aiBox">' +
      (w ? '<label for="aiIdea">Ton idée</label><textarea id="aiIdea" dir="auto" maxlength="450" rows="4">' + h(ls('lz-idea')) + '</textarea><label>Langue</label>' + opt('aiL', LZ.LANGS.map(function (l) { return [l, LN[l]]; }), F.lang || 'en') + '<label class="sublabel">Longueur</label>' + opt('aiS', [['300', 'Court'], ['600', 'Moyen'], ['1100', 'Long']], '600') + '<button type="button" class="btn" data-a="aiWrite">Écrire</button>'
        : !p.trim() ? '<p class="sub">Sélectionne d’abord un passage dans ton texte, puis reviens ici.</p>' : p.length > 640 ? '<p class="sub">Ce passage est trop long (' + p.length + ' caractères, 640 au plus). Sélectionne une partie plus courte.</p>'
          : '<blockquote dir="auto" class="pass">' + h(p) + '</blockquote><div class="fixes">' + Object.keys(FIX).map(function (k) { return '<button type="button" class="btn2" data-a="aiFix" data-v="' + k + '">' + FIX[k][0] + '</button>'; }).join('') + '</div>') +
      '</div><p class="small" id="aiNote">Une IA gratuite écrit, sans compte. Relis toujours, elle peut se tromper.</p>');
  }
  function aiWait(t) { $('aiBox').innerHTML = '<div class="aiwait"><i></i><p id="aiSt">' + t + '</p><button type="button" class="link" data-a="aiBack">Arrêter</button></div>'; }
  function aiSt(t) { if ($('aiSt')) $('aiSt').textContent = t; }
  function aiFail(e, me) { if (e.name === 'AbortError' || sheet !== me) return; aiDraw(); $('aiNote').textContent = 'Les IA gratuites sont occupées. Réessaie dans une minute, ton idée est gardée.'; $('aiNote').className = 'small bad'; }

  // ---------- touches ----------
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-size]'); if (b) { var r = document.documentElement, n = Math.max(15, Math.min(25, Math.round(parseFloat(getComputedStyle(r).fontSize) + b.dataset.size * 1.5))); r.style.fontSize = n + 'px'; return ls('lz-size', String(n)); }
    b = e.target.closest('[data-top]'); if (b) return go({ v: b.dataset.top });
    b = e.target.closest('[data-a]'); if (!b || (C.busy() && b.dataset.a !== 'close')) return;
    if (ACT[b.dataset.a]) ACT[b.dataset.a](b.dataset.v, b, e);
  });
  $('backBtn').onclick = function () { history.back(); };
  $('plusBtn').onclick = function () {
    if (C.busy()) return info('Attends la fin de l’envoi.');
    openSheet('<h2>Publier</h2><div class="list">' + [['images', I.images, 'Des images', 'Dans une galerie'], ['articles', I.articles, 'Un article', 'Avec ou sans image'], ['videos', I.videos, 'Une vidéo', 'Avec son lien YouTube'], ['links', I.links, 'Un lien', 'Vers un autre site'], ['new', I.add, 'Une catégorie ou une page', 'Nouvelle, à toi de la remplir']].map(function (x) { return row('pub', x[0], x[1], x[2], x[3]); }).join('') + '</div>');
  };
  function keepDraft() { if (R.v === 'pub' && /^(articles|videos|links)$/.test(R.m)) ls('lz-draft-' + R.m, JSON.stringify({ title: F.title, sum: F.sum, md: F.md, lang: F.lang, url: F.url, note: F.note, short: F.short })); }
  document.addEventListener('input', function (e) {
    var t = e.target, f = t.dataset.f, v = t.type === 'checkbox' ? t.checked : t.value;
    if (t.id === 'hQ') { q = v; return find(); }
    if (t.dataset.pic) { var x = COVER || PICS[+t.dataset.v]; x[t.dataset.pic] = v; F.dirty = 1; if (t.type === 'checkbox') { ls('lz-' + t.dataset.pic, v ? '1' : '0'); redraw(); } return; }
    if (t.dataset.mv) { var m = t.dataset.mv, to = v === '/' ? '' : v; if (v) change({ message: 'Déplacer : ' + nm(N(m)), edit: function (d) { LZ.node(d, m).parent = to; } }, 'Déplacée.'); return; }
    if (!f) return; F[f] = v; if (f !== 'fq') F.dirty = 1;
    keepDraft();
    if (R.v === 'pub' && f === 'url' && R.m === 'videos') vcheck();
    if (R.v === 'pub' && f === 'name') addr();
    if (R.v === 'pub' && (f === 'kind' || f === 'in')) redraw();
    if (f === 'fq') { redraw(); var b = $('fQ'); b.focus(); b.setSelectionRange(v.length, v.length); }
    if (R.v === 'design') { if ($('v-' + f)) $('v-' + f).textContent = v; if (f === 'pg') AFTER.design(); else { var d = $('df').contentDocument, s = d && d.getElementById('cst'); if (s) s.textContent = LZ.design(designNow()); d.defaultView.dispatchEvent(new Event('resize')); } }
  });
  document.addEventListener('change', async function (e) {
    var k = e.target.dataset && e.target.dataset.file, l = e.target.files && [].slice.call(e.target.files); if (!k || !l.length) return; e.target.value = '';
    try {
      if (k === 'pics') { for (var i = 0; i < l.length; i++) PICS.push(await pick(l[i])); F.dirty = 1; redraw(); }
      if (k === 'cover' || k === 'cover1') { COVER = await pick(l[0], true); if (k === 'cover') COVER.bw = COVER.sq = false; F.dirty = 1; redraw(); }
      if (k === 'up' || k === 'rep') {
        var up = [], dir = R.d ? R.d + '/' : '';
        for (i = 0; i < l.length; i++) {
          var p = k === 'rep' ? R.p : dir + l[i].name.replace(/[^\w.\- ]+/g, '-'), ext = (/\.(\w+)$/.exec(p) || [])[1];
          if (k === 'up' && (D.built || []).indexOf(p) >= 0) throw C.say('« ' + p + ' » est une page faite par l’appli.');
          up.push({ path: p, b64: await plainBytes(l[i], ext) });
        }
        await change({ message: (k === 'rep' ? 'Remplacer : ' : 'Envoyer : ') + (up.length > 1 ? pl(up.length, 'fichier') : up[0].path), blobs: up }, k === 'rep' ? 'Remplacé.' : 'Envoyé.');
      }
    } catch (x) { msg('err', C.fail(x)); }
  });
  // photos lose the place and the date they carry; other files go as they are
  async function plainBytes(f, ext) {
    if (/^(jpe?g|png|webp)$/i.test(ext)) {
      var b = await createImageBitmap(f, { imageOrientation: 'from-image' }), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0);
      f = await new Promise(function (ok) { c.toBlob(ok, 'image/' + ext.toLowerCase().replace('jpg', 'jpeg'), .92); });
    }
    return C.b64(await f.arrayBuffer());
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  ['gesturestart', 'gesturechange'].forEach(function (n) { document.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });

  // ---------- installed app, network ----------
  var prompter = null;
  function alone() { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
  function install() { if (prompter) { var p = prompter; prompter = null; p.prompt(); return; } openSheet('<h2>Installer Lyzior</h2><p class="sub">Dans Chrome, touche les trois points en haut à droite, puis « Ajouter à l’écran d’accueil », puis « Installer ».</p>'); }
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); prompter = e; if (on && R.v === 'home' && !q) draw(); });
  addEventListener('appinstalled', function () { prompter = null; if (on && R.v === 'home') draw(); });
  function net() { $('offline').classList.toggle('hidden', navigator.onLine !== false); } addEventListener('online', function () { net(); if (on && !D) reload(); }); addEventListener('offline', net); net();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/manage/sw.js', { scope: '/manage/' }).catch(function () {});

  // ---------- entering ----------
  function show(i) { ['setup', 'login', 'publish'].forEach(function (s) { $(s).classList.toggle('hidden', s !== i); }); }
  function gate() { msg(); closeSheet(); show(C.has() ? 'login' : 'setup'); }
  function gmsg(i, t, k) { $(i).innerHTML = t ? '<p class="msg ' + (k || 'err') + '">' + h(t) + '</p>' : ''; }
  async function enter() {
    show('publish'); on = true; R = { v: 'home' }; F = {}; history.replaceState(R, '', '/manage/'); draw();
    last().then(function (r) { if (!r || live.sha) return; if (r.status !== 'completed') follow(r.head_sha); else { live.at = r.updated_at; dot(r.conclusion === 'failure' ? 'bad' : ''); } }).catch(function () {});
    await reload();
    var g = WANT; WANT = ''; if (/^(images|articles|videos|links)$/.test(g)) ACT.pub(g); if (g === 'man') go({ v: 'man' }); if (g === 'shared') shared();
  }
  var WANT = new URLSearchParams(location.search).get('go') || '';
  async function shared() {
    try {
      var c = await caches.open('lz-share'), m = await (await c.match('/manage/shared/meta')).json(), t = [m.title, m.text, m.url].filter(Boolean).join('\n'), u = /https?:\/\/\S+/.exec(t), l = [];
      for (var i = 0; i < m.n; i++) l.push(await (await c.match('/manage/shared/' + i)).blob());
      await caches.delete('lz-share');
      if (l.length) { for (i = 0; i < l.length; i++) PICS.push(await pick(new File([l[i]], 'image', { type: l[i].type }))); ACT.pub('images'); msg('ok', pl(l.length, 'image reçue') + '.'); }
      else if (u && yt(u[0])) { ls('lz-draft-videos', JSON.stringify({ url: u[0] })); ACT.pub('videos'); }
      else if (u && t.replace(u[0], '').trim().length < 160) { ls('lz-draft-links', JSON.stringify({ url: u[0], title: t.replace(/https?:\/\/\S+/g, '').trim().split('\n')[0] || '' })); ACT.pub('links'); }
      else if (t) { var a = draft('articles'); a.md = (a.md ? a.md + '\n\n' : '') + (m.text || t); ls('lz-draft-articles', JSON.stringify(a)); ACT.pub('articles'); }
    } catch (e) { msg('err', 'Ce partage n’a pas pu être lu. Réessaie.'); }
  }
  $('setupForm').onsubmit = async function (e) {
    e.preventDefault(); var t = $('token').value.trim(), a = $('p1').value;
    if (!t) return gmsg('setupMsg', 'Colle ta clé GitHub.'); if (a.length < 6) return gmsg('setupMsg', 'Le mot de passe doit avoir au moins 6 caractères.'); if (a !== $('p2').value) return gmsg('setupMsg', 'Les deux mots de passe ne sont pas pareils.');
    gmsg('setupMsg', 'Vérification…', 'info');
    try { await C.first(t, a); $('token').value = $('p1').value = $('p2').value = ''; gmsg('setupMsg'); enter(); } catch (x) { gmsg('setupMsg', x.status === 401 ? 'Cette clé n’est pas bonne. Copie-la de nouveau en entier.' : x.net ? 'Pas de réseau. Réessaie.' : C.fail(x)); }
  };
  $('loginForm').onsubmit = async function (e) { e.preventDefault(); gmsg('loginMsg', 'Ouverture…', 'info'); try { await C.open($('pass').value); $('pass').value = ''; gmsg('loginMsg'); enter(); } catch (x) { gmsg('loginMsg', 'Mot de passe incorrect.'); } };
  var twice = false; $('resetBtn').onclick = function () { if (!twice) { twice = true; this.textContent = 'Il te faudra une nouvelle clé GitHub. Touche encore pour confirmer.'; return; } twice = false; C.forget(); gate(); };
  gate();
})();
