/* =====================================================================
   ЭЭЛЖ СОЛИЛТЫН МЭДЭЭЛЭЛ (Roster Connect) — otpclicenses.mn
   index.html-ийн үндсэн скриптээс ӨМНӨ ачаалагдана. Үндсэн скриптийн
   S, sb, DEMO, esc, toast, openModal, closeModal, render … зэргийг
   зөвхөн функц дотроос (ажиллах үед) ашиглана.
   Сан: shift_setup.sql (rc_members, rc_handovers, rc_attachments, rc_acks,
   файлын сан "shift-files").
   ===================================================================== */
const RC_BUCKET = 'shift-files';
const RC_MAX = 25 * 1024 * 1024;          // файл бүр 25 MB хүртэл
const RC_IMG_MAX_PX = 1600;               // зургийг энэ хэмжээ хүртэл жижгэрүүлнэ
const RC_ACCEPT = 'image/*,video/mp4,video/quicktime,video/webm,video/3gpp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt';
const RC_EXT_MIME = { pdf:'application/pdf', txt:'text/plain', doc:'application/msword', docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls:'application/vnd.ms-excel', xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ppt:'application/vnd.ms-powerpoint',
  pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation', jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', webp:'image/webp',
  gif:'image/gif', heic:'image/heic', heif:'image/heif', mp4:'video/mp4', mov:'video/quicktime', webm:'video/webm', '3gp':'video/3gpp' };

const RC = { ready:false, ok:false, missing:false, me:null, members:[], hs:[], atts:[], acks:[], view:'home', files:[], inAll:false,
  hf:{ q:'', kind:'all', from:'', to:'' }, urls:{}, loadedAt:0, loading:false, demoId:100 };

const RCI = {
  home:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  new:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
  in:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z"/></svg>',
  out:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg>',
  hist:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
  members:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg>',
  clip:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/></svg>',
  file:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>',
  cam:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
  ref:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15"/></svg>'
};

