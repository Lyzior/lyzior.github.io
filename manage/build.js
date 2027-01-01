/* Lyzior: makes every page of the site from data/site.json.
   Runs in the Manage app at each change, and by hand with: node manage/build.js
   LZ.build(data, ver) -> { path: text }   (ver(path) gives the version of a fixed file) */
(function (root) {
  'use strict';
  var LANGS = ['en', 'fr', 'es', 'ar', 'ru', 'zh'];
  var ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill='%23fff' d='M0 0h14v32H0z'/%3E%3Cpath d='M18 0h14v32H18z'/%3E%3Cpath fill='%23e30613' d='M14 0h4v32h-4z'/%3E%3C/svg%3E";
  var DESIGN = { red: '#e30613', light: '#ffffff', dark: '#000000', font: 'Inter Tight', size: 19, weight: 750, edge: 6, cols: 4, square: true, extra: '' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function js(v) { return JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' '); }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(16); }

  // small text format -> HTML: empty line = paragraph, ## title, > quote, - list, **bold**, *italic*, [text](link)
  function inline(t) {
    return t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/(?!\/))[^\s)]*)\)/g, function (m, txt, url) {
        return '<a href="' + url + '"' + (url.charAt(0) === '/' ? '' : ' target="_blank" rel="noopener"') + '>' + txt + '</a>';
      });
  }
  function md(src) {
    src = String(src || '').replace(/\r/g, '').replace(/^#{2,3}[ \t]+.*$/gm, '\n$&\n');
    return esc(src).split(/\n\s*\n/).map(function (b) {
      b = b.replace(/^\n+|\s+$/g, ''); if (!b) return '';
      var l = b.split('\n'), m = /^(#{2,3})\s+(.*)$/.exec(b);
      if (m && l.length === 1) return '<h' + m[1].length + ' dir="auto">' + inline(m[2]) + '</h' + m[1].length + '>';
      if (l.every(function (x) { return /^\s*[-•]\s+/.test(x); })) return '<ul>' + l.map(function (x) { return '<li dir="auto">' + inline(x.replace(/^\s*[-•]\s+/, '')) + '</li>'; }).join('') + '</ul>';
      if (l.every(function (x) { return /^&gt;\s?/.test(x); })) return '<blockquote dir="auto">' + l.map(function (x) { return inline(x.replace(/^&gt;\s?/, '')); }).join('<br>') + '</blockquote>';
      return '<p dir="auto">' + l.map(inline).join('<br>') + '</p>';
    }).filter(Boolean).join('\n');
  }

  // ---------- the tree of places ----------
  function node(d, slug) { for (var i = 0; i < d.nodes.length; i++) if (d.nodes[i].slug === slug) return d.nodes[i]; return null; }
  function kids(d, slug) { return d.nodes.filter(function (n) { return n.parent === slug; }); }
  function url(d, n) { return (n.parent ? url(d, node(d, n.parent)) : '/') + n.slug + '/'; }
  // a place shows on the site when it is not hidden and has something in it
  function full(d, n) {
    if (n.off) return false;
    return n.kind === 'hub' ? kids(d, n.slug).some(function (k) { return full(d, k); }) : n.kind === 'page' ? !!(n.md || '').trim() : n.items.length > 0;
  }
  function shown(d, n) { return full(d, n) && (!n.parent || shown(d, node(d, n.parent))); }
  function name(n, l) { return (n.names && (n.names[l || 'en'] || n.names.en)) || n.slug; }
  function day(at) { return String(at || '').slice(0, 10).replace(/-/g, '.'); }

  // ---------- one page ----------
  // p: { path, title, t (key of the title), body class, nav, sections, names, dialog, long }
  function page(d, ver, p) {
    var css = ver('site.css'), N = { time: d.words.time, day: d.words.day }, custom = hash(design(d.design));
    Object.keys(p.names || {}).forEach(function (k) { N[k] = p.names[k]; });
    var full = p.title === 'Lyzior' ? 'Lyzior' : p.title + ', Lyzior';
    return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">\n' +
      '<title>' + esc(full) + '</title>\n<meta name="description" content="' + esc(p.about || full) + '">\n<meta name="theme-color" content="' + esc(d.design.light || DESIGN.light) + '">\n' +
      '<link rel="icon" href="' + ICON + '">\n<link rel="preload" href="/fonts/latin.woff2" as="font" type="font/woff2" crossorigin>\n' +
      '<link rel="stylesheet" href="/site.css?v=' + css + '">\n<link rel="stylesheet" href="/custom.css?v=' + custom + '">\n</head>\n' +
      '<body' + (p.cls ? ' class="' + p.cls + '"' : '') + '>\n' + (p.open ? '<script src="/splash.js?v=' + ver('splash.js') + '" data-text="' + esc(d.words.splash && d.words.splash.en) + '"></script>\n' : '') + '<div class="day"></div>\n<div class="night"></div>\n<div class="sheet">\n  <header>\n' +
      '    <div class="state"><nav>' + p.nav.join('<br>') + '</nav></div>\n    <ul class="langs" id="langs"></ul>\n  </header>\n' +
      '  <main><h1 id="mark"' + (p.long ? ' class="long" dir="auto"' : '') + (p.t ? ' data-t="' + esc(p.t) + '"' : '') + (p.e ? ' data-e="' + esc(p.e) + '"' : '') + '>' + esc(p.title) + '</h1></main>\n</div>\n' +
      '<div class="edge" id="edge" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="1439" aria-valuenow="0" aria-label="Time of day"><span class="hour"><bdi data-t="time" data-e="word:time">' + esc(d.words.time.en) + '</bdi> <span id="hour">00:00</span></span></div>\n' +
      (p.sections || '') + (p.dialog ? dialog(d, p.dialog, N) : '') +
      '<script>var NAMES=' + js(N) + '</script>\n' +
      (p.dialog ? '<script src="/gallery.js?v=' + ver('gallery.js') + '"></script>\n' : '') +
      '<script src="/site.js?v=' + ver('site.js') + '"></script>\n</body>\n</html>\n';
  }
  function dialog(d, kind, N) {
    ['prev', 'next', 'shut'].forEach(function (k) { N[k] = d.words[k]; });
    var b = function (id, s) { return '<button type="button" id="' + id + '" data-l="' + id + '" aria-label="' + esc(d.words[id].en) + '">' + s + '</button>'; };
    return '<dialog id="view" dir="ltr">' + (kind === 'video' ? '<iframe id="clip" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>' : '<img id="big" alt="">') +
      '<div id="cap"></div><div class="keys">' + b('prev', '←') + b('next', '→') + b('shut', '×') + '</div></dialog>\n';
  }
  function link(d, n) { return '<a href="' + esc(url(d, n)) + '" data-t="n:' + esc(n.slug) + '" data-e="node:' + esc(n.slug) + '">' + esc(name(n)) + '</a>'; }
  function two(i) { return (i < 9 ? '0' : '') + (i + 1); }

  function build(d, ver) {
    var out = {}, top = kids(d, '').filter(function (n) { return shown(d, n); });
    var all = {};
    d.nodes.forEach(function (n) { all['n:' + n.slug] = n.names; });
    function put(path, p) {
      p.names = p.names || {};
      // only the names this page uses
      var used = (p.nav.join('') + (p.sections || '')).match(/data-t="n:[^"]+"/g) || [];
      used.forEach(function (x) { var k = x.slice(8, -1); p.names[k] = all[k]; });
      if (p.t && all[p.t]) p.names[p.t] = all[p.t];
      out[path] = page(d, ver, p);
    }
    function rows(list) { return '<ol class="rows">' + list.join('') + '</ol>\n'; }
    function places(list) { return rows(list.map(function (n, i) { return '<li><b>' + two(i) + '</b> ' + link(d, n) + '</li>'; })); }
    // few places: in the corner; many: a numbered list, and the page scrolls
    function hub(path, title, list, back, t, e) {
      var many = list.length > 3;
      put(path, { title: title, t: t, e: e, cls: many ? 'roll' : '', open: path === 'index.html', nav: back.concat(many ? [] : list.map(function (n) { return link(d, n); })), sections: many ? places(list) : '' });
    }
    hub('index.html', 'Lyzior', top, [], '', '');

    d.nodes.forEach(function (n) {
      if (!shown(d, n)) return;
      var path = url(d, n).slice(1) + 'index.html', up = n.parent ? node(d, n.parent) : null, t = 'n:' + n.slug, e = 'node:' + n.slug;
      var back = [up ? link(d, up) : '<a href="/">Lyzior</a>'];
      if (n.kind === 'hub') return hub(path, name(n), kids(d, n.slug).filter(function (k) { return shown(d, k); }), back, t, e);
      var p = { title: name(n), t: t, e: e, cls: 'roll', nav: back, names: {} };
      if (n.kind === 'page') {
        p.long = true;
        p.sections = '<article class="text" data-e="' + esc(e) + '">\n' + md(n.md) + '\n</article>\n';
      }
      if (n.kind === 'images') {
        p.dialog = 'image';
        p.sections = '<section class="wall" id="wall" dir="ltr">\n' + n.items.map(function (x, i) {
          var k = 'i' + i, title = x.title || '';
          if (x.names) p.names[k] = x.names;
          return '  <figure><button class="shot" type="button" data-e="item:' + esc(n.slug + ':' + x.src) + '"><img src="' + esc(x.src) + '" width="' + (x.w || 1024) + '" height="' + (x.h || 1024) + '" alt="' + esc(title) + '"' + (x.names ? ' data-t="' + k + '"' : '') + ' loading="' + (i ? 'lazy' : 'eager') + '"></button>' +
            '<figcaption><b>' + two(i) + '</b> <bdi' + (x.names ? ' data-t="' + k + '"' : '') + '>' + esc(title) + '</bdi>' + (x.cap ? '<small dir="auto">' + esc(x.cap) + '</small>' : '') + '</figcaption></figure>\n';
        }).join('') + '</section>\n';
        if (n.ai) { p.names.made = d.words.made; p.sections += '<p class="made" data-t="made" data-e="word:made">' + esc(d.words.made.en) + '</p>\n'; }
      }
      if (n.kind === 'videos') {
        p.dialog = 'video';
        p.sections = '<section class="wall reel" id="wall" dir="ltr">\n' + n.items.map(function (x, i) {
          return '  <figure' + (x.short ? ' class="tall"' : '') + '><button class="shot" type="button" data-clip="' + esc(x.id) + '" data-e="item:' + esc(n.slug + ':' + x.id) + '"><img src="https://i.ytimg.com/vi/' + esc(x.id) + '/hqdefault.jpg" width="480" height="360" alt="' + esc(x.title) + '" loading="lazy"></button>' +
            '<figcaption><b>' + two(i) + '</b> <bdi>' + esc(x.title) + '</bdi></figcaption></figure>\n';
        }).join('') + '</section>\n';
      }
      if (n.kind === 'links') {
        p.sections = rows(n.items.filter(function (x) { return /^https?:\/\//i.test(x.url); }).map(function (x, i) {
          return '<li><b>' + two(i) + '</b> <a href="' + esc(x.url) + '" target="_blank" rel="noopener" data-e="item:' + esc(n.slug + ':' + x.url) + '"><bdi>' + esc(x.title) + '</bdi></a><small dir="auto">' + esc((x.note ? x.note + ' · ' : '') + x.url.replace(/^https?:\/\/(www\.)?/i, '').split(/[\/?#]/)[0]) + '</small></li>';
        }));
      }
      if (n.kind === 'articles') {
        p.sections = rows(n.items.map(function (x, i) {
          return '<li><b>' + two(i) + '</b> <a href="' + esc(url(d, n) + x.slug) + '/" data-e="item:' + esc(n.slug + ':' + x.slug) + '"><bdi lang="' + esc(x.lang) + '">' + esc(x.title) + '</bdi></a><small dir="auto">' + esc(day(x.at) + (x.sum ? ' · ' + x.sum : '')) + '</small></li>';
        }));
        n.items.forEach(function (x) {
          var q = 'item:' + n.slug + ':' + x.slug;
          put(url(d, n).slice(1) + x.slug + '/index.html', { title: x.title, about: x.sum, long: true, cls: 'roll', e: q, nav: [link(d, n)],
            sections: (x.img ? '<figure class="cover"><img src="' + esc(x.img) + '" alt="" width="' + (x.w || 1200) + '" height="' + (x.h || 800) + '"></figure>\n' : '') +
              '<article class="text" lang="' + esc(x.lang) + '" dir="' + (x.lang === 'ar' ? 'rtl' : 'ltr') + '" data-e="' + esc(q) + '">\n<p class="date">' + esc(day(x.at)) + '</p>\n' + md(x.md) + '\n</article>\n' });
        });
      }
      put(path, p);
    });
    out['custom.css'] = design(d.design);
    return out;
  }

  // ---------- design ----------
  function design(o) {
    var g = {}, c = '/* Made by Manage, Design. Loaded after site.css on every page. */\n';
    Object.keys(DESIGN).forEach(function (k) { g[k] = o && o[k] != null ? o[k] : DESIGN[k]; });
    if (g.font !== DESIGN.font) c += '@import url("https://fonts.googleapis.com/css2?family=' + g.font.replace(/ /g, '+') + ':wght@400..700&display=swap");\n';
    if (g.red !== DESIGN.red) c += ':root{--red:' + g.red + '}\n';
    if (g.light !== DESIGN.light) c += 'body,.day{background:' + g.light + '}\n';
    if (g.dark !== DESIGN.dark) c += '.night{background:' + g.dark + '}\n';
    if (g.font !== DESIGN.font) c += 'body{font-family:"' + g.font + '","Helvetica Neue",Helvetica,Arial,"Noto Sans Arabic","PingFang SC","Noto Sans SC",sans-serif}\n';
    if (+g.size !== DESIGN.size) c += 'body{font-size:' + (+g.size) + 'px}\n.text{font-size:' + (+g.size + 3) + 'px}\n.wall figcaption{font-size:' + (+g.size + 1) + 'px}\n';
    if (+g.weight !== DESIGN.weight) c += 'h1{font-weight:' + (+g.weight) + '}\n';
    if (+g.edge !== DESIGN.edge) c += '.edge::before{width:' + (+g.edge) + 'px;left:' + (24 - g.edge / 2) + 'px}\n';
    if (+g.cols !== DESIGN.cols) c += '@media (min-width:901px){.wall:not(.reel){grid-template-columns:repeat(' + (+g.cols) + ',1fr)}.wall:not(.reel) figure:nth-child(n):nth-child(n):nth-child(n):nth-child(n){grid-column:auto;grid-row:auto}}\n';
    if (!g.square) c += '.wall:not(.reel) .shot img{aspect-ratio:auto}\n';
    return c + (g.extra ? g.extra + '\n' : '');
  }

  var LZ = { LANGS: LANGS, DESIGN: DESIGN, esc: esc, md: md, node: node, kids: kids, url: url, shown: shown, name: name, build: build, design: design };
  root.LZ = LZ;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = LZ;
    if (require.main === module) {
      var fs = require('fs'), pt = require('path'), base = pt.join(__dirname, '..'), at = function (p) { return pt.join(base, p); };
      var sha = function (p) { var b = fs.readFileSync(at(p)); return require('crypto').createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex').slice(0, 7); };
      var d = JSON.parse(fs.readFileSync(at('data/site.json'), 'utf8')), o = build(d, sha);
      (d.built || []).forEach(function (p) { if (!o[p] && fs.existsSync(at(p))) fs.unlinkSync(at(p)); });
      Object.keys(o).forEach(function (p) { fs.mkdirSync(pt.dirname(at(p)), { recursive: true }); fs.writeFileSync(at(p), o[p]); });
      d.built = Object.keys(o).sort();
      fs.writeFileSync(at('data/site.json'), JSON.stringify(d, null, 1) + '\n');
      console.log(d.built.length + ' files');
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
