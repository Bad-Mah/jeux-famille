// Code famille : range un paquet chiffré par famille. Le service ne connaît ni le code, ni les surnoms, ni les scores.
const ORIGINS = ['https://bad-mah.github.io'];
const MAX = 600000, MAX_FAMILLES = 300, OUBLI = 730 * 864e5;
export default {
  async fetch(req, env) {
    const o = req.headers.get('Origin') || '', ok = ORIGINS.includes(o) || (env.TEST_ORIGIN && o === env.TEST_ORIGIN);
    const H = { 'Access-Control-Allow-Origin': ok ? o : ORIGINS[0], 'Access-Control-Allow-Methods': 'GET,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'content-type,x-rev', 'Access-Control-Expose-Headers': 'x-rev', 'Access-Control-Max-Age': '86400', Vary: 'Origin', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
    const rep = (s, b = null, h = {}) => new Response(b, { status: s, headers: { ...H, ...h } });
    if (req.method === 'OPTIONS') return rep(204);
    if (!ok) return rep(403);
    const m = new URL(req.url).pathname.match(/^\/f\/([0-9a-f]{32})$/);
    if (!m) return rep(404);
    const id = m[1];
    if (env.LIMITE) { const { success } = await env.LIMITE.limit({ key: req.headers.get('CF-Connecting-IP') || 'x' }); if (!success) return rep(429); }
    try {
      if (req.method === 'GET') {
        const r = await env.DB.prepare('SELECT rev,data FROM familles WHERE id=?').bind(id).first();
        return r ? rep(200, r.data, { 'x-rev': String(r.rev), 'content-type': 'text/plain' }) : rep(404);
      }
      if (req.method === 'PUT') {
        const rev = Number(req.headers.get('x-rev')), now = Date.now();
        if (!Number.isInteger(rev) || rev < 0) return rep(400);
        if (Number(req.headers.get('content-length') || 0) > MAX) return rep(413);
        const data = await req.text();
        if (data.length > MAX) return rep(413);
        if (!/^[01][A-Za-z0-9+/=]{40,}$/.test(data)) return rep(400);
        if (rev === 0) {
          await env.DB.prepare('DELETE FROM familles WHERE vu<?').bind(now - OUBLI).run();
          const r = await env.DB.prepare('INSERT INTO familles(id,rev,data,vu) SELECT ?1,1,?2,?3 WHERE (SELECT COUNT(*) FROM familles)<?4 ON CONFLICT(id) DO NOTHING').bind(id, data, now, MAX_FAMILLES).run();
          if (r.meta.changes) return rep(200, null, { 'x-rev': '1' });
          return rep(await env.DB.prepare('SELECT 1 FROM familles WHERE id=?').bind(id).first() ? 409 : 507);
        }
        // écrit seulement si personne n'a écrit entre-temps ; sinon l'appareil relit et fusionne
        const r = await env.DB.prepare('UPDATE familles SET rev=rev+1,data=?2,vu=?3 WHERE id=?1 AND rev=?4').bind(id, data, now, rev).run();
        return r.meta.changes ? rep(200, null, { 'x-rev': String(rev + 1) }) : rep(409);
      }
      if (req.method === 'DELETE') { await env.DB.prepare('DELETE FROM familles WHERE id=?').bind(id).run(); return rep(204); }
      return rep(405);
    } catch (e) { return rep(500); }
  }
};