/* ---------- CSS ---------- */
(function rcStyle(){
  const css = `
.rc-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 14px;align-items:center;width:100%;text-align:left;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:12px 16px;cursor:pointer;font:inherit;color:inherit}
.rc-row:hover{border-color:var(--faint)}
.rc-row.unread{border-color:var(--bad);box-shadow:inset 3px 0 0 var(--bad)}
.rc-row .t{font-weight:600;font-size:14.5px;overflow-wrap:anywhere}
.rc-row .m{font-size:12.5px;color:var(--muted);overflow-wrap:anywhere}
.rc-row .r{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
@media (max-width:620px){.rc-row{grid-template-columns:1fr}.rc-row .r{justify-content:flex-start}}
.rc-list{display:flex;flex-direction:column;gap:8px}
.rc-day{font-size:12px;font-weight:700;color:var(--muted);letter-spacing:.03em;margin:10px 2px 0}
.rc-seg{display:inline-flex;align-self:flex-start;border:1px solid var(--line);border-radius:8px;overflow:hidden;flex-wrap:wrap}
.rc-seg label{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;cursor:pointer;font-weight:500;border-right:1px solid var(--line);min-height:40px}
.rc-seg label:last-child{border-right:0}
.rc-seg input{position:absolute;opacity:0;pointer-events:none}
.rc-seg label:has(input:checked){background:var(--accent);color:var(--accent-fg)}
.rc-seg label:has(input:focus-visible){outline:2px solid var(--accent);outline-offset:-2px}
.rc-form{display:flex;flex-direction:column;gap:14px}
.rc-form textarea.inp{min-height:84px;resize:vertical}
.rc-files{display:flex;flex-wrap:wrap;gap:8px}
.rc-fchip{display:inline-flex;align-items:center;gap:8px;background:var(--accent-soft);color:var(--accent);border-radius:8px;padding:5px 6px 5px 10px;font-size:13px;max-width:100%}
.rc-fchip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:240px}
.rc-fchip button{border:0;background:none;color:inherit;cursor:pointer;font-size:18px;line-height:1;width:26px;height:26px;border-radius:6px}
.rc-fchip button:hover{background:rgba(0,0,0,.08)}
.rc-pick{display:flex;gap:8px;flex-wrap:wrap}
.rc-sec h3{font-size:12.5px;font-weight:700;color:var(--muted);letter-spacing:.02em;margin:0 0 4px}
.rc-sec p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
.rc-det{display:flex;flex-direction:column;gap:16px}
.rc-meta{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--muted)}
.rc-meta b{color:var(--fg);font-weight:600}
.rc-att{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.rc-att a,.rc-att .vid{display:flex;flex-direction:column;gap:6px;border:1px solid var(--line);border-radius:9px;padding:8px;text-decoration:none;color:inherit;font-size:12.5px;min-width:0;background:var(--surface)}
.rc-att a:hover{border-color:var(--faint)}
.rc-att img,.rc-att video{width:100%;height:110px;object-fit:cover;border-radius:6px;background:var(--surface-2);display:block}
.rc-att .vid{grid-column:span 2}
.rc-att .vid video{height:200px;object-fit:contain;background:#000}
.rc-att .fn{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rc-att .fi{height:110px;display:grid;place-items:center;background:var(--surface-2);border-radius:6px;color:var(--muted)}
.rc-ack{display:flex;flex-direction:column;gap:6px}
.rc-ack-i{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;font-size:13.5px}
.rc-ack-box{background:var(--ok-soft);border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:10px}
.rc-big{min-height:46px;font-size:15px;font-weight:600}
.rc-lock{max-width:520px;margin:10vh auto;text-align:center;display:flex;flex-direction:column;gap:14px;align-items:center}
.shell.rc .brand-app{color:#9fc1f5}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();

/* ---------- туслах ---------- */
const rcEmail = () => String(S.user?.email || (DEMO ? 'demo@premiumconcrete.mn' : '')).toLowerCase().trim();
const rcAccess = () => RC.ok && (S.admin || !!RC.me);
const rcShiftOnly = () => !!RC.me && !RC.me.training_access && !S.admin && !S.scope && !S.myDept;
const rcLc = v => String(v ?? '').toLowerCase().trim();
const rcAttsOf = id => RC.atts.filter(a => a.handover_id === id);
const rcAcksOf = id => RC.acks.filter(a => a.handover_id === id).sort((a, b) => a.acked_at.localeCompare(b.acked_at));
const rcAcked = h => RC.acks.some(a => a.handover_id === h.id && rcLc(a.email) === rcEmail());
const rcIsMine = h => rcLc(h.from_email) === rcEmail();
function rcIsRecipient(h, m = RC.me){
  if(!m || rcIsMine(h)) return false;
  return (h.to_kind === 'person' && rcLc(h.to_value) === rcLc(m.email))
    || (h.to_kind === 'dept' && !!m.dept && rcLc(h.to_value) === rcLc(m.dept))
    || (h.to_kind === 'roster' && !!m.roster && rcLc(h.to_value) === rcLc(m.roster) && (!h.to_dept || rcLc(h.to_dept) === rcLc(m.dept)));
}
const rcPending = () => RC.hs.filter(h => rcIsRecipient(h) && !rcAcked(h));
const rcTime = iso => { const d = new Date(iso); return `${fmtDate(ymd(d))} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const rcSize = b => b == null ? '' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
const rcWho = (name, dept, roster) => esc(name || '') + (dept || roster ? ` <span class="faint">(${esc([dept, roster ? 'Roster ' + roster : ''].filter(Boolean).join(' · '))})</span>` : '');
const rcExt = n => (String(n).match(/\.([a-z0-9]{1,5})$/i)?.[1] || '').toLowerCase();
const rcMime = f => f.type || RC_EXT_MIME[rcExt(f.name)] || 'application/octet-stream';
const rcKind = m => m.startsWith('image/') ? 'img' : m.startsWith('video/') ? 'vid' : 'file';

/* ---------- ачаалах ---------- */
// loadAll() дуусахад дуудагдана: хэрэглэгч ээлж солилтын эрхтэй эсэхийг тогтооно
async function rcInit(){
  Object.assign(RC, { ready:false, ok:false, missing:false, me:null, members:[], hs:[], atts:[], acks:[], view:'home', files:[], urls:{}, loadedAt:0, loading:false });
  if(DEMO){ rcSeedDemo(); RC.ok = RC.ready = true; return; }
  const r = await sb.from('rc_members').select('*').eq('email', rcEmail()).maybeSingle();
  if(r.error){ console.warn('rc_members:', r.error.message); RC.missing = true; RC.ready = true; return; }
  RC.ok = true; RC.me = r.data && r.data.active ? r.data : null; RC.ready = true;
}
async function rcLoad(){
  if(DEMO){ RC.loadedAt = Date.now(); return; }
  const [m, h] = await Promise.all([
    sb.from('rc_members').select('*').order('full_name'),
    sb.from('rc_handovers').select('*').order('created_at', { ascending:false }).limit(2000)
  ]);
  if(m.error) throw m.error; if(h.error) throw h.error;
  const ids = h.data.map(x => x.id), atts = [], acks = [];
  for(let i = 0; i < ids.length; i += 200){
    const sl = ids.slice(i, i + 200);
    const [a, k] = await Promise.all([sb.from('rc_attachments').select('*').in('handover_id', sl), sb.from('rc_acks').select('*').in('handover_id', sl)]);
    if(a.error) throw a.error; if(k.error) throw k.error; atts.push(...a.data); acks.push(...k.data);
  }
  Object.assign(RC, { members:m.data, hs:h.data, atts, acks, loadedAt:Date.now() });
  const me = m.data.find(x => x.email === rcEmail()); if(me) RC.me = me.active ? me : null;
}
async function rcRefresh(quiet){
  if(RC.loading) return; RC.loading = true;
  try{ await rcLoad(); } catch(e){ console.error(e); if(!quiet) toast(errMsg(e), 'bad'); if(!RC.loadedAt) RC.loadedAt = -1; }
  RC.loading = false;
  if(S.module === 'shift' && !(quiet && ($('#modal-root').innerHTML || RC.view === 'new'))) render();
}
function rcOpen(){
  if(RC.missing){ toast(S.admin ? 'Ээлж солилтын сан тохируулаагүй байна. Supabase SQL Editor дээр shift_setup.sql-ийг ажиллуулна уу.' : 'Ээлж солилтын хэсэг тохируулагдаж байна. Удахгүй нээгдэнэ.', 'bad'); return; }
  if(!rcAccess()){ toast('Танд ээлж солилтын эрх алга. Админтай холбогдоно уу.', 'bad'); return; }
  S.module = 'shift'; RC.view = RC.me ? 'home' : 'hist';
  try{ sessionStorage.setItem('pc_module', 'shift'); history.pushState({ pcm:'shift' }, ''); } catch{}
  RC.loadedAt = 0; render(); window.scrollTo(0, 0);
}
document.addEventListener('visibilitychange', () => {
  if(document.visibilityState === 'visible' && S.module === 'shift' && RC.loadedAt > 0 && Date.now() - RC.loadedAt > 60000) rcRefresh(true);
});

/* ---------- нүүр хуудасны карт ---------- */
function rcHubCard(mod, icon){
  if(DEMO || rcAccess()) return mod('shift', 'Ээлж солилтын мэдээлэл', 'Ээлж хүлээлцэх, мэдээлэл, файл, түүх', icon, false);
  return `<button class="hub-card soon" data-act="hub-open" data-m="shift"><span class="hub-ic">${icon}</span><span class="hub-t">Ээлж солилтын мэдээлэл</span><span class="hub-s">Ээлж хүлээлцэх, мэдээлэл, файл, түүх</span><span class="hub-badge">${RC.missing ? 'Тун удахгүй' : 'Эрх хэрэгтэй'}</span></button>`;
}

/* ---------- үндсэн харагдац ---------- */
function viewShift(){
  if(!rcAccess()) return `<div class="rc-lock"><h1 style="font-size:22px">Ээлж солилтын мэдээлэл</h1><p class="muted">Танд энэ хэсгийн эрх алга. Админтай холбогдоно уу.</p><button class="btn" data-act="hub-home">Нүүр хуудас руу буцах</button></div>`;
  if(!RC.loadedAt){ if(!RC.loading) setTimeout(() => rcRefresh(), 0); return `<div class="login" style="background:none"><div class="spinner" role="status" aria-label="Ачаалж байна"></div></div>`; }
  if(!S.admin && RC.view === 'members') RC.view = 'home';
  if(!RC.me && ['home','new','in','out'].includes(RC.view)) RC.view = 'hist';
  const pend = rcPending().length;
  const nav = [...(RC.me ? [['home','Нүүр'],['new','Шинэ handover'],['in','Ирсэн'],['out','Илгээсэн']] : []), ['hist','Түүх'], ...(S.admin ? [['members','Хэрэглэгчид']] : [])];
  const me = RC.me;
  return `<div class="shell rc">
    <aside class="side">
      <button class="side-back" data-act="hub-home" title="Үндсэн нүүр хуудас руу буцах"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg><span class="lbl">Үндсэн нүүр</span></button>
      <div class="brand" data-act="hub-home" title="Үндсэн нүүр хуудас" style="cursor:pointer"><img class="brand-logo" src="logo-dark.png" alt="Premium"><img class="brand-mark-img" src="logo-mark.png" alt="Premium"><span class="brand-app">Ээлж солилтын мэдээлэл</span></div>
      <nav class="nav" aria-label="Цэс">${nav.map(([k, l]) => `<button data-act="rc-nav" data-v="${k}" ${RC.view === k ? 'aria-current="page"' : ''}>${RCI[k]}<span class="lbl">${l}</span>${k === 'in' && pend ? `<span class="badge">${pend}</span>` : ''}</button>`).join('')}</nav>
      <div class="side-foot">${DEMO ? '<span>Демо горим</span>' : `<span class="role ${S.admin ? 'adm' : 'view'}">${me ? esc([me.dept, me.roster ? 'Roster ' + me.roster : ''].filter(Boolean).join(' · ') || 'Хэрэглэгч') : 'Админ'}${me?.role === 'lead' ? ' · Ахлах' : ''}</span><span class="who-email">${esc(S.user?.email || '')}</span><button class="logout" data-act="logout" title="Системээс гарах" aria-label="Системээс гарах">${I.out}<span class="lbl">Системээс гарах</span></button>`}</div>
    </aside>
    <main class="main"><div class="wrap">${DEMO ? '<div class="demo-bar"><b>Демо горим.</b><span>Жишээ өгөгдөл. Өөрчлөлт хадгалагдахгүй.</span></div>' : ''}${RC_VIEWS[RC.view]()}</div></main>
  </div>`;
}

function rcStatusChip(h){
  const n = rcAcksOf(h.id).length;
  if(rcIsRecipient(h) && !rcAcked(h)) return '<span class="chip chip-bad">Батлаагүй</span>';
  if(n) return `<span class="chip chip-ok">Батлагдсан${h.to_kind !== 'person' && n > 1 ? ' · ' + n : ''}</span>`;
  return '<span class="chip chip-warn">Хүлээгдэж байна</span>';
}
function rcRow(h){
  const na = rcAttsOf(h.id).length, unread = rcIsRecipient(h) && !rcAcked(h);
  return `<button class="rc-row ${unread ? 'unread' : ''}" data-act="rc-open" data-id="${h.id}">
    <span><span class="t">${esc(h.subject)}</span><br><span class="m">${rcWho(h.from_name, h.from_dept, h.from_roster)} → <b>${esc(h.to_label || h.to_value)}</b> · ${rcTime(h.created_at)}</span></span>
    <span class="r">${na ? `<span class="chip chip-plain" title="Хавсралт">${RCI.clip} ${na}</span>` : ''}${rcStatusChip(h)}</span></button>`;
}
function rcListHtml(list, empty){
  if(!list.length) return `<div class="panel empty">${empty}</div>`;
  let out = '', day = '';
  for(const h of list){ const d = fmtDate(h.shift_date || ymd(new Date(h.created_at))); if(d !== day){ day = d; out += `<div class="rc-day">${d}</div>`; } out += rcRow(h); }
  return `<div class="rc-list">${out}</div>`;
}
const rcHead = (title, sub, actions = '') => `<div class="page-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="actions"><button class="btn" data-act="rc-refresh" title="Шинэчлэх">${RCI.ref}<span>Шинэчлэх</span></button>${actions}</div></div>`;

function rcHome(){
  const me = RC.me, pend = rcPending(), today = todayStr();
  const inToday = RC.hs.filter(h => rcIsRecipient(h) && ymd(new Date(h.created_at)) === today).length;
  const wk = Date.now() - 7 * 86400000, mine = RC.hs.filter(h => rcIsMine(h) && new Date(h.created_at) > wk).length;
  return `${rcHead(`Сайн байна уу${me ? ', ' + esc(me.full_name.split(' ').slice(-1)[0]) : ''}`, me ? esc([me.dept ? me.dept + ' алба' : '', me.roster ? 'Roster ' + me.roster : ''].filter(Boolean).join(' · ')) + ' · Өөр ээлж, нэг баг.' : '', '<button class="btn btn-primary" data-act="rc-nav" data-v="new">+ Шинэ handover</button>')}
  <div class="tiles">
    <button class="tile ${pend.length ? 'bad' : 'ok'}" data-act="rc-nav" data-v="in"><span class="t-lbl">Батлах шаардлагатай</span><span class="t-num">${pend.length}</span><span class="t-sub">Танд ирсэн, батлаагүй</span></button>
    <button class="tile" data-act="rc-nav" data-v="in"><span class="t-lbl">Өнөөдөр ирсэн</span><span class="t-num">${inToday}</span><span class="t-sub">Танд хамаарах</span></button>
    <button class="tile" data-act="rc-nav" data-v="out"><span class="t-lbl">Миний илгээсэн</span><span class="t-num">${mine}</span><span class="t-sub">Сүүлийн 7 хоногт</span></button>
    <button class="tile" data-act="rc-nav" data-v="hist"><span class="t-lbl">Нийт бүртгэл</span><span class="t-num">${RC.hs.length}</span><span class="t-sub">Таны харах боломжтой</span></button>
  </div>
  <section class="panel"><div class="panel-head"><h2>Батлах шаардлагатай</h2></div><div class="panel-body">${pend.length ? `<div class="rc-list">${pend.map(rcRow).join('')}</div>` : '<p class="note">Танд ирсэн бүх handover батлагдсан байна.</p>'}</div></section>
  <section class="panel"><div class="panel-head"><h2>Сүүлийн бүртгэл</h2><button class="btn btn-sm" data-act="rc-nav" data-v="hist">Бүгдийг харах</button></div><div class="panel-body">${RC.hs.length ? `<div class="rc-list">${RC.hs.slice(0, 8).map(rcRow).join('')}</div>` : '<p class="note">Одоогоор бүртгэл алга. Эхний handover-оо илгээнэ үү.</p>'}</div></section>`;
}

function rcToOptions(kind){
  const act = RC.members.filter(m => m.active), mine = rcEmail();
  if(kind === 'roster'){
    const seen = new Map();
    for(const m of act) if(m.roster){ const k = (m.dept || '') + '|' + m.roster; if(!seen.has(k)) seen.set(k, (m.dept ? m.dept + ' · ' : '') + 'Roster ' + m.roster); }
    return [...seen].sort((a, b) => a[1].localeCompare(b[1], 'mn'));
  }
  if(kind === 'dept') return [...new Set(act.map(m => m.dept).filter(Boolean))].sort().map(d => [d, d + ' алба']);
  return act.filter(m => m.email !== mine).sort((a, b) => a.full_name.localeCompare(b.full_name, 'mn')).map(m => [m.email, m.full_name + (m.dept || m.roster ? ' — ' + [m.dept, m.roster ? 'Roster ' + m.roster : ''].filter(Boolean).join(' · ') : '')]);
}
function rcToSelect(kind){
  const opts = rcToOptions(kind);
  if(!opts.length) return `<p class="note">${kind === 'person' ? 'Өөр хэрэглэгч бүртгэгдээгүй байна.' : 'Хэрэглэгчдийн жагсаалтад ' + (kind === 'roster' ? 'ээлж' : 'алба') + ' бүртгэгдээгүй байна.'} Админд хандана уу.</p>`;
  const me = RC.me, def = kind === 'dept' ? me?.dept : '';
  return `<select class="inp" name="to_value" id="rc-to-v" required aria-label="Хүлээн авагч"><option value="">— Сонгоно уу —</option>${opts.map(([v, l]) => `<option value="${esc(v)}" ${v === def ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
}
function rcNew(){
  const me = RC.me;
  return `${rcHead('Шинэ handover', 'Ээлжээс бууж байгаа мэдээллээ дараагийн ээлжид үлдээнэ.')}
  <form class="panel panel-body rc-form" data-form="rc-new" autocomplete="off">
    <div class="field"><span class="lbl-s">Хэнд илгээх вэ</span>
      <div class="rc-seg" role="radiogroup" aria-label="Хүлээн авагчийн төрөл">
        <label><input type="radio" name="to_kind" value="roster" checked data-rckind>Ээлж рүү</label>
        <label><input type="radio" name="to_kind" value="dept" data-rckind>Алба руу</label>
        <label><input type="radio" name="to_kind" value="person" data-rckind>Хүн рүү</label>
      </div>
      <div id="rc-to" style="margin-top:6px">${rcToSelect('roster')}</div></div>
    <div class="grid2">
      <div class="field"><label for="rc-subj">Гарчиг</label><input class="inp" id="rc-subj" name="subject" required maxlength="300" value="Ээлж хүлээлцэх${me?.roster ? ' — Roster ' + esc(me.roster) : ''}"></div>
      <div class="field"><label for="rc-date">Ээлжийн огноо</label><input class="inp" id="rc-date" name="shift_date" type="date" required value="${todayStr()}"></div>
    </div>
    <div class="field"><label for="rc-done">Гүйцэтгэсэн ажил</label><textarea class="inp" id="rc-done" name="done" placeholder="Энэ ээлжинд хийж дууссан ажлууд"></textarea></div>
    <div class="field"><label for="rc-pend">Үргэлжлүүлэх ажил</label><textarea class="inp" id="rc-pend" name="pending" placeholder="Дараагийн ээлж үргэлжлүүлэх, дуусаагүй ажил"></textarea></div>
    <div class="field"><label for="rc-info">Анхаарах чухал мэдээлэл</label><textarea class="inp" id="rc-info" name="info" placeholder="Аюулгүй ажиллагаа, тусгаарлалт, эвдрэл, хүлээгдэж буй зүйл…"></textarea></div>
    <div class="field"><span class="lbl-s">Хавсралт — зураг, видео, PDF, Office файл</span>
      <div class="rc-pick">
        <label class="btn" style="cursor:pointer">${RCI.clip}<span>Файл сонгох</span><input type="file" multiple accept="${RC_ACCEPT}" data-rcfiles hidden></label>
        <label class="btn" style="cursor:pointer">${RCI.cam}<span>Зураг авах</span><input type="file" accept="image/*" capture="environment" data-rcfiles hidden></label>
      </div>
      <div class="rc-files" id="rc-files">${rcFileChips()}</div>
      <p class="note">Зураг автоматаар жижгэрч хадгалагдана. Видео болон файл тус бүр 25 MB хүртэл.</p></div>
    <div class="m-foot"><button class="btn btn-primary rc-big" type="submit" id="rc-send" style="min-width:200px">Илгээх</button></div>
  </form>`;
}
function rcFileChips(){ return RC.files.map((f, i) => `<span class="rc-fchip"><span title="${esc(f.name)}">${esc(f.name)} · ${rcSize(f.size)}</span><button type="button" data-act="rc-unfile" data-i="${i}" aria-label="${esc(f.name)} хасах">×</button></span>`).join(''); }
function rcAddFiles(list){
  for(const f of list){
    const m = rcMime(f), kind = rcKind(m), squeezable = kind === 'img' && /jpe?g|png|webp|bmp/.test(m);
    if(!RC_EXT_MIME[rcExt(f.name)] && !/^(image|video)\//.test(m)){ toast(`${f.name}: энэ төрлийн файл оруулах боломжгүй`, 'bad'); continue; }
    if(f.size > RC_MAX && !squeezable){ toast(`${f.name}: ${rcSize(f.size)} — 25 MB-аас их байна${kind === 'vid' ? '. Богино бичлэг оруулна уу.' : ''}`, 'bad'); continue; }
    if(RC.files.length >= 15){ toast('Нэг handover-т 15 хүртэл файл хавсаргана', 'bad'); break; }
    RC.files.push(f);
  }
  const box = $('#rc-files'); if(box) box.innerHTML = rcFileChips();
}
// Зургийг жижгэрүүлэх (1600px, JPEG). Бусад файлыг хэвээр нь.
async function rcPrep(f){
  const type = rcMime(f);
  if(/^image\/(jpe?g|png|webp|bmp)$/.test(type) && f.size > 350 * 1024 && window.createImageBitmap){
    try{
      const bmp = await createImageBitmap(f, { imageOrientation:'from-image' });
      const k = Math.min(1, RC_IMG_MAX_PX / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
      if(blob && blob.size < f.size) return { blob, type:'image/jpeg', name:f.name.replace(/\.[^.]+$/, '') + '.jpg' };
    } catch(e){ console.warn('compress', e); }
  }
  if(f.size > RC_MAX) throw new Error('25 MB-аас их байна');
  return { blob:f, type, name:f.name };
}
async function rcSend(f){
  const kind = f.to_kind.value, v = f.to_value?.value || '';
  if(!v) return toast('Хүлээн авагчаа сонгоно уу', 'bad');
  const subject = f.subject.value.trim(); if(!subject) return toast('Гарчиг бичнэ үү', 'bad');
  let to_value = v, to_dept = null, to_label;
  if(kind === 'roster'){ const [d, r] = v.split('|'); to_value = r; to_dept = d || null; to_label = (d ? d + ' · ' : '') + 'Roster ' + r; }
  else if(kind === 'dept') to_label = v + ' алба';
  else to_label = RC.members.find(m => m.email === v)?.full_name || v;
  const row = { to_kind:kind, to_value, to_dept, to_label, subject, shift_date:f.shift_date.value || todayStr(),
    done:f.done.value.trim() || null, pending:f.pending.value.trim() || null, info:f.info.value.trim() || null };
  if(!row.done && !row.pending && !row.info && !RC.files.length) return toast('Ядаж нэг талбар бөглөнө үү', 'bad');
  const btn = $('#rc-send'); btn.disabled = true; btn.textContent = 'Илгээж байна…';
  const failed = []; let h;
  try{
    if(DEMO){ const me = RC.me || {}; h = { ...row, id:++RC.demoId, created_at:new Date().toISOString(), from_email:rcEmail(), from_name:me.full_name || rcEmail(), from_dept:me.dept, from_roster:me.roster }; RC.hs.unshift(h); }
    else { const { data, error } = await sb.from('rc_handovers').insert(row).select().single(); if(error) throw error; h = data; RC.hs.unshift(h); }
    for(const [i, file] of RC.files.entries()){
      btn.textContent = `Файл байршуулж байна (${i + 1}/${RC.files.length})…`;
      try{
        const p = await rcPrep(file);
        const ext = rcExt(p.name) || 'bin', path = `${h.id}/${Date.now().toString(36)}-${i}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        if(DEMO){ const url = URL.createObjectURL(p.blob); RC.urls[path] = { url, exp:Infinity }; RC.atts.push({ id:++RC.demoId, handover_id:h.id, path, name:p.name, size:p.blob.size, mime:p.type, created_at:new Date().toISOString() }); continue; }
        const up = await sb.storage.from(RC_BUCKET).upload(path, p.blob, { contentType:p.type, upsert:false });
        if(up.error) throw up.error;
        const a = await sb.from('rc_attachments').insert({ handover_id:h.id, path, name:p.name, size:p.blob.size, mime:p.type }).select().single();
        if(a.error) throw a.error; RC.atts.push(a.data);
      } catch(e){ console.error(e); failed.push(`${file.name}: ${e.message || e}`); }
    }
  } catch(e){ console.error(e); btn.disabled = false; btn.textContent = 'Илгээх'; return toast(errMsg(e), 'bad'); }
  RC.files = []; RC.view = 'out'; render(); window.scrollTo(0, 0);
  toast(`Handover илгээгдлээ → ${to_label}`);
  if(failed.length) openModal({ title:'Зарим файл байршсангүй', body:`<p style="margin:0 0 8px">Handover хадгалагдсан, гэхдээ дараах файлууд байршсангүй:</p><ul style="margin:0;padding-left:18px">${failed.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="note" style="margin-top:10px">Шаардлагатай бол шинэ handover-оор дахин илгээнэ үү.</p><div class="m-foot"><button class="btn btn-primary" data-act="close">Ойлголоо</button></div>` });
}

function rcIn(){
  const all = RC.hs.filter(rcIsRecipient), list = RC.inAll ? all : all.filter(h => !rcAcked(h));
  return `${rcHead('Ирсэн handover', 'Танд, таны ээлж эсвэл албанд ирсэн мэдээлэл')}
  <div class="toolbar"><span style="display:flex;gap:6px"><button class="btn btn-sm ${!RC.inAll ? 'btn-primary' : ''}" data-act="rc-inall" data-v="0">Батлаагүй (${all.filter(h => !rcAcked(h)).length})</button><button class="btn btn-sm ${RC.inAll ? 'btn-primary' : ''}" data-act="rc-inall" data-v="1">Бүгд (${all.length})</button></span></div>
  ${rcListHtml(list, RC.inAll ? 'Танд ирсэн handover алга.' : 'Батлах шаардлагатай handover алга.')}`;
}
function rcOut(){
  return `${rcHead('Илгээсэн handover', 'Таны илгээсэн мэдээлэл, хүлээн авсан эсэх', '<button class="btn btn-primary" data-act="rc-nav" data-v="new">+ Шинэ handover</button>')}${rcListHtml(RC.hs.filter(rcIsMine), 'Та одоогоор handover илгээгээгүй байна.')}`;
}
function rcHistList(){
  const f = RC.hf, q = rcLc(f.q);
  return RC.hs.filter(h => (f.kind === 'all' || (f.kind === 'in' && rcIsRecipient(h)) || (f.kind === 'out' && rcIsMine(h)) || (f.kind === 'na' && !rcAcksOf(h.id).length))
    && (!f.from || (h.shift_date || '') >= f.from) && (!f.to || (h.shift_date || '') <= f.to)
    && (!q || [h.subject, h.done, h.pending, h.info, h.from_name, h.from_dept, h.from_roster, h.to_label, ...rcAttsOf(h.id).map(a => a.name), ...rcAcksOf(h.id).map(a => a.name)].some(v => rcLc(v).includes(q))));
}
function rcHist(){
  const f = RC.hf, list = rcHistList();
  return `${rcHead('Түүх', 'Бүх handover — устгагдахгүй, хэн хэзээ илгээж, баталсныг хадгална')}
  <div class="toolbar">
    <input class="inp search" type="search" placeholder="Хайх: ажил, нэр, файл…" value="${esc(f.q)}" data-rch="q" aria-label="Хайх">
    <select class="inp" data-rch="kind" aria-label="Төрөл"><option value="all" ${f.kind === 'all' ? 'selected' : ''}>Бүгд</option>${RC.me ? `<option value="in" ${f.kind === 'in' ? 'selected' : ''}>Надад ирсэн</option><option value="out" ${f.kind === 'out' ? 'selected' : ''}>Миний илгээсэн</option>` : ''}<option value="na" ${f.kind === 'na' ? 'selected' : ''}>Батлагдаагүй</option></select>
    <input class="inp" type="date" value="${esc(f.from)}" data-rch="from" aria-label="Эхлэх огноо" style="flex:0 1 150px">
    <input class="inp" type="date" value="${esc(f.to)}" data-rch="to" aria-label="Дуусах огноо" style="flex:0 1 150px">
  </div>
  <p class="note" id="rc-cnt">${list.length} бүртгэл</p>
  <div id="rc-hlist">${rcListHtml(list, 'Тохирох бүртгэл алга.')}</div>`;
}

/* ---------- дэлгэрэнгүй ---------- */
function rcDetailBody(h){
  const atts = rcAttsOf(h.id), acks = rcAcksOf(h.id), canAck = rcIsRecipient(h) && !rcAcked(h);
  const sec = (t, v) => v ? `<div class="rc-sec"><h3>${t}</h3><p>${linkify(v)}</p></div>` : '';
  const att = a => { const k = rcKind(a.mime || ''), p = esc(a.path);
    if(k === 'vid') return `<div class="vid"><video controls preload="metadata" playsinline data-rc-src="${p}"></video><span class="fn" title="${esc(a.name)}">${esc(a.name)} · ${rcSize(a.size)}</span></div>`;
    return `<a href="#" target="_blank" rel="noopener" data-rc-href="${p}" data-name="${esc(a.name)}">${k === 'img' ? `<img alt="${esc(a.name)}" data-rc-src="${p}">` : `<span class="fi">${RCI.file}</span>`}<span class="fn" title="${esc(a.name)}">${esc(a.name)}</span><span class="faint">${rcSize(a.size)}</span></a>`; };
  return `<div class="rc-det">
    <div class="rc-meta"><span>Илгээсэн: <b>${rcWho(h.from_name, h.from_dept, h.from_roster)}</b></span><span>Хэнд: <b>${esc(h.to_label || h.to_value)}</b></span><span>Ээлж: <b>${fmtDate(h.shift_date)}</b></span><span>${rcTime(h.created_at)}</span></div>
    ${sec('Гүйцэтгэсэн ажил', h.done)}${sec('Үргэлжлүүлэх ажил', h.pending)}${sec('Анхаарах чухал мэдээлэл', h.info)}
    ${atts.length ? `<div class="rc-sec"><h3>Хавсралт (${atts.length})</h3><div class="rc-att">${atts.map(att).join('')}</div></div>` : ''}
    <div class="rc-sec"><h3>Хүлээн авалтын баталгаа</h3><div class="rc-ack">${acks.length ? acks.map(a => `<div class="rc-ack-i"><span class="chip chip-ok">${esc(a.name || a.email)}</span><span class="faint">${rcTime(a.acked_at)}</span>${a.note ? `<span>${esc(a.note)}</span>` : ''}</div>`).join('') : '<p class="note">Одоогоор хэн ч баталгаажуулаагүй.</p>'}</div></div>
    ${canAck ? `<div class="rc-ack-box"><div class="field"><label for="rc-ack-note">Тэмдэглэл (заавал биш)</label><input class="inp" id="rc-ack-note" maxlength="300" placeholder="Жишээ: Ойлголоо, үргэлжлүүлж байна"></div><button class="btn btn-primary rc-big" style="background:var(--ok);border-color:var(--ok)" data-act="rc-ack" data-id="${h.id}">Хүлээн авснаа батлах</button></div>` : ''}
  </div>`;
}
function rcShow(id){
  const h = RC.hs.find(x => x.id === id); if(!h) return;
  openModal({ title:h.subject, body:rcDetailBody(h), wide:true });
  rcFillUrls();
}
async function rcFillUrls(){
  const els = $$('#modal-root [data-rc-src], #modal-root [data-rc-href]'); if(!els.length) return;
  const now = Date.now(), need = [...new Set(els.map(e => e.dataset.rcSrc || e.dataset.rcHref))].filter(p => !(RC.urls[p] && RC.urls[p].exp > now + 60000));
  if(need.length && !DEMO){
    const { data, error } = await sb.storage.from(RC_BUCKET).createSignedUrls(need, 3600);
    if(error){ console.warn(error); toast('Хавсралтыг ачаалж чадсангүй', 'bad'); return; }
    for(const d of data || []) if(d.signedUrl) RC.urls[d.path] = { url:d.signedUrl, exp:now + 3600000 };
  }
  for(const e of els){ const p = e.dataset.rcSrc || e.dataset.rcHref, u = RC.urls[p]?.url; if(!u) continue;
    if(e.dataset.rcSrc){ e.src = u; continue; }
    // зураг: шинэ цонхонд харна; бусад файл: эх нэрээрээ татагдана
    e.href = e.querySelector('img') || DEMO ? u : u + (u.includes('?') ? '&' : '?') + 'download=' + encodeURIComponent(e.dataset.name || ''); }
}

/* ---------- хэрэглэгчид (админ) ---------- */
function rcMembers(){
  const l = [...RC.members].sort((a, b) => (b.active - a.active) || rcLc(a.dept).localeCompare(rcLc(b.dept)) || rcLc(a.roster).localeCompare(rcLc(b.roster)) || a.full_name.localeCompare(b.full_name, 'mn'));
  return `${rcHead('Хэрэглэгчид', `Ээлж солилтод эрхтэй ${RC.members.filter(m => m.active).length} хүн`, '<button class="btn" data-act="rc-mem-bulk">Олноор нэмэх</button><button class="btn btn-primary" data-act="rc-mem-edit">+ Хэрэглэгч нэмэх</button>')}
  <div class="panel panel-body"><p class="note">Энд нэмсэн хүн нэвтрэхийн тулд Supabase → <b>Authentication → Users → Add user</b> дээр ижил имэйлээр нэвтрэх эрх (нууц үг, Auto Confirm) үүсгэсэн байх ёстой. <b>Ахлах</b> бүх handover-ыг харна. <b>Сургалт харах</b> чагтгүй хүн сургалтын хэсгийг харахгүй.</p></div>
  <div class="panel tbl-wrap"><table class="tbl"><thead><tr><th>Нэр</th><th>Имэйл</th><th>Алба</th><th>Ээлж</th><th>Эрх</th><th>Сургалт харах</th><th>Төлөв</th><th></th></tr></thead><tbody>
  ${l.length ? l.map(m => `<tr ${m.active ? '' : 'class="old"'}><td>${esc(m.full_name)}</td><td>${esc(m.email)}</td><td>${esc(m.dept || '—')}</td><td>${m.roster ? 'Roster ' + esc(m.roster) : '—'}</td><td>${m.role === 'lead' ? '<span class="chip chip-acc">Ахлах</span>' : 'Ажилтан'}</td><td>${m.training_access ? 'Тийм' : '—'}</td><td>${m.active ? '<span class="chip chip-ok">Идэвхтэй</span>' : '<span class="chip chip-none">Идэвхгүй</span>'}</td><td class="num"><button class="btn btn-sm" data-act="rc-mem-edit" data-email="${esc(m.email)}">Засах</button></td></tr>`).join('') : '<tr><td colspan="8" class="empty">Хэрэглэгч нэмээгүй байна.</td></tr>'}
  </tbody></table></div>`;
}
function rcDeptList(){ return [...new Set([...(S.depts || []).map(d => d.name), ...RC.members.map(m => m.dept)].filter(Boolean))].sort(); }
function rcMemForm(m){
  const isNew = !m; m = m || { active:true, role:'member' };
  return `<form data-form="rc-mem" class="rc-form"><input type="hidden" name="is_new" value="${isNew ? 1 : ''}">
    <div class="field"><label for="rm-email">Имэйл (нэвтрэх)</label><input class="inp" id="rm-email" name="email" type="email" required value="${esc(m.email || '')}" ${isNew ? '' : 'readonly'}></div>
    <div class="field"><label for="rm-name">Овог нэр</label><input class="inp" id="rm-name" name="full_name" required value="${esc(m.full_name || '')}"></div>
    <div class="grid2"><div class="field"><label for="rm-dept">Алба</label><input class="inp" id="rm-dept" name="dept" list="rm-depts" value="${esc(m.dept || '')}" placeholder="BP, CP, MT…"><datalist id="rm-depts">${rcDeptList().map(d => `<option value="${esc(d)}">`).join('')}</datalist></div>
      <div class="field"><label for="rm-roster">Ээлж (Roster)</label><input class="inp" id="rm-roster" name="roster" value="${esc(m.roster || '')}" placeholder="A, B, C, D"></div></div>
    <div class="field"><label for="rm-role">Эрх</label><select class="inp" id="rm-role" name="role"><option value="member" ${m.role !== 'lead' ? 'selected' : ''}>Ажилтан — өөрт, ээлж, албандаа хамаарахыг харна</option><option value="lead" ${m.role === 'lead' ? 'selected' : ''}>Ахлах — бүх handover-ыг харна</option></select></div>
    <label class="check"><input type="checkbox" name="training_access" ${m.training_access ? 'checked' : ''}> Сургалтын хэсгийг бас харах</label>
    <label class="check"><input type="checkbox" name="active" ${m.active ? 'checked' : ''}> Идэвхтэй (чагтыг авбал нэвтрэх эрх хаагдана, түүх хадгалагдана)</label>
    <div class="m-foot"><button type="button" class="btn" data-act="close">Болих</button><button class="btn btn-primary" type="submit">Хадгалах</button></div></form>`;
}
async function rcUpsert(rows){
  if(DEMO){ for(const r of rows){ const i = RC.members.findIndex(m => m.email === r.email); if(i >= 0) RC.members[i] = { ...RC.members[i], ...r }; else RC.members.push({ role:'member', training_access:false, active:true, ...r }); } return rows.length; }
  const { data, error } = await sb.from('rc_members').upsert(rows, { onConflict:'email' }).select(); if(error) throw error;
  for(const r of data){ const i = RC.members.findIndex(m => m.email === r.email); if(i >= 0) RC.members[i] = r; else RC.members.push(r); }
  return data.length;
}
function rcParseBulk(txt){
  const rows = [], bad = [];
  for(const [i, line] of txt.split(/\r?\n/).entries()){
    if(!line.trim()) continue;
    const c = line.split(/\t|;|,/).map(x => x.trim());
    const ei = c.findIndex(x => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x));
    if(ei < 0){ if(i > 0 || !/имэйл|email/i.test(line)) bad.push(line); continue; }
    const rest = c.filter((_, j) => j !== ei);
    if(!rest[0]){ bad.push(line); continue; }
    rows.push({ email:c[ei].toLowerCase(), full_name:rest[0], dept:rest[1] || null, roster:(rest[2] || '').replace(/^roster\s*/i, '') || null });
  }
  return { rows, bad };
}

/* ---------- үйлдлүүд ---------- */
const RC_VIEWS = { home:rcHome, new:rcNew, in:rcIn, out:rcOut, hist:rcHist, members:rcMembers };
const RC_ACT = {
  'rc-nav': async a => { const v = a.dataset.v; if(RC.view === 'new' && v !== 'new' && RC.files.length && !await askConfirm('Сонгосон файлууд хадгалагдахгүй. Энэ хуудаснаас гарах уу?', 'Гарах')) return; if(v !== 'new') RC.files = []; RC.view = v; render(); window.scrollTo(0, 0); },
  'rc-refresh': async a => { a.disabled = true; await rcRefresh(); toast('Шинэчлэгдлээ'); },
  'rc-open': a => rcShow(Number(a.dataset.id)),
  'rc-inall': a => { RC.inAll = a.dataset.v === '1'; render(); },
  'rc-unfile': a => { RC.files.splice(Number(a.dataset.i), 1); $('#rc-files').innerHTML = rcFileChips(); },
  'rc-ack': async a => {
    const id = Number(a.dataset.id), note = $('#rc-ack-note')?.value.trim() || null; a.disabled = true;
    const r = await run(async () => {
      if(DEMO){ const me = RC.me || {}; RC.acks.push({ id:++RC.demoId, handover_id:id, email:rcEmail(), name:me.full_name, note, acked_at:new Date().toISOString() }); return true; }
      const { data, error } = await sb.from('rc_acks').insert({ handover_id:id, note }).select().single(); if(error) throw error; RC.acks.push(data); return true;
    }, 'Хүлээн авснаа баталлаа');
    if(!r){ a.disabled = false; return; }
    const h = RC.hs.find(x => x.id === id); $('#modal-root .m-body').innerHTML = rcDetailBody(h); rcFillUrls(); render();
  },
  'rc-mem-edit': a => { if(!S.admin) return; const m = a.dataset.email ? RC.members.find(x => x.email === a.dataset.email) : null; openModal({ title:m ? 'Хэрэглэгч засах' : 'Хэрэглэгч нэмэх', body:rcMemForm(m) }); },
  'rc-mem-bulk': () => { if(!S.admin) return; openModal({ title:'Хэрэглэгч олноор нэмэх', wide:true, body:`<form data-form="rc-bulk" class="rc-form">
    <p class="note">Excel-ээс 4 багана хуулж буулгана: <b>Имэйл · Овог нэр · Алба · Ээлж</b> (мөр бүр нэг хүн). Байгаа хүний нэр, алба, ээлж шинэчлэгдэнэ.</p>
    <textarea class="inp" name="txt" rows="10" style="font-family:var(--f-mono);font-size:13px" placeholder="bat@premiumconcrete.mn&#9;Б.Бат&#9;BP&#9;A"></textarea>
    <div class="m-foot"><button type="button" class="btn" data-act="close">Болих</button><button class="btn btn-primary" type="submit">Нэмэх</button></div></form>` }); }
};
const RC_FORMS = {
  'rc-new': f => rcSend(f),
  'rc-mem': async f => {
    if(!S.admin) return;
    const email = f.email.value.trim().toLowerCase();
    if(f.is_new.value && RC.members.some(m => m.email === email)) return toast('Энэ имэйл бүртгэлтэй байна', 'bad');
    const row = { email, full_name:f.full_name.value.trim(), dept:f.dept.value.trim() || null, roster:f.roster.value.trim().replace(/^roster\s*/i, '') || null,
      role:f.role.value, training_access:f.training_access.checked, active:f.active.checked, ...(f.is_new.value ? { added_by:rcEmail() } : {}) };
    if(await run(() => rcUpsert([row]), 'Хадгалагдлаа')){ closeModal(); render(); }
  },
  'rc-bulk': async f => {
    if(!S.admin) return;
    const { rows, bad } = rcParseBulk(f.txt.value);
    if(!rows.length) return toast('Имэйлтэй мөр олдсонгүй', 'bad');
    const n = await run(() => rcUpsert(rows.map(r => ({ ...r, added_by:rcEmail() }))));
    if(n == null) return;
    closeModal(); render(); toast(`${n} хэрэглэгч нэмэгдлээ / шинэчлэгдлээ`);
    if(bad.length) openModal({ title:'Танигдаагүй мөрүүд', body:`<p style="margin:0 0 8px">Дараах мөрөнд имэйл эсвэл нэр олдсонгүй:</p><pre style="white-space:pre-wrap;font-size:12.5px;margin:0">${esc(bad.join('\n'))}</pre><div class="m-foot"><button class="btn btn-primary" data-act="close">Ойлголоо</button></div>` });
  }
};

/* ---------- оролт ---------- */
document.addEventListener('change', ev => {
  const t = ev.target;
  if('rcfiles' in t.dataset && t.files?.length){ rcAddFiles([...t.files]); t.value = ''; }
  if('rckind' in t.dataset){ const box = $('#rc-to'); if(box) box.innerHTML = rcToSelect(t.value); }
  if(t.dataset.rch && ['kind','from','to'].includes(t.dataset.rch)) rcHistUpd(t);
});
document.addEventListener('input', ev => { if(ev.target.dataset?.rch === 'q') rcHistUpd(ev.target); });
function rcHistUpd(t){ RC.hf[t.dataset.rch] = t.value; const l = rcHistList(); const b = $('#rc-hlist'); if(b) b.innerHTML = rcListHtml(l, 'Тохирох бүртгэл алга.'); const c = $('#rc-cnt'); if(c) c.textContent = `${l.length} бүртгэл`; }

/* ---------- демо ---------- */
function rcSeedDemo(){
  const me = { email:'demo@premiumconcrete.mn', full_name:'Б.Бат', dept:'BP', roster:'B', role:'member', training_access:true, active:true };
  RC.me = me;
  RC.members = [me,
    { email:'temuulen@premiumconcrete.mn', full_name:'Г.Тэмүүлэн', dept:'BP', roster:'A', role:'member', active:true },
    { email:'saraa@premiumconcrete.mn', full_name:'Д.Сараа', dept:'BP', roster:'C', role:'member', active:true },
    { email:'enkhjin@premiumconcrete.mn', full_name:'О.Энхжин', dept:'MT', roster:'A', role:'member', active:true },
    { email:'bold@premiumconcrete.mn', full_name:'Н.Болд', dept:'BP', roster:null, role:'lead', active:true }];
  const d = (h, back = 0) => { const x = new Date(); x.setDate(x.getDate() - back); x.setHours(h, 5, 0, 0); return x.toISOString(); };
  RC.hs = [
    { id:3, created_at:d(7), shift_date:todayStr(), from_email:'temuulen@premiumconcrete.mn', from_name:'Г.Тэмүүлэн', from_dept:'BP', from_roster:'A', to_kind:'roster', to_value:'B', to_dept:'BP', to_label:'BP · Roster B', subject:'Ээлж хүлээлцэх — Roster A', done:'Ажлын талбайн үзлэг дууссан.\nСилос №2-ын түвшин шалгасан.', pending:'Хамгаалалтын хашлагын сайжруулалтыг үргэлжлүүлэх.', info:'Засварын талбайд түр тусгаарлалт хийсэн. Түлхүүр хяналтын самбарт.' },
    { id:2, created_at:d(6, 0), shift_date:todayStr(), from_email:'enkhjin@premiumconcrete.mn', from_name:'О.Энхжин', from_dept:'MT', from_roster:'A', to_kind:'dept', to_value:'BP', to_dept:null, to_label:'BP алба', subject:'Насос №3 засвар', done:'Битүүмжлэл сольсон.', pending:'Туршилтын ажиллагааг 2 цаг хянах.', info:'Даралт 4 бар-аас хэтрэхгүй байх.' },
    { id:1, created_at:d(19, 1), shift_date:addDays(todayStr(), -1), from_email:'demo@premiumconcrete.mn', from_name:'Б.Бат', from_dept:'BP', from_roster:'B', to_kind:'roster', to_value:'C', to_dept:'BP', to_label:'BP · Roster C', subject:'Ээлж хүлээлцэх — Roster B', done:'Агуулахын тооллого дууссан.', pending:'Бараа хүлээн авалт — 2 машин.', info:'Хаалга №2 гацдаг.' }
  ];
  RC.atts = [{ id:11, handover_id:3, path:'3/demo.pdf', name:'uzleg_hudas.pdf', size:320000, mime:'application/pdf', created_at:d(7) }];
  RC.urls['3/demo.pdf'] = { url:URL.createObjectURL(new Blob(['Демо файл'], { type:'text/plain' })), exp:Infinity };
  RC.acks = [{ id:21, handover_id:1, email:'saraa@premiumconcrete.mn', name:'Д.Сараа', note:'Ойлголоо', acked_at:d(19, 1) }];
}
