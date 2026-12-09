// Firebase-Ersatz mit echter Regel-Auswertung (database.rules.json): .read/.write kaskadierend, .validate je geschriebenem Knoten
// samt Vorfahren, $-Platzhalter, $other, Mehrfach-Updates (PATCH), Server-Zeitstempel. Null-Arithmetik = Fehler = abgelehnt.
const http = require('http'), url = require('url'), fs = require('fs');
const RULES_FILE = process.env.RULES || '/home/user/merge/database.rules.json';
let RULES = JSON.parse(fs.readFileSync(RULES_FILE, 'utf8')).rules;
let rules = true, walletRules = true, clockSkew = 0;
let db = {}; const streams = new Set(); let n = 0; const log = [];
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,PUT,PATCH,POST,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
// Wie Firebase: Schluessel in der Antwort sortiert (nicht in Schreib-Reihenfolge) – wichtig, sonst fallen Reihenfolge-Fehler im Spiel nicht auf
const sortKeys = v => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sortKeys(v[k])])) : Array.isArray(v) ? v.map(sortKeys) : v);
const send = (res, code, obj) => { res.writeHead(code, Object.assign({ 'Content-Type': 'application/json' }, cors)); res.end(JSON.stringify(sortKeys(obj))); };
const sendRaw = (res, code, obj) => { res.writeHead(code, Object.assign({ 'Content-Type': 'application/json' }, cors)); res.end(JSON.stringify(obj)); };   // Echo eines Schreibvorgangs: Reihenfolge wie geschrieben
const body = req => new Promise(r => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(d)); });
const parts = p => String(p).split('/').filter(Boolean);
const clone = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const getAt = (tree, a) => a.reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), tree);
const prune = v => { if (v && typeof v === 'object') { Object.keys(v).forEach(k => { v[k] = prune(v[k]); if (v[k] === null || v[k] === undefined) delete v[k]; }); return Object.keys(v).length ? v : null; } return v === undefined ? null : v; };
const setAt = (tree, a, v) => { if (!a.length) return prune(clone(v)); tree = tree && typeof tree === 'object' ? tree : {}; let o = tree; a.slice(0, -1).forEach(k => { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }); o[a[a.length - 1]] = clone(v); return prune(tree) || {}; };
const now = () => Date.now() + clockSkew;
const sv = (v, t) => { if (v && typeof v === 'object') { if (v['.sv'] === 'timestamp') return t; const o = Array.isArray(v) ? [] : {}; Object.keys(v).forEach(k => { o[k] = sv(v[k], t); }); return o; } return v; };
/* ---- Snapshots ---- */
const NULLV = { valueOf() { throw new Error('null'); }, toString() { throw new Error('null'); } };
class Snap {
  constructor(tree, a) { this.tree = tree; this.a = a; }
  raw() { const v = getAt(this.tree, this.a); return v === undefined ? null : v; }
  child(p) { if (p === NULLV || p === null || p === undefined) throw new Error('child(null)'); return new Snap(this.tree, this.a.concat(parts(String(p)))); }
  parent() { return new Snap(this.tree, this.a.slice(0, -1)); }
  val() { const v = this.raw(); return v === null ? NULLV : v; }
  exists() { return this.raw() !== null; }
  isNumber() { return typeof this.raw() === 'number'; }
  isString() { return typeof this.raw() === 'string'; }
  isBoolean() { return typeof this.raw() === 'boolean'; }
  hasChildren(ks) { const v = this.raw(); if (!v || typeof v !== 'object') return false; return !ks || ks.every(k => v[k] !== undefined && v[k] !== null); }
}
String.prototype.matches = function (re) { return re.test(String(this)); };
const fnCache = {};
function evalRule(expr, ctx) {
  if (expr === true || expr === false) return expr;
  let f = fnCache[expr];
  if (!f) f = fnCache[expr] = new Function('data', 'newData', 'root', 'auth', 'now', '$v', 'with ($v) { return (' + expr + '); }');
  try { const r = f(ctx.data, ctx.newData, ctx.root, ctx.auth, ctx.now, ctx.vars); return r === true; } catch (e) { return false; }
}
/* Regelknoten für einen Pfad (mit Platzhaltern) */
function ruleAt(a) {
  let r = RULES, vars = {}; const chain = [{ r, vars: {}, a: [] }];
  for (let i = 0; i < a.length; i++) {
    if (!r) { chain.push({ r: null, vars: Object.assign({}, vars), a: a.slice(0, i + 1) }); continue; }
    const k = a[i]; let next = r[k];
    if (next === undefined) { const w = Object.keys(r).find(x => x[0] === '$' && x !== '$other'); if (w) { next = r[w]; vars = Object.assign({}, vars, { [w]: k }); } else if (r.$other) next = r.$other; }
    r = next || null;
    chain.push({ r, vars: Object.assign({}, vars), a: a.slice(0, i + 1) });
  }
  return chain;
}
function canWrite(a, oldRoot, newRoot, auth, t) {
  return ruleAt(a).some(c => c.r && c.r['.write'] !== undefined && evalRule(c.r['.write'], { data: new Snap(oldRoot, c.a), newData: new Snap(newRoot, c.a), root: new Snap(oldRoot, []), auth, now: t, vars: c.vars }));
}
function canRead(a, auth, t) {
  return ruleAt(a).some(c => c.r && c.r['.read'] !== undefined && evalRule(c.r['.read'], { data: new Snap(db, c.a), newData: new Snap(db, c.a), root: new Snap(db, []), auth, now: t, vars: c.vars }));
}
/* .validate an einem Knoten und (rekursiv) an allen neuen Kindknoten */
function validateTree(r, vars, a, oldRoot, newRoot, auth, t, why) {
  const nv = getAt(newRoot, a); if (nv === undefined || nv === null) return true;
  if (r && r['.validate'] !== undefined && !evalRule(r['.validate'], { data: new Snap(oldRoot, a), newData: new Snap(newRoot, a), root: new Snap(oldRoot, []), auth, now: t, vars })) { why.push(a.join('/')); return false; }
  if (nv && typeof nv === 'object' && r) {
    for (const k of Object.keys(nv)) {
      let cr = r[k], cv = vars;
      if (cr === undefined) { const w = Object.keys(r).find(x => x[0] === '$' && x !== '$other'); if (w) { cr = r[w]; cv = Object.assign({}, vars, { [w]: k }); } else if (r.$other) cr = r.$other; }
      if (!validateTree(cr || null, cv, a.concat(k), oldRoot, newRoot, auth, t, why)) return false;
    }
  }
  return true;
}
function write(updates, uid, t) {   // updates: { 'pfad': wert } -> { ok, why }
  const auth = uid ? { uid } : null;
  let newRoot = clone(db) || {};
  Object.keys(updates).forEach(p => { newRoot = setAt(newRoot, parts(p), sv(updates[p], t)); });
  for (const p of Object.keys(updates)) {
    const a = parts(p);
    if (!canWrite(a, db, newRoot, auth, t)) return { ok: false, why: 'write ' + p };
    // Vorfahren und der Knoten selbst samt Unterbaum
    const chain = ruleAt(a), why = [];
    for (let i = 0; i < chain.length - 1; i++) {
      const c = chain[i], nv = getAt(newRoot, c.a);
      if (c.a.length && nv !== undefined && c.r && c.r['.validate'] !== undefined && !evalRule(c.r['.validate'], { data: new Snap(db, c.a), newData: new Snap(newRoot, c.a), root: new Snap(db, []), auth, now: t, vars: c.vars })) return { ok: false, why: 'validate ' + c.a.join('/') };
    }
    const last = chain[chain.length - 1];
    if (!validateTree(last.r, last.vars, a, db, newRoot, auth, t, why)) return { ok: false, why: 'validate ' + why.join(',') };
  }
  db = newRoot;
  Object.keys(updates).forEach(p => broadcast(p, getAt(db, parts(p)) === undefined ? null : getAt(db, parts(p))));
  return { ok: true, res: Object.fromEntries(Object.keys(updates).map(p => [p, sv(updates[p], t)])) };
}
const broadcast = (p, v) => streams.forEach(s => {
  const sp = parts(s.path), cp = parts(p);
  if (sp.every((k, i) => cp[i] === k)) s.res.write('event: put\ndata: ' + JSON.stringify({ path: '/' + cp.slice(sp.length).join('/'), data: v }) + '\n\n');
});
function applyToggles() {
  RULES = JSON.parse(fs.readFileSync(RULES_FILE, 'utf8')).rules;
  if (!rules) { delete RULES.names; ['scores', 'daily'].forEach(k => { const node = k === 'scores' ? RULES.scores.$uid : RULES.daily.$day.$uid; node.n = { '.validate': 'newData.isString() && newData.val().length >= 1 && newData.val().length <= 7' }; }); }
  if (!walletRules) delete RULES.wallets;
}
http.createServer(async (req, res) => {
  const u = url.parse(req.url, true);
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  if (u.pathname === '/__db') return send(res, 200, { db, log });
  if (u.pathname === '/__reset') { db = {}; log.length = 0; rules = u.query.rules !== '0'; walletRules = u.query.wallet !== '0'; clockSkew = 0; applyToggles(); return send(res, 200, {}); }
  if (u.pathname === '/__wallet') { walletRules = u.query.on !== '0'; applyToggles(); return send(res, 200, {}); }
  if (u.pathname === '/__skew') { clockSkew = +u.query.ms || 0; return send(res, 200, {}); }
  if (u.pathname === '/__put') { const j = JSON.parse(await body(req)); db = setAt(db, parts(j.path), j.v); broadcast(j.path, j.v); return send(res, 200, {}); }
  if (u.pathname === '/signup' && req.method === 'POST') { const uid = 'u' + (++n) + '_' + Date.now() % 1e5; log.push('signup ' + uid); return send(res, 200, { idToken: 'tok-' + uid, refreshToken: 'ref-' + uid, localId: uid, expiresIn: '3600' }); }
  if (u.pathname === '/token' && req.method === 'POST') {
    const p = new URLSearchParams(await body(req)), uid = (p.get('refresh_token') || '').replace('ref-', '');
    return send(res, 200, { id_token: 'tok-' + uid, refresh_token: 'ref-' + uid, user_id: uid, expires_in: '3600' });
  }
  const m = u.pathname.match(/^(.*)\.json$/);
  if (!m) return send(res, 404, { error: 'not found' });
  const path = m[1], a = parts(path), uid = (u.query.auth || '').startsWith('tok-') ? u.query.auth.replace('tok-', '') : null, t = now();
  if (req.method === 'GET') {
    if ((req.headers.accept || '').includes('text/event-stream')) {
      if (!canRead(a, uid ? { uid } : null, t)) return send(res, 401, { error: 'Permission denied' });
      res.writeHead(200, Object.assign({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' }, cors));
      const v = getAt(db, a); res.write('event: put\ndata: ' + JSON.stringify({ path: '/', data: v === undefined ? null : v }) + '\n\n');
      const s = { path, res }; streams.add(s); req.on('close', () => streams.delete(s)); return;
    }
    if (!canRead(a, uid ? { uid } : null, t)) { log.push('DENY read ' + path); return send(res, 401, { error: 'Permission denied' }); }
    const v = getAt(db, a); return send(res, 200, v === undefined ? null : v);
  }
  let v = null;
  if (req.method !== 'DELETE') { try { v = JSON.parse(await body(req)); } catch (e) { return send(res, 400, { error: 'bad json' }); } }
  let upd;
  if (req.method === 'PATCH') { upd = {}; Object.keys(v || {}).forEach(k => { upd[(path ? path + '/' : '') + k.replace(/^\//, '')] = v[k]; }); }
  else if (req.method === 'PUT') upd = { [path]: v };
  else if (req.method === 'DELETE') upd = { [path]: null };
  else return send(res, 405, { error: 'method' });
  const r = write(upd, uid, t);
  if (!r.ok) { log.push('DENY ' + req.method + ' ' + path + ' ' + r.why); return send(res, 401, { error: 'Permission denied' }); }
  log.push(req.method + ' ' + path + ' ' + JSON.stringify(v).slice(0, 300));
  if (req.method === 'PATCH') { const out = {}; Object.keys(v || {}).forEach(k => { out[k] = r.res[(path ? path + '/' : '') + k.replace(/^\//, '')]; }); return (process.env.ECHO_SORTED ? send : sendRaw)(res, 200, out); }
  return send(res, 200, req.method === 'DELETE' ? null : r.res[path]);
}).listen(+process.env.PORT || 8791, () => console.log('mock3 on ' + (+process.env.PORT || 8791)));
