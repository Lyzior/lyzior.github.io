/* Lyzior, Manage: free AIs (OVHcloud AI Endpoints, no key, no account) to write, rework and translate.
   1000 characters at most per request, a few requests a minute per AI: when one is busy, the next is asked. */
(function () {
  'use strict';
  var URL0 = 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1', MAX = 960, ids = null, ctl = null;
  var KNOWN = ['Meta-Llama-3_3-70B-Instruct', 'gpt-oss-120b', 'Mistral-Small-3.2-24B-Instruct-2506'];
  var BEST = [/llama-?3.?3.*70|llama-4/i, /gpt-oss-120/i, /mistral/i, /qwen/i, /gemma/i];
  function rank(x) { for (var i = 0; i < BEST.length; i++) if (BEST[i].test(x)) return i; return 99; }
  async function models() {
    if (ids) return ids;
    try {
      var j = await (await fetch(URL0 + '/models', { signal: AbortSignal.timeout(15000) })).json();
      var l = j.data.filter(function (m) { return !(m.max_completion_tokens <= 0); }).map(function (m) { return m.id; })
        .filter(function (x) { return !/guard|embed|bge|translat|summari|tts|whisper|ocr|coder|image|diffusion|vl-|-vl/i.test(x); });
      if (l.length) return ids = l.sort(function (a, b) { return rank(a) - rank(b); });
    } catch (e) {}
    return KNOWN;
  }
  function clean(s) { return String(s || '').replace(/<think>[\s\S]*?<\/think>/g, '').replace(/^[\s\S]*<\/think>/, '').replace(/^```\w*\n|\n```\s*$/g, '').replace(/\s+[—–]\s+/g, ', ').trim(); }
  async function ask(sys, user, tokens, parse, status, max) {
    var me = ctl = new AbortController(), list = await models(), end = Date.now() + (max || 240000);
    for (var i = 0; i < list.length && Date.now() < end; i++) {
      var think = /gpt-oss|qwen3|deepseek|nemotron/i.test(list[i]);
      for (var n = 0; n < (think ? 2 : 1); n++) {
        if (me.signal.aborted) throw new DOMException('stop', 'AbortError');
        if (i && status) status('Une IA est occupée, j’essaie la suivante…');
        var body = { model: list[i], temperature: .6, max_tokens: tokens, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] };
        if (think && !n) body.reasoning_effort = 'low';
        var one = new AbortController(), t = setTimeout(function () { one.abort(); }, Math.min(75000, end - Date.now())), stop = function () { one.abort(); };
        me.signal.addEventListener('abort', stop);
        try {
          var r = await fetch(URL0 + '/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: one.signal });
          if (!r.ok) { if ((r.status === 400 || r.status === 422) && think && !n) continue; break; }
          var v = parse(clean((await r.json()).choices[0].message.content));
          if (v) return v;
          break;
        } catch (e) { break; } finally { clearTimeout(t); me.signal.removeEventListener('abort', stop); }
      }
    }
    if (me.signal.aborted) throw new DOMException('stop', 'AbortError');
    throw new Error('busy');
  }

  // titles -> [{en, fr, es, ar, ru, zh}] ; null where it did not work (the title then stays as typed)
  async function translate(titles, status) {
    var out = titles.map(function () { return null; }), todo = titles.map(function (t, i) { return [i, t]; }).filter(function (x) { return x[1]; });
    var sys = 'You translate short titles of a humorous art site. Keep the humour and invented words. For each title give en, fr, es, ar, ru, zh, and "src": the code of its original language. Reply with a JSON array only, one object per title, same order.';
    while (todo.length) {
      var part = []; while (todo.length && part.length < 6 && JSON.stringify(part.map(function (x) { return x[1]; })).length + todo[0][1].length < MAX - sys.length - 20) part.push(todo.shift());
      if (!part.length) { todo.shift(); continue; }
      if (status) status('Traduction des titres…');
      try {
        var v = await ask(sys, JSON.stringify(part.map(function (x) { return x[1]; })), 2500, function (s) {
          var m = /\[[\s\S]*\]/.exec(s), a; try { a = JSON.parse(m[0]); } catch (e) { return null; }
          return a.length === part.length && a.every(function (o) { return LZ.LANGS.every(function (l) { return typeof o[l] === 'string' && o[l].trim(); }); }) ? a : null;
        }, null, 60000);
        v.forEach(function (o, k) {
          var n = {}; LZ.LANGS.forEach(function (l) { n[l] = o[l].trim().slice(0, 120); });
          if (LZ.LANGS.indexOf(o.src) >= 0) n[o.src] = part[k][1];   // the words typed are never changed
          out[part[k][0]] = n;
        });
      } catch (e) {}
    }
    return out;
  }
  window.LZH = { ask: ask, translate: translate, MAX: MAX, stop: function () { if (ctl) ctl.abort(); } };
})();
