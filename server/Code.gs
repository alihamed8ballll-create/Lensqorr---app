/* خادم خدمات سيف: إشعارات الجوال + إعادة تعيين كلمة مرور الأفراد.
   يعمل بصلاحية مالك مشروع Firebase، ولا يحتوي على أي مفتاح سري.
   بعد اللصق: شغّل الدالة setup مرة واحدة، ثم Deploy ← New deployment ← Web app
   (Execute as: Me ، Who has access: Anyone). */
var PROJECT = 'saif-services';
var API_KEY = 'AIzaSyDmScpt6UjcVZqwHLNRG3OKrHgIqaD1Sn8'; /* مفتاح الويب العام نفسه الموجود في التطبيق */
var DOMAIN = '@saif-app.local';
var APP_URL = 'https://alihamed8ballll-create.github.io/Lensqorr---app/';
/* الحسابات الإدارية محددة هنا، ولا يُكتفى بالدور المكتوب في قاعدة البيانات */
var STAFF = { 'ali': 'sup', 'ali.sup': 'sup', 'ahmad': 'sup', 'saad': 'sup', 'pay': 'pay', 'admin': 'adm' };
var SUP_BY_NAME = { 'أحمد أبو راسين': 'ahmad', 'سعد الحربي': 'saad' };

function doGet() { return out({ ok: true, app: 'saif' }); }
function doPost(e) {
  try {
    var q = JSON.parse(e.postData.contents), h = Object.prototype.hasOwnProperty.call(ACTIONS, q.a) ? ACTIONS[q.a] : null;
    if (!h) throw err('bad-action');
    return out(Object.assign({ ok: true }, h(q) || {}));
  } catch (x) {
    if (!x.code) console.error(x && x.stack || x);
    return out({ ok: false, code: x.code || 'server' });
  }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function err(c) { var e = new Error(c); e.code = c; return e; }

/* ===== الاتصال بـ Google ===== */
function call(url, method, body) {
  var o = { method: method || 'get', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': PROJECT } };
  if (body) { o.contentType = 'application/json'; o.payload = JSON.stringify(body); }
  var r = UrlFetchApp.fetch(url, o), t = r.getContentText();
  return { s: r.getResponseCode(), j: t ? JSON.parse(t) : {} };
}
function must(r) { if (r.s >= 300) throw new Error(r.s + ' ' + JSON.stringify(r.j).slice(0, 400)); return r.j; }
var DB = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';
var AUTH = 'https://identitytoolkit.googleapis.com/v1/';
function enc(v) { return typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? { integerValue: String(Math.round(v)) } : { stringValue: String(v == null ? '' : v) }; }
function dec(v) { return 'stringValue' in v ? v.stringValue : 'booleanValue' in v ? v.booleanValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : null; }
function flat(d) { var o = { _id: d.name.split('/').pop() }; Object.keys(d.fields || {}).forEach(function (k) { o[k] = dec(d.fields[k]); }); return o; }
function path(p) { return DB + '/' + p.split('/').map(encodeURIComponent).join('/'); }
function get(p) { var r = call(path(p)); return r.s === 404 ? null : flat(must(r)); }
function put(p, o) { /* يحدّث الحقول المذكورة فقط */
  var f = {}, k = Object.keys(o); k.forEach(function (x) { f[x] = enc(o[x]); });
  must(call(path(p) + '?' + k.map(function (x) { return 'updateMask.fieldPaths=' + x; }).join('&'), 'patch', { fields: f }));
}
function del(p) { var r = call(path(p), 'delete'); if (r.s !== 404) must(r); }
function find(col, field, val, n) {
  var q = { from: [{ collectionId: col }], limit: n || 50 };
  if (field) q.where = { fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: enc(val) } };
  return must(call(DB + ':runQuery', 'post', { structuredQuery: q })).filter(function (x) { return x.document; }).map(function (x) { return flat(x.document); });
}

/* ===== من المتصل؟ ===== */
function local(email) { email = String(email || '').toLowerCase(); return email.slice(-DOMAIN.length) === DOMAIN ? email.slice(0, -DOMAIN.length) : ''; }
function who(q) {
  if (!q.t) throw err('auth');
  var r = UrlFetchApp.fetch(AUTH + 'accounts:lookup?key=' + API_KEY, { method: 'post', contentType: 'application/json', payload: JSON.stringify({ idToken: String(q.t) }), muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw err('auth');
  var a = (JSON.parse(r.getContentText()).users || [])[0]; if (!a) throw err('auth');
  var u = local(a.email), p = u && get('users/' + a.localId); if (!p) throw err('auth');
  var st = Object.prototype.hasOwnProperty.call(STAFF, u) ? STAFF[u] : '';
  if (st ? p.role !== st : (p.role !== 'emp' || p.approved !== true)) throw err('denied');
  return { uid: a.localId, u: u, n: p.n, role: st || 'emp' };
}
function whoSup(q) { var m = who(q); if (m.role !== 'sup') throw err('denied'); return m; }
function idOk(v) { v = String(v || ''); if (!/^[\w-]{1,128}$/.test(v)) throw err('bad-id'); return v; }
/* true مرة واحدة فقط لكل مفتاح خلال المدة */
function once(k, sec) { var c = CacheService.getScriptCache(); if (c.get(k)) return false; c.put(k, '1', sec); return true; }
function hash(s) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join(''); }

/* ===== الإشعارات ===== */
function push(users, title, body, go) {
  var list = [], n = 0;
  users.forEach(function (x) { list = list.concat(find('pushTokens', x.uid ? 'uid' : 'u', x.uid || x.u)); });
  list.forEach(function (d) {
    var r = call('https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send', 'post',
      { message: { token: d.token, data: { title: title, body: body, go: go }, webpush: { headers: { Urgency: 'high', TTL: '86400' } } } });
    if (r.s === 200) n++;
    else if (r.s === 404) del('pushTokens/' + d._id); /* جهاز حذف التطبيق أو ألغى الإذن */
    else console.error('FCM ' + r.s + ' ' + JSON.stringify(r.j).slice(0, 300));
  });
  return n;
}
function supsFor(name) { var u = SUP_BY_NAME[name]; return u ? [{ u: u }] : Object.keys(STAFF).filter(function (k) { return STAFF[k] === 'sup'; }).map(function (k) { return { u: k }; }); }
/* إشعار فاشل يجب ألا يُفشل العملية نفسها */
function tryPush(a, b, c, d) { try { return push(a, b, c, d); } catch (x) { console.error(x && x.stack || x); return 0; } }

var ACTIONS = {
  token: function (q) {
    var m = who(q), t = String(q.token || ''); if (t.length < 20 || t.length > 4096) throw err('bad-token');
    put('pushTokens/' + hash(t), { token: t, uid: m.uid, u: m.u, role: m.role, at: Date.now() });
  },
  untoken: function (q) {
    var m = who(q), p = 'pushTokens/' + hash(String(q.token || '')), d = get(p);
    if (d && d.uid === m.uid) del(p);
  },
  /* طلب جديد: يُقرأ من قاعدة البيانات، ولا يُؤخذ أي نص من المتصل */
  'new': function (q) {
    var m = who(q), r = get('requests/' + idOk(q.id));
    if (!r || r.uid !== m.uid) throw err('denied');
    if (r.k === 'handover' || r.k === 'visit' || !once('new' + r._id, 21600)) return;
    return { sent: tryPush(supsFor(r.sup), 'طلب جديد بانتظارك', r.t + (r.name ? ' من ' + r.name : ''), 'sup') };
  },
  dec: function (q) {
    var m = who(q); if (m.role !== 'sup' && m.role !== 'pay') throw err('denied');
    var r = get('requests/' + idOk(q.id)); if (!r) throw err('bad-id');
    var s = r.st; if (['fw', 'xs', 'ok', 'no', 'sn'].indexOf(s) < 0 || !once('dec' + r._id + s + r.at, 21600)) return;
    if (s === 'fw') return { sent: tryPush([{ u: 'pay' }], 'طلب محوّل إليك', r.t + (r.name ? ' من ' + r.name : ''), 'sup') };
    if (s === 'xs') return { sent: tryPush(r.sByU ? [{ u: String(r.sByU).toLowerCase() }] : supsFor(''), 'بانتظار اعتمادك النهائي', r.t + (r.name ? ' من ' + r.name : ''), 'sup') };
    return { sent: tryPush([{ uid: r.uid }], s === 'ok' ? 'تم قبول طلبك' : s === 'no' ? 'تم رفض طلبك' : 'اطّلع المشرف على طلبك', r.t + (r.ref ? ' رقم ' + r.ref : ''), 'req') };
  },
  /* نسيت كلمة المرور: الرد واحد دائماً حتى لا يُعرف من المسجّل ومن غير المسجّل */
  forgot: function (q) {
    var u = String(q.u || '').trim().toLowerCase(); if (!/^[+\w.]{3,40}$/.test(u)) return;
    var c = CacheService.getScriptCache(), k = 'fgN' + Math.floor(Date.now() / 3600000), n = +(c.get(k) || 0);
    if (n >= 60 || !once('fg' + u, 600)) return; c.put(k, String(n + 1), 3600);
    if (STAFF[u]) return;
    var a = (must(call(AUTH + 'projects/' + PROJECT + '/accounts:lookup', 'post', { email: [u + DOMAIN] })).users || [])[0]; if (!a) return;
    var p = get('users/' + a.localId); if (!p || p.role !== 'emp' || p.approved !== true) return;
    put('pwResets/' + a.localId, { u: u, n: p.n, site: p.site || '', job: p.job || '', id4: p.id4 || '', supName: p.supName || p.sup || '', at: Date.now() });
    tryPush(supsFor(p.supName || p.sup), 'طلب إعادة كلمة مرور', p.n, 'sup');
  },
  resets: function (q) {
    whoSup(q);
    return { list: find('pwResets').sort(function (a, b) { return b.at - a.at; }).map(function (r) { return { uid: r._id, u: r.u, n: r.n, site: r.site, job: r.job, id4: r.id4, supName: r.supName, at: r.at }; }) };
  },
  resetno: function (q) { whoSup(q); del('pwResets/' + idOk(q.uid)); },
  reset: function (q) {
    var m = whoSup(q), id = idOk(q.uid); if (!get('pwResets/' + id)) throw err('gone');
    var p = get('users/' + id), a = (must(call(AUTH + 'projects/' + PROJECT + '/accounts:lookup', 'post', { localId: [id] })).users || [])[0];
    /* للأفراد فقط: لا يمكن تغيير حساب مشرف أو منسق أو إدارة من هنا */
    if (!p || !a || p.role !== 'emp' || !local(a.email) || STAFF[local(a.email)]) throw err('denied');
    var h = hash(Utilities.getUuid() + Utilities.getUuid()), pw = String(parseInt(h.slice(0, 12), 16) % 90000000 + 10000000);
    put('users/' + id, { mustPw: true });
    must(call(AUTH + 'projects/' + PROJECT + '/accounts:update', 'post', { localId: id, password: pw }));
    put('pwLog/' + Date.now() + '-' + id, { uid: id, n: p.n, by: m.n, byUid: m.uid, at: Date.now() });
    find('pushTokens', 'uid', id).forEach(function (d) { del('pushTokens/' + d._id); });
    del('pwResets/' + id);
    return { pw: pw };
  },
  pwdone: function (q) { var m = who(q); put('users/' + m.uid, { mustPw: false }); }
};

/* شغّلها مرة من المحرر: تطلب الإذن ثم تفحص كل اتصال وتكتب النتيجة في السجل */
function setup() {
  var bad = 0;
  [['قاعدة البيانات', function () { must(call(DB + ':runQuery', 'post', { structuredQuery: { from: [{ collectionId: 'users' }], limit: 1 } })); }],
  ['الحسابات', function () { must(call(AUTH + 'projects/' + PROJECT + '/accounts:lookup', 'post', { email: ['ali' + DOMAIN] })); }],
  ['الإشعارات', function () { var r = call('https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send', 'post', { validateOnly: true, message: { topic: 'test', data: { a: '1' } } }); must(r); }]
  ].forEach(function (x) { try { x[1](); console.log('✓ ' + x[0]); } catch (e) { bad++; console.log('✕ ' + x[0] + ': ' + e.message); } });
  console.log(bad ? 'يوجد خطأ، صوّر هذه الشاشة وأرسلها.' : 'كل شيء جاهز. انتقل إلى Deploy.');
}
