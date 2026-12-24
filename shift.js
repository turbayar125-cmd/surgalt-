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

const RC = { ready:false, ok:false, missing:false, me:null, members:[], hs:[], atts:[], acks:[], tasks:[], tlog:[], posts:[], pfiles:[], reacts:[], cmts:[], creacts:[], cdraft:{}, cOpen:{}, banners:[],
  hasTasks:true, hasBoard:true, hlog:[], cfiles:[], items:[], ifiles:[], newIt:{}, itF:'all', ivF:{ scope:'me', st:'todo' }, inF:'open', outF:'open', view:'home', files:[], inAll:false, tf:{ scope:'mine', st:'open' }, bArch:false,
  hf:{ q:'', kind:'all', from:'', to:'' }, urls:{}, loadedAt:0, loading:false, demoId:100 };
const RC_TST = { new:'Open', doing:'Open · Хийгдэж байна', review:'Хаах хүсэлт', done:'Completed', cancelled:'Цуцалсан' };
const RC_TCH = { new:'chip-bad', doing:'chip-bad', review:'chip-warn', done:'chip-ok', cancelled:'chip-none' };

const RCI = {
  home:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  new:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
  in:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z"/></svg>',
  out:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg>',
  hist:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
  ho:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg>',
  task:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  board:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h14a2 2 0 0 0 2-2V7.5L14.5 2H6a2 2 0 0 0-2 2v4"/><path d="M14 2v6h6"/><path d="M2 15h10M2 19h7M2 11h10"/></svg>',
  members:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg>',
  clip:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/></svg>',
  file:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>',
  cam:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
  ref:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15"/></svg>'
};

RCI.tasks = RCI.task;
RCI.more = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
RCI.bell = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
RCI.depts = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 10h.01M15 10h.01"/></svg>';

/* ---------- CSS ---------- */
(function rcStyle(){
  const css = `
.rc-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 14px;align-items:center;width:100%;text-align:left;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:12px 16px;cursor:pointer;font:inherit;color:inherit}
.rc-row:hover{border-color:var(--faint)}
.rc-row.unread{border-color:var(--bad);box-shadow:inset 3px 0 0 var(--bad)}
.rc-row.st-open{background:#fdecec;border-color:#f3b4b4}
.rc-row.st-open:hover{border-color:#e07a7a}
.rc-row.st-done{background:#e8f7ee;border-color:#9fd9b4}
.rc-row.st-done:hover{border-color:#5fbf86}
.rc-row.st-review{background:#fff4dc;border-color:#f0c56b}
.rc-row.st-review:hover{border-color:#d89a1c}
.rc-row.st-cancel{background:var(--surface-2);opacity:.8}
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
.rc-hero{background:#16324f;color:#fff;border-radius:14px;padding:20px 24px;display:flex;flex-wrap:wrap;gap:6px 16px;align-items:baseline}
.rc-hero h1{font-size:22px;color:#fff}
.rc-hero span{color:#b8c7da;font-size:14px}
.rc-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}
.rc-stat{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:16px 18px;text-align:left;cursor:pointer;font:inherit;color:inherit;display:flex;align-items:baseline;gap:12px}
.rc-stat:hover{border-color:var(--faint)}
.rc-stat b{font-size:32px;line-height:1;font-variant-numeric:tabular-nums;color:var(--c)}
.rc-stat span{color:var(--muted);font-weight:500}
.rc-menu{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.rc-mi{background:var(--surface);border:1px solid var(--line);border-left:4px solid var(--c);border-radius:12px;padding:16px 18px;text-align:left;cursor:pointer;font:inherit;color:inherit;display:flex;gap:12px;align-items:center;min-height:64px}
.rc-mi:hover{border-color:var(--c)}
.rc-mi b{display:block;color:var(--c);font-size:15px}
.rc-mi small{color:var(--muted);font-size:12.5px}
@media (max-width:620px){.rc-stats{grid-template-columns:1fr 1fr}.rc-menu{grid-template-columns:1fr}}
.rc-act{display:flex;flex-direction:column}
.rc-act button{display:flex;gap:10px;align-items:center;text-align:left;border:0;border-bottom:1px solid var(--line-2);background:none;padding:10px 2px;cursor:pointer;font:inherit;color:inherit}
.rc-act button:last-child{border-bottom:0}
.rc-act button:hover .tx{color:var(--accent)}
.rc-act .tm{color:var(--faint);font-size:12.5px;min-width:112px;flex:none}
.rc-tabs{display:flex;gap:6px;flex-wrap:wrap}
.rc-post{display:flex;flex-direction:column;gap:8px}
.rc-post.pinned{border-color:#e0a100;box-shadow:inset 3px 0 0 #e0a100}
.rc-post .bd{white-space:pre-wrap;overflow-wrap:anywhere}
/* ===== Newsfeed — Facebook маяг ===== */
.fb-wrap{max-width:820px;margin:0 auto;display:flex;flex-direction:column;gap:12px}
.fb-feed{display:flex;flex-direction:column;gap:14px}
.fb-comp,.fb-post{background:var(--surface);border:1px solid var(--line);border-radius:12px;box-shadow:0 1px 2px rgba(0,0,0,.06)}
.fb-comp{padding:12px 14px 6px}
.fb-comp-top{display:flex;gap:10px;align-items:center;padding-bottom:10px;border-bottom:1px solid var(--line-2)}
.fb-comp-in{flex:1;text-align:left;border:0;border-radius:999px;background:var(--surface-2);color:var(--muted);padding:11px 16px;font:inherit;font-size:15px;cursor:pointer}
.fb-comp-in:hover{filter:brightness(.97)}
.fb-comp-act{display:flex;gap:4px;padding-top:4px}
.fb-comp-act button,.fb-act{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;border:0;background:none;border-radius:8px;padding:9px 6px;font:inherit;font-weight:600;color:var(--muted);cursor:pointer}
.fb-comp-act button:hover,.fb-act:hover{background:var(--surface-2)}
.fb-post{padding:12px 0 4px;overflow:hidden}
.fb-post.pinned{border-color:#e0a100}
.fb-h{display:flex;gap:10px;align-items:flex-start;padding:0 16px}
.fb-who{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center}
.fb-who>b{font-size:15px}
.fb-sub{flex-basis:100%;display:flex;gap:4px;align-items:center;font-size:12.5px;color:var(--muted)}
.fb-menu{position:relative}
.fb-menu>summary{list-style:none;cursor:pointer;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;font-size:20px;color:var(--muted);line-height:1}
.fb-menu>summary::-webkit-details-marker{display:none}
.fb-menu>summary:hover{background:var(--surface-2)}
.fb-menu>div{position:absolute;right:0;top:38px;z-index:5;min-width:200px;background:var(--surface);border:1px solid var(--line);border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:6px;display:flex;flex-direction:column}
.fb-menu>div button{border:0;background:none;text-align:left;padding:9px 10px;border-radius:6px;font:inherit;cursor:pointer;color:var(--text)}
.fb-menu>div button:hover{background:var(--surface-2)}
.fb-menu>div button.bad{color:var(--bad)}
.fb-title{padding:10px 16px 0;font-weight:700;font-size:16px}
.fb-text{padding:8px 16px 4px;white-space:normal;overflow-wrap:anywhere;font-size:15px;line-height:1.45}
.fb-text.big{font-size:22px;line-height:1.3;padding:14px 16px 10px}
.fb-gal{display:grid;gap:3px;margin-top:10px;background:var(--line-2)}
.fb-gal.g1{grid-template-columns:1fr}
.fb-gal.g2{grid-template-columns:1fr 1fr}
.fb-gal.g3{grid-template-columns:2fr 1fr;grid-template-rows:1fr 1fr}
.fb-gal.g3 .fb-cell:first-child{grid-row:span 2}
.fb-gal.g4{grid-template-columns:1fr 1fr}
.fb-cell{position:relative;display:block;border:0;padding:0;margin:0;background:#111;cursor:zoom-in;overflow:hidden;min-height:0}
.fb-gal.g1 .fb-cell img,.fb-gal.g1 .fb-cell video{width:100%;max-height:620px;object-fit:contain;display:block;background:#111}
.fb-gal:not(.g1) .fb-cell{aspect-ratio:1}
.fb-gal.g3 .fb-cell{aspect-ratio:auto;height:100%}
.fb-gal.g3{height:min(420px,70vw)}
.fb-gal:not(.g1) img,.fb-gal:not(.g1) video{width:100%;height:100%;object-fit:cover;display:block}
.fb-more{position:absolute;inset:0;display:grid;place-items:center;background:rgba(0,0,0,.5);color:#fff;font-size:30px;font-weight:700}
.fb-docs{padding:8px 16px 0}
.fb-stats{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 16px 8px;font-size:14px;color:var(--muted)}
.fb-rs{display:flex;align-items:center;gap:6px;cursor:default}
.fb-ri{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--surface);font-size:13px;margin-right:-8px;box-shadow:0 0 0 2px var(--surface)}
.fb-rs>span:last-child{margin-left:8px}
.fb-ccount,.fb-cmore{border:0;background:none;color:var(--muted);font:inherit;font-size:14px;cursor:pointer;padding:0}
.fb-ccount:hover,.fb-cmore:hover{text-decoration:underline}
.fb-acts{display:flex;gap:4px;margin:0 12px;padding:2px 0;border-top:1px solid var(--line-2);border-bottom:1px solid var(--line-2)}
.fb-act .e{font-size:17px;line-height:1;filter:grayscale(1) opacity(.75)}
.fb-act.on .e{filter:none}
.fb-act.on{color:#1877f2}.fb-act.on.k-love{color:#f33e58}.fb-act.on.k-angry{color:#e9710f}.fb-act.on.k-haha,.fb-act.on.k-wow,.fb-act.on.k-sad{color:#f7b125}
.fb-rw{position:relative;flex:1;display:flex}
.fb-pick{position:absolute;left:4px;bottom:calc(100% + 6px);display:flex;gap:2px;padding:5px 7px;border-radius:999px;background:var(--surface);box-shadow:0 6px 24px rgba(0,0,0,.22);opacity:0;visibility:hidden;transform:translateY(8px) scale(.9);transform-origin:left bottom;transition:.18s;z-index:6}
.fb-pick button{border:0;background:none;font-size:28px;line-height:1;padding:2px;cursor:pointer;transition:transform .12s}
.fb-pick button:hover{transform:scale(1.3) translateY(-4px)}
@media (hover:hover){.fb-rw:hover .fb-pick{opacity:1;visibility:visible;transform:none;transition-delay:.35s}}
.fb-rw.open .fb-pick{opacity:1;visibility:visible;transform:none}
.fb-cs{display:flex;flex-direction:column;gap:8px;padding:10px 16px 10px}
.fb-cmore{align-self:flex-start;font-weight:600}
.fb-c{display:flex;gap:8px;align-items:flex-start}
.fb-cw{min-width:0;max-width:calc(100% - 40px)}
.fb-cb{background:var(--surface-2);border-radius:16px;padding:7px 12px;display:flex;flex-direction:column;overflow-wrap:anywhere;font-size:14px}
.fb-cb b{font-size:13px}
.fb-cm{display:flex;gap:12px;padding:3px 12px 0;font-size:12px;color:var(--muted)}
.fb-cm button{border:0;background:none;padding:0;font:inherit;font-weight:600;color:var(--muted);cursor:pointer}
.fb-cm button:hover{text-decoration:underline}
.fb-cf{display:flex;gap:8px;align-items:flex-end}
.fb-cf textarea{flex:1;resize:none;border-radius:18px;background:var(--surface-2);border-color:transparent;padding:8px 14px;min-height:36px;max-height:160px;font-size:14px;line-height:1.4}
.fb-send{border:0;background:none;color:#1877f2;padding:7px;border-radius:50%;cursor:pointer;display:grid;place-items:center}
.fb-send:hover{background:var(--surface-2)}
.fb-new .fb-h{padding:0}
.fb-new .rc-seg{flex-wrap:wrap}
.fb-ta{border:0;font-size:18px;resize:vertical;padding:6px 2px;min-height:120px;box-shadow:none !important}
.fb-addbar{display:flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:10px;padding:6px 10px}
.fb-addbar>span{flex:1;font-weight:600;font-size:14px}
.fb-addb{width:38px;height:38px;display:grid;place-items:center;border-radius:50%;cursor:pointer;font-size:21px}
.fb-addb:hover{background:var(--surface-2)}
.fb-postbtn{width:100%;justify-content:center;padding:10px}
.rc-fthumb{width:44px;height:44px;object-fit:cover;border-radius:6px;flex:none}
.fb-thumbs:empty{display:none}
.fb-lb{position:relative;background:#111;border-radius:10px;display:grid;place-items:center;min-height:300px}
.fb-lb img{max-width:100%;max-height:78vh;display:block}
.fb-lbn{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.85);font-size:28px;line-height:1;cursor:pointer}
.fb-lbn.prev{left:10px}.fb-lbn.next{right:10px}
.fb-lbc{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);color:#fff;font-size:13px;background:rgba(0,0,0,.5);padding:2px 10px;border-radius:999px}
@media (max-width:760px){.fb-wrap{margin:0 -6px}.fb-comp,.fb-post{border-radius:10px}.fb-text.big{font-size:20px}}
/* Онцлох хүн — урсдаг мөр (Тайлбар) */
.sp-tick{position:relative;z-index:6;align-self:stretch;margin:-18px 0 22px;overflow:hidden;background:linear-gradient(90deg,#a87412,#f0c24b 20%,#ffe08a 50%,#f0c24b 80%,#a87412);box-shadow:0 3px 10px rgba(0,0,0,.4);transform:rotate(-3deg) scale(1.06)}
.sp-tick-in{display:flex;width:max-content;animation:spTick 12s linear infinite}
.sp-tick-in span{padding:6px 10px;font-weight:800;font-size:14px;color:#3b1d05;white-space:nowrap;letter-spacing:.02em}
.sp-tick-in i{font-style:normal;color:#c8102e;align-self:center}
@keyframes spTick{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.mb-mini .sp-tick-in span{font-size:10px;padding:3px 6px}
@media (prefers-reduced-motion:reduce){.sp-tick-in{animation:none}}
/* Цасанхүү */
.sp-mas{position:absolute;right:3%;bottom:-2px;width:36%;z-index:5;filter:drop-shadow(0 6px 8px rgba(0,0,0,.45));transform-origin:50% 100%;animation:spPeek 6s ease-in-out infinite}
@keyframes spPeek{0%,100%{transform:translateY(18%) rotate(6deg)}18%,70%{transform:translateY(0) rotate(-4deg)}80%{transform:translateY(4%) rotate(2deg)}}
.sp-mas-arm{transform-origin:96px 78px;animation:spWave 1.1s ease-in-out infinite alternate}
@keyframes spWave{from{transform:rotate(-14deg)}to{transform:rotate(16deg)}}
.sp-mas-eyes{transform-origin:60px 52px;animation:spBlink 4.2s infinite}
@keyframes spBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
.mb-mini .sp-mas{width:34%}
@media (prefers-reduced-motion:reduce){.sp-mas,.sp-mas-arm,.sp-mas-eyes{animation:none}}
/* Сэтгэгдлийн зураг */
.fb-cam{display:grid;place-items:center;color:#65676b;cursor:pointer}
.fb-cam:hover{color:#45bd62}
.fb-cimg{display:block;margin-top:4px;border:0;padding:0;background:none;cursor:zoom-in;border-radius:14px;overflow:hidden;max-width:260px}
.fb-cimg img{display:block;max-width:260px;max-height:260px;object-fit:cover;border-radius:14px}
.fb-cb.noimgtxt{padding-bottom:5px}
.fb-cprev{position:relative;align-self:flex-start;margin-left:40px}
.fb-cprev img{display:block;max-width:140px;max-height:140px;border-radius:10px;object-fit:cover;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.fb-cprev button{position:absolute;top:-8px;right:-8px;width:26px;height:26px;border-radius:50%;border:0;background:#3a3b3c;color:#fff;cursor:pointer;font-size:13px}
/* Сэтгэгдлийн reaction, emoji, @дурдах */
.fb-cb{position:relative}
.fb-wrap .fb-cm{padding-top:6px}
.fb-cbadge{position:absolute;right:-12px;bottom:-9px;z-index:1;display:flex;align-items:center;gap:2px;background:#fff;border-radius:999px;padding:1px 5px 1px 3px;font-size:12px;box-shadow:0 1px 3px rgba(0,0,0,.25);cursor:default}
.fb-cbadge small{font-size:11.5px;color:#65676b;margin-left:2px}
.fb-crw{position:relative;display:inline-flex}
.fb-clike{border:0;background:none;padding:0;font:inherit;font-weight:700;color:#65676b;cursor:pointer}
.fb-clike:hover{text-decoration:underline}
.fb-clike.on{color:#1877f2}.fb-clike.on.k-love{color:#f33e58}.fb-clike.on.k-angry{color:#e9710f}.fb-clike.on.k-haha,.fb-clike.on.k-wow,.fb-clike.on.k-sad{color:#f7b125}
.fb-crw .fb-pick{left:-6px;bottom:calc(100% + 4px)}
.fb-crw .fb-pick button{font-size:24px}
@media (hover:hover){.fb-crw:hover .fb-pick{opacity:1;visibility:visible;transform:none;transition-delay:.35s}}
.fb-crw.open .fb-pick{opacity:1;visibility:visible;transform:none}
.fb-at{border:0;background:#e7f0fd;color:#1877f2;font:inherit;font-weight:600;padding:0 3px;border-radius:4px;cursor:pointer}
.fb-at:hover{text-decoration:underline}
.fb-emo-b{border:0;background:none;font-size:20px;line-height:1;padding:6px;border-radius:50%;cursor:pointer;filter:grayscale(.2)}
.fb-emo-b:hover{background:var(--surface-2)}
.fb-emo{position:fixed;z-index:9999;width:292px;display:grid;grid-template-columns:repeat(8,1fr);gap:2px;padding:8px;background:#fff;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.25)}
.fb-emo button{border:0;background:none;font-size:22px;line-height:1;padding:4px 0;border-radius:6px;cursor:pointer}
.fb-emo button:hover{background:#f0f2f5;transform:scale(1.15)}
.fb-atbox{position:fixed;z-index:9999;width:280px;max-width:calc(100vw - 16px);background:#fff;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.25);padding:6px;display:flex;flex-direction:column;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
.fb-atbox button{display:flex;align-items:center;gap:10px;border:0;background:none;text-align:left;padding:6px 8px;border-radius:8px;font:inherit;color:#050505;cursor:pointer}
.fb-atbox button.on,.fb-atbox button:hover{background:#e7f0fd}
.fb-atbox span{display:flex;flex-direction:column;min-width:0}.fb-atbox b{font-size:14px;font-weight:600}.fb-atbox small{font-size:12px;color:#65676b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* Шинэ он хүртэл тоолуур */
.fb-right>*{flex-shrink:0}
.ny-cd{position:relative;overflow:hidden;flex:none;border-radius:12px;padding:14px 14px 16px;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;background:radial-gradient(90% 80% at 80% 0%,#2a5a96 0%,#13305a 50%,#0b1a33 100%);box-shadow:0 2px 10px rgba(0,0,0,.18);margin-bottom:12px}
.ny-cd::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(1.6px 1.6px at 12% 30%,#fff 50%,transparent),radial-gradient(1.2px 1.2px at 40% 12%,#fff 50%,transparent),radial-gradient(1.8px 1.8px at 72% 40%,#fff 50%,transparent),radial-gradient(1.2px 1.2px at 90% 78%,#fff 50%,transparent),radial-gradient(1.6px 1.6px at 25% 85%,#fff 50%,transparent),radial-gradient(1.2px 1.2px at 58% 70%,#fff 50%,transparent);opacity:.7;animation:nyCdSnow 8s linear infinite}
@keyframes nyCdSnow{from{background-position:0 -80px}to{background-position:0 80px}}
.ny-cd-h{position:relative;font-size:14px;font-weight:600;opacity:.92;margin-bottom:10px}
.ny-cd-h b{color:#ffd34d;font-size:16px}
.ny-cd-row{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.ny-cd-c{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);border-radius:10px;padding:8px 2px 6px;text-align:center;backdrop-filter:blur(2px)}
.ny-cd-c b{display:block;font-size:26px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;color:#fff}
.ny-cd-c:first-child b{color:#ffd34d}
.ny-cd-c small{display:block;font-size:11px;opacity:.75;margin-top:4px}
.ny-cd-c b.flip{animation:nyFlip .45s ease}
@keyframes nyFlip{0%{transform:translateY(-6px);opacity:.2}100%{transform:none;opacity:1}}
.ny-cd-done{position:relative;font-size:20px;font-weight:800;text-align:center;padding:10px 0;color:#ffd34d}
.ny-cd.slim{display:none;margin:0;border-radius:8px;padding:10px 12px}
.ny-cd.slim .ny-cd-h{margin-bottom:6px;font-size:13px}.ny-cd.slim .ny-cd-c b{font-size:20px}.ny-cd.slim .ny-cd-c{padding:6px 2px 5px}
@container (max-width:939px){.ny-cd.slim{display:block}}
@media (max-width:760px){.ny-cd.slim{border-radius:0}}
@media (prefers-reduced-motion:reduce){.ny-cd::before,.ny-cd-c b.flip{animation:none}}
/* Баннер */
.mb{display:flex;flex-direction:column;gap:12px;margin-bottom:8px}
.mb-card{position:relative;border-radius:12px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,.18);aspect-ratio:3/4;background:#0f2238;flex:none}
.mb-slide{position:absolute;inset:0;display:flex;flex-direction:column;color:#fff;opacity:0;visibility:hidden;transition:opacity .6s,visibility .6s}
.mb-slide.on{opacity:1;visibility:visible}
.mb-slide>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mb-in{position:relative;flex:1;display:flex;flex-direction:column;padding:18px 18px 26px}
.mb-slide.img .mb-in{background:linear-gradient(transparent 40%,rgba(0,0,0,.72))}
.mb-tag{align-self:flex-start;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);font-size:11px;font-weight:700;letter-spacing:.12em;padding:4px 9px;border-radius:999px;text-transform:uppercase}
.mb-art{font-size:72px;line-height:1;margin:auto 0 10px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.35))}
.mb-t{font-size:22px;font-weight:800;line-height:1.15}
.mb-s{font-size:13.5px;opacity:.9;margin-top:8px;line-height:1.4}
.mb-btn{margin-top:14px;align-self:flex-start;background:#fff;color:#0f2238;font-weight:700;font-size:13px;padding:8px 14px;border-radius:8px}
.mb-hit{position:absolute;inset:0;border:0;background:none;cursor:pointer;z-index:1}
.mb-hit:focus-visible{outline:3px solid #ffd34d;outline-offset:-3px}
.mb-logo{position:absolute;right:14px;top:14px;color:#fff;font-weight:700;font-size:12.5px;opacity:.9;pointer-events:none;text-shadow:0 1px 3px rgba(0,0,0,.4)}
.mb-dots{position:absolute;left:0;right:0;bottom:9px;display:flex;justify-content:center;gap:6px;z-index:2}
.mb-dots button{width:7px;height:7px;padding:0;border:0;border-radius:4px;background:rgba(255,255,255,.5);cursor:pointer;transition:width .3s}
.mb-dots button.on{background:#fff;width:20px}
.mb-admin{align-self:flex-start;margin-left:4px}
.mb-strip{display:none;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;padding:2px 2px 6px;scrollbar-width:none}
.mb-strip::-webkit-scrollbar{display:none}
.mb-mini{width:150px;scroll-snap-align:start}
.mb-mini .mb-in{padding:12px 12px 14px}.mb-mini .mb-t{font-size:15px}.mb-mini .mb-s{display:none}.mb-mini .mb-art{font-size:44px}.mb-mini .mb-btn{display:none}.mb-mini .mb-tag{font-size:9px}
@container (max-width:939px){.mb-strip{display:flex}}
.mb-row2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.mb-acts{display:flex;justify-content:space-between;gap:8px}
.mb-list{display:flex;flex-direction:column;gap:8px;margin:10px 0 14px}
.mb-row{display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:10px;padding:8px}
.mb-thumb{width:42px;height:56px;border-radius:6px;overflow:hidden;display:grid;place-items:center;font-size:22px;flex:none;background:#eee}
.mb-thumb img{width:100%;height:100%;object-fit:cover}
.mb-rowt{flex:1;min-width:0;display:flex;flex-direction:column}.mb-rowt b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mb-rowt small{color:var(--muted)}
@media (max-width:760px){.mb-strip{padding:8px 12px;background:#fff}}
@media (prefers-reduced-motion:reduce){.mb-slide{transition:none}}
/* Онцлох хүн — гацуурын мөчрөөс унжсан бөмбөлөг */
.mb-card{container-type:inline-size}
.mb-slide.sp{background:radial-gradient(90% 55% at 50% 42%,#2a1640 0%,#170c28 45%,#0b0716 100%);align-items:center;overflow:hidden}
.sp-bokeh{position:absolute;inset:0;background:radial-gradient(18px 18px at 14% 22%,rgba(255,200,90,.35),transparent 70%),radial-gradient(26px 26px at 84% 16%,rgba(255,90,110,.28),transparent 70%),radial-gradient(14px 14px at 78% 66%,rgba(255,215,120,.35),transparent 70%),radial-gradient(22px 22px at 12% 70%,rgba(120,200,255,.22),transparent 70%),radial-gradient(12px 12px at 60% 88%,rgba(255,215,120,.3),transparent 70%),radial-gradient(30px 30px at 30% 92%,rgba(255,90,110,.18),transparent 70%);animation:spBokeh 7s ease-in-out infinite alternate}
@keyframes spBokeh{to{transform:translateY(-10px);opacity:.75}}
.sp-tw{position:absolute;width:10px;height:10px;transform:scale(var(--s));pointer-events:none;background:radial-gradient(circle,#fff 0 18%,transparent 20%),linear-gradient(#fff,#fff) 50% 50%/1.5px 100% no-repeat,linear-gradient(#fff,#fff) 50% 50%/100% 1.5px no-repeat;filter:drop-shadow(0 0 4px #ffe08a);animation:spTw 2.4s var(--d) ease-in-out infinite}
@keyframes spTw{0%,100%{opacity:.15;transform:scale(calc(var(--s) * .5)) rotate(0)}50%{opacity:1;transform:scale(var(--s)) rotate(45deg)}}
.sp-br{position:absolute;left:-4%;top:-6px;width:108%;height:auto;z-index:3;filter:drop-shadow(0 4px 4px rgba(0,0,0,.45))}
.sp-hang{position:relative;width:100%;flex:1;display:flex;justify-content:center;padding-top:44px;z-index:4}
.sp-swing{position:relative;display:flex;flex-direction:column;align-items:center;transform-origin:50% 0;animation:spSwing 3.4s ease-in-out infinite alternate}
@keyframes spSwing{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}
.sp-bow{width:60px;height:35px;flex:none;margin-bottom:-6px;position:relative;z-index:2;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}
.sp-str{display:block;width:3px;height:16px;background:linear-gradient(90deg,#a87412,#ffe08a,#a87412)}
.sp-glow{position:absolute;left:50%;top:70px;width:200px;height:200px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,200,90,.38),transparent 65%);pointer-events:none;animation:spGlow 3s ease-in-out infinite alternate}
@keyframes spGlow{to{opacity:.55;transform:translateX(-50%) scale(1.08)}}
.sp-orn{position:relative;width:min(150px,56cqw);aspect-ratio:1;transform-style:preserve-3d;animation:spSpin 10s ease-in-out infinite;margin-top:10px}
@keyframes spSpin{0%,64%{transform:rotateY(0)}74%,90%{transform:rotateY(180deg)}100%{transform:rotateY(360deg)}}
.sp-face{position:absolute;inset:0;border-radius:50%;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 14px 30px rgba(0,0,0,.55),0 0 0 4px #f0c24b,0 0 0 6px #8a5a0a,0 0 22px 6px rgba(255,200,90,.35)}
.sp-front{background:#2a1640}
.sp-front img{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover;object-position:50% 22%}
.sp-ph{position:absolute;inset:0;display:grid;place-items:center;font-size:56px}
.sp-gloss{position:absolute;inset:0;border-radius:50%;background:radial-gradient(38% 26% at 30% 20%,rgba(255,255,255,.6),transparent 70%),radial-gradient(70% 70% at 50% 50%,transparent 62%,rgba(0,0,0,.35));pointer-events:none}
.sp-back{transform:rotateY(180deg);background:radial-gradient(circle at 35% 30%,#ff6b7a,#c8102e 45%,#7a0716);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#ffe08a}
.sp-back::before{content:"";position:absolute;left:0;right:0;top:44%;height:14%;background:repeating-linear-gradient(90deg,#f0c24b 0 6px,#a87412 6px 8px);opacity:.85}
.sp-back b{position:relative;font-size:30px;line-height:1;margin-top:-18%}.sp-back small{position:relative;font-weight:800;letter-spacing:.08em;margin-top:26%;color:#fff}
.sp-cap{position:absolute;left:50%;top:-13px;width:30px;height:17px;transform:translateX(-50%);border-radius:5px 5px 3px 3px;background:linear-gradient(90deg,#8a5a0a,#ffe08a 45%,#c99a1c 60%,#8a5a0a);z-index:3;box-shadow:0 2px 3px rgba(0,0,0,.5)}
.sp-txt{position:relative;z-index:2;align-self:stretch;text-align:center;padding:6px 14px 28px}
.sp-tag{font-size:10.5px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:#f0c24b}
.sp-name{font-family:Georgia,"Times New Roman",serif;font-style:italic;font-weight:700;font-size:clamp(34px,17cqw,52px);line-height:1.05;margin-top:2px;background:linear-gradient(180deg,#fff6d6 0%,#f7d774 45%,#c99a1c 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 6px rgba(0,0,0,.5))}
.sp-sub{font-size:13px;color:#e9dcff;opacity:.85;margin-top:2px}
.mb-card:has(.sp.on) .mb-logo{opacity:0}
.mb-mini .sp-orn{width:78px}.mb-mini .sp-glow{width:110px;height:110px;top:50px}.mb-mini .sp-name{font-size:24px}.mb-mini .sp-tag{font-size:7.5px;letter-spacing:.1em}.mb-mini .sp-bow{width:36px;height:21px}.mb-mini .sp-hang{padding-top:14px}
@media (prefers-reduced-motion:reduce){.sp-swing,.sp-orn,.sp-bokeh,.sp-tw,.sp-glow{animation:none}}
/* Newsfeed: өргөн дэлгэц дээр 3 багана (зүүн — товчлол, баруун — хамт олон) */
.fb-cq{container-type:inline-size}
.wrap:has(> .fb-cq){max-width:1180px}
.fb-shell{display:grid;grid-template-columns:minmax(0,820px);justify-content:center;gap:28px;align-items:start}
.fb-shell .fb-wrap{margin:0;width:100%}
.fb-right{display:none;position:sticky;top:16px;max-height:calc(100vh - 32px);overflow:auto;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#050505;scrollbar-width:thin}
@container (min-width:940px){.fb-shell{grid-template-columns:minmax(0,820px) 300px}.fb-right{display:flex;flex-direction:column;gap:2px}}
.fb-nav,.fb-ct,.fb-pin{display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;text-align:left;font:inherit;color:inherit;padding:8px;border-radius:8px;cursor:pointer}
.fb-nav:hover,.fb-ct:hover,.fb-pin:hover{background:#e4e6eb}
.fb-nav{font-size:15px;font-weight:500}
.fb-nav-ic{width:36px;height:36px;border-radius:50%;background:#e7f0fd;color:#1877f2;display:grid;place-items:center;flex:none}
.fb-nav-ic svg{width:18px;height:18px}
.fb-nav-n{margin-left:auto;background:#e41e3f;color:#fff;font-size:12px;font-weight:700;border-radius:999px;padding:1px 7px}
.fb-me>span,.fb-ct>span{display:flex;flex-direction:column;min-width:0}
.fb-me b,.fb-ct b{font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fb-ct b{font-size:14px;font-weight:500}
.fb-me small,.fb-ct small,.fb-pin small{color:#65676b;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fb-ct.on{background:#e7f0fd}
.fb-side-h{display:flex;justify-content:space-between;align-items:center;color:#65676b;font-weight:600;font-size:16px;padding:14px 8px 6px}
.fb-side-h span{font-size:13px;font-weight:500}
.fb-pin{flex-direction:column;align-items:flex-start;gap:2px}
.fb-pin b{font-weight:500;font-size:14px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.fb-search{margin:2px 8px 6px;padding:8px 14px;border-radius:999px;border:0;background:#e4e6eb;font:inherit;font-size:14px;outline:none}
.fb-search:focus{box-shadow:0 0 0 2px #1877f2}
.fb-cts{display:flex;flex-direction:column;gap:1px}
.fb-hr{border:0;border-top:1px solid #ced0d4;margin:8px}
.fb-foot{color:#8a8d91;font-size:12px;padding:16px 8px 4px}
.fb-filter{display:flex;align-items:center;gap:10px;background:#fff;border-radius:8px;box-shadow:0 1px 2px rgba(0,0,0,.2);padding:10px 14px;font-size:15px}
.fb-filter>span{flex:1}
.fb-flash{animation:fbFlash 1.6s ease}
@keyframes fbFlash{0%,40%{box-shadow:0 0 0 3px #1877f2}100%{box-shadow:0 1px 2px rgba(0,0,0,.2)}}
/* Newsfeed v2 — Facebook-ийн өнгө, фонт, мобайл дээр ирмэгээс ирмэг хүртэл */
.fb-wrap{--fb-blue:#1877f2;--fb-text:#050505;--fb-sub:#65676b;--fb-hover:#f2f2f2;--fb-bub:#f0f2f5;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:var(--fb-text);max-width:820px}
.main:has(> .fb-wrap),.main:has(.fb-wrap){background:#f0f2f5}
.fb-top{display:flex;align-items:center;gap:8px;padding:2px 2px 4px}
.fb-top h1{flex:1;margin:0;font-size:24px;font-weight:800;letter-spacing:-.01em}
.fb-chip{border:0;background:#e4e6eb;color:var(--fb-text);font:inherit;font-weight:600;font-size:14px;padding:7px 12px;border-radius:999px;cursor:pointer}
.fb-chip:hover{filter:brightness(.95)}
.fb-round{width:36px;height:36px;border-radius:50%;border:0;background:#e4e6eb;color:var(--fb-text);display:grid;place-items:center;cursor:pointer}
.fb-round:hover{filter:brightness(.95)}
.fb-wrap .fb-comp,.fb-wrap .fb-post{border:0;border-radius:8px;box-shadow:0 1px 2px rgba(0,0,0,.2);background:#fff}
.fb-wrap .fb-comp-in{background:var(--fb-bub);color:var(--fb-sub);font-size:16px}
.fb-wrap .fb-comp-in:hover{background:#e4e6eb;filter:none}
.fb-comp-ph{display:none;border:0;background:none;padding:6px;border-radius:50%;cursor:pointer}
.fb-wrap .fb-comp-act button{color:var(--fb-sub);font-size:15px}
.fb-wrap .fb-comp-act button:hover,.fb-wrap .fb-act:hover{background:var(--fb-hover)}
.fb-wrap .fb-who>b{font-size:15px;font-weight:600;color:var(--fb-text)}
.fb-wrap .fb-sub{font-size:13px;color:var(--fb-sub)}
.fb-wrap .fb-text{font-size:15px;line-height:1.34;color:var(--fb-text)}
.fb-wrap .fb-text.big{font-size:24px;line-height:1.25;font-weight:400}
.fb-seemore{border:0;background:none;padding:0;font:inherit;font-weight:600;color:var(--fb-text);cursor:pointer}
.fb-seemore:hover{text-decoration:underline}
.fb-wrap .fb-stats{color:var(--fb-sub);font-size:15px;padding:10px 16px}
.fb-wrap .fb-ri{width:18px;height:18px;font-size:12px}
.fb-wrap .fb-acts{border-bottom:0;margin:0 16px;padding:4px 0}
.fb-wrap .fb-act{color:var(--fb-sub);font-size:15px;padding:8px 4px;border-radius:6px}
.fb-wrap .fb-act svg{flex:none}
.fb-wrap .fb-act.on{color:var(--fb-blue)}
.fb-wrap .fb-cs{border-top:1px solid #ced0d4;margin:0 16px;padding:10px 0}
.fb-wrap .fb-cs:empty{display:none}
.fb-wrap .fb-cb{background:var(--fb-bub);border-radius:18px}
.fb-wrap .fb-cb b{font-weight:600;color:var(--fb-text)}
.fb-wrap .fb-cm{color:var(--fb-sub)}
.fb-wrap .fb-cf textarea{background:var(--fb-bub)}
.fb-wrap .fb-send{color:var(--fb-blue)}
.fb-wrap .fb-ccount,.fb-wrap .fb-cmore{color:var(--fb-sub);font-size:15px}
.fb-empty{padding:40px 16px;text-align:center;color:var(--fb-sub)}
.fb-wrap .fb-gal{background:#fff}
@media (max-width:760px){
  .shell.rc .wrap:has(> .fb-cq){padding-left:0;padding-right:0;padding-top:8px}
  .fb-wrap{max-width:none;gap:8px}
  .fb-cq{margin-top:-8px;margin-left:calc(-1 * max(16px,env(safe-area-inset-left,0px)));margin-right:calc(-1 * max(16px,env(safe-area-inset-right,0px)))}
  .fb-top{display:none}
  .fb-wrap .fb-comp,.fb-wrap .fb-post{border-radius:0;box-shadow:none}
  .fb-feed{gap:8px}
  .fb-comp{padding:10px 12px}.fb-comp-top{border-bottom:0;padding-bottom:0}
  .fb-comp-act{display:none}
  .fb-comp-ph{display:grid;place-items:center}
  .fb-wrap .fb-h{padding:0 12px}.fb-wrap .fb-text{padding-left:12px;padding-right:12px}.fb-wrap .fb-title{padding-left:12px;padding-right:12px}
  .fb-wrap .fb-stats{padding:10px 12px}.fb-wrap .fb-acts,.fb-wrap .fb-cs{margin:0 12px}
  .fb-wrap .fb-text.big{font-size:22px}
}
.rc-tlog{display:flex;flex-direction:column;gap:6px;border-left:2px solid var(--line);padding-left:12px}
.rc-tlog div{font-size:13.5px}
.chip-hi{background:var(--bad-soft);color:var(--bad)}
.rc-due-bad{color:var(--bad);font-weight:600}
.rc-alert{display:flex;gap:10px;align-items:center;border-radius:12px;padding:12px 16px;font-size:14.5px}
.rc-alert span{flex:1}
.rc-alert.bad{background:#fdecec;color:#7f1d1d;border:1px solid #f3b4b4}
.rc-alert.warn{background:#fff4dc;color:#7a4500;border:1px solid #f0c56b}
.rc-sum{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
@media (max-width:620px){.rc-sum{grid-template-columns:1fr 1fr}}
.rc-iv .rc-itr{grid-template-columns:76px minmax(0,1.3fr) minmax(0,1fr) 120px 170px}
.rc-iv .rc-itr.late{box-shadow:inset 3px 0 0 #b91c1c}
.rc-ivh{display:flex;flex-direction:column;min-width:0}
.rc-ivh .btn-link{text-align:left;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rc-ivh small{font-size:11.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media (max-width:820px){.rc-iv .rc-itr{grid-template-columns:64px minmax(0,1fr) 150px}.rc-iv .rc-itr>span:nth-child(3),.rc-iv .rc-itr>span:nth-child(4){grid-column:2/4}.rc-iv .rc-ith{display:none}}
.rc-sec{font-size:15px;margin:18px 0 8px;display:flex;gap:6px;align-items:baseline}
.rc-sec:first-of-type{margin-top:6px}
.rc-2col{display:grid;grid-template-columns:1fr 1fr;gap:0;align-items:stretch}
.rc-2col>section{min-width:0;display:flex;flex-direction:column;padding-right:18px}
.rc-2col>section+section{border-left:2px solid var(--line);padding:0 0 0 18px}
.rc-2col>section>.rc-list,.rc-2col>section>.panel{flex:1;overflow-y:auto;max-height:calc(100vh - 320px);min-height:200px;padding:2px 6px 8px 2px;scrollbar-gutter:stable}
.rc-2col .rc-sec{margin-top:6px}
.rc-2col .rc-row{grid-template-columns:minmax(0,1fr)}
.rc-2col .rc-row>span:last-child{justify-content:flex-start;flex-wrap:wrap}
@media (max-width:900px){.rc-2col{grid-template-columns:1fr}.rc-2col>section{padding:0}.rc-2col>section+section{border-left:0;border-top:2px solid var(--line);padding:8px 0 0;margin-top:14px}.rc-2col>section>.rc-list,.rc-2col>section>.panel{max-height:none;min-height:0;overflow:visible}}
.rc-ppw.picked .search,.rc-ppw.picked .rc-pp-i:not(:has(input:checked)){display:none}
.rc-ppw.picked .rc-pp{max-height:none;grid-template-columns:minmax(0,340px)}
.rc-ppw:not(.picked) .rc-pp-chg{display:none}
.rc-pp-chg{margin-top:8px}
.rc-conf{background:#2b2f3a;color:#fff;border-color:#2b2f3a;display:inline-flex;align-items:center;gap:4px}
.rc-conf svg{width:12px;height:12px}
.rc-conf-box{background:#eef0f4;border:1px solid #c9ced8}
.rc-conf-box svg{width:15px;height:15px;vertical-align:-2px}
.rc-dgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin-bottom:18px}
.rc-dcard{display:flex;flex-direction:column;gap:4px;text-align:left;border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--surface);cursor:pointer;font:inherit;color:inherit}
.rc-dcard:hover{border-color:var(--faint)}
.rc-dcard.on{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent-soft);background:var(--accent-soft)}
.rc-dcard .n{font-weight:700;font-size:16px}
.rc-dcard .p{color:var(--muted);font-size:12px}
.rc-dcard .s{font-size:11px;color:var(--muted);display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-top:4px}
.rc-dcard .s>span{display:flex;flex-direction:column;background:var(--bg);border-radius:8px;padding:4px 6px}
.rc-dcard .s b{font-size:17px;line-height:1.2}
.rc-dcard .s .o{color:#c0262d}.rc-dcard .s .r{color:#b26a00}.rc-dcard .s .d{color:#1f8a4c}
.rc-dcard .x{font-size:12px;display:flex;gap:4px 10px;align-items:center;flex-wrap:wrap;color:var(--fg);margin-top:2px}
.rc-dcard .x svg{width:12px;height:12px;vertical-align:-1px}.rc-dcard .x em{font-style:normal;color:#c0262d;font-weight:600}
.rc-dhead{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:4px 0 12px}
.rc-dhead h2{font-size:18px;margin:0}
.rc-dhead .btn svg{width:13px;height:13px;vertical-align:-2px}
.rc-notif-ask{background:#e8f1fb;border:1px solid #b9d3f0;color:#123a63}
.rc-notif-ask svg{flex:none}
.rc-bell.on{color:#7ee2a8}.rc-bell.off{opacity:.6}
.rc-bell:not(.on):not(.off){color:#ffd166}
.rc-del{color:#b42318;border-color:#f1c0bb;background:transparent}
.rc-del:hover{background:#fdecea}
.rc-mbar,.rc-tabbar{display:none}
@media (max-width:760px){
  body.in-app{background:var(--bg)}
  .shell.rc,.shell.tr{display:block}
  .shell.rc>.side,.shell.tr>.side{display:none}
  .shell.tr .main{padding-bottom:calc(84px + env(safe-area-inset-bottom,0px))}
  .shell.tr .wrap{padding:14px 14px 0;gap:14px}
  .shell.tr .page-head h1{font-size:21px}
  .shell.tr .page-head p{font-size:13px}
  .shell.tr .inp,.shell.tr select.inp,.shell.tr textarea.inp{font-size:16px}
  .shell.tr .demo-bar span,.shell.rc .demo-bar span{display:none}
  .rc-mbar{display:flex;align-items:center;gap:10px;position:sticky;top:0;z-index:30;padding:calc(8px + env(safe-area-inset-top,0px)) 14px 8px;background:#0f2238;color:#fff;box-shadow:0 2px 10px rgba(5,20,40,.25)}
  .rc-mb-logo{border:0;background:rgba(255,255,255,.1);width:38px;height:38px;border-radius:11px;display:grid;place-items:center;flex:none;cursor:pointer}
  .rc-mb-logo img{width:22px;height:22px}
  .rc-mb-t{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.2}
  .rc-mb-t b{font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .rc-mb-t small{font-size:12px;color:#9fb4cc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .rc-mb-ic{border:0;background:none;color:#cfe0f2;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;cursor:pointer}
  .rc-mb-ic svg{width:20px;height:20px}
  .rc-mb-av{border:0;background:none;padding:0;cursor:pointer;flex:none;border-radius:50%;box-shadow:0 0 0 2px rgba(255,255,255,.35)}
  .rc-mb-av .av{width:36px;height:36px}
  .shell.rc .main{padding-bottom:calc(84px + env(safe-area-inset-bottom,0px))}
  .shell.rc .wrap{padding:14px 14px 0;gap:14px}
  .rc-tabbar{display:grid;grid-template-columns:repeat(5,1fr);align-items:end;position:fixed;left:0;right:0;bottom:0;z-index:40;background:rgba(255,255,255,.97);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-top:1px solid var(--line);padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px));box-shadow:0 -4px 18px rgba(10,30,60,.08)}
  .rc-tab{position:relative;border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 0 2px;color:#7a8497;font-size:11px;font-weight:600;cursor:pointer;min-height:50px;justify-content:center}
  .rc-tab svg{width:22px;height:22px}
  .rc-tab.on{color:#16324f}
  .rc-tab.on::before{content:"";position:absolute;top:-6px;left:28%;right:28%;height:3px;border-radius:0 0 3px 3px;background:#d7262e}
  .rc-tab i{position:absolute;top:2px;left:calc(50% + 6px);min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#d7262e;color:#fff;font-style:normal;font-size:10.5px;line-height:18px;text-align:center;box-shadow:0 0 0 2px #fff}
  .rc-fab{justify-self:center;width:56px;height:56px;margin-top:-26px;border:0;border-radius:50%;background:linear-gradient(145deg,#e0343c,#b81c24);color:#fff;font-size:30px;line-height:1;cursor:pointer;box-shadow:0 8px 18px rgba(200,30,40,.38),0 0 0 5px #fff;display:grid;place-items:center}
  .rc-fab span{margin-top:-3px}
  body.in-app #toasts{bottom:calc(92px + env(safe-area-inset-bottom,0px))}
  /* хуудасны гарчиг */
  .shell.rc .page-head h1{font-size:21px}
  .shell.rc .page-head p{font-size:13px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .shell.rc .page-head{align-items:center}
  /* шүүлтүүрийн товчнууд хэвтээ гүйлгэнэ */
  .shell.rc .rc-tabs,.shell.rc .toolbar>span,.shell.rc .rc-fts{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:2px}
  .shell.rc .rc-tabs::-webkit-scrollbar,.shell.rc .toolbar>span::-webkit-scrollbar,.shell.rc .rc-fts::-webkit-scrollbar{display:none}
  .shell.rc .rc-tabs .btn,.shell.rc .toolbar .btn{flex:none;border-radius:999px}
  .shell.rc .btn{min-height:40px}
  .shell.rc .btn-sm{min-height:34px}
  .shell.rc .inp,.shell.rc select.inp,.shell.rc textarea.inp{font-size:16px;padding:10px 12px}
  .shell.rc .rc-row{border-radius:14px}
  /* цонх — доороос гарах бүтэн дэлгэцийн sheet */
  body.in-app .ovl{padding:0;align-items:flex-end}
  body.in-app .ovl .modal{max-width:none!important;width:100%;margin:0;border-radius:18px 18px 0 0;min-height:60vh;max-height:calc(100vh - env(safe-area-inset-top,0px) - 12px);display:flex;flex-direction:column;animation:rcsheet .22s ease-out}
  body.in-app .ovl .modal .m-body{overflow-y:auto;padding:14px 14px calc(18px + env(safe-area-inset-bottom,0px));flex:1}
  body.in-app .ovl .modal .m-head{position:relative;padding:16px 14px 12px}
  body.in-app .ovl .modal .m-head::before{content:"";position:absolute;top:6px;left:50%;width:40px;height:4px;margin-left:-20px;border-radius:2px;background:#d5dbe5}
  @keyframes rcsheet{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}
  @media (prefers-reduced-motion:reduce){body.in-app .ovl .modal{animation:none}}
  /* мөрийн хүснэгт — карт */
  .rc-ith{display:none!important}
  .rc-itr{grid-template-columns:30px auto minmax(0,1fr) auto!important;grid-template-areas:"c k t t" "c s s b";row-gap:8px!important;padding:10px!important}
  .rc-itr>span:nth-child(1){grid-area:c;align-self:start;padding-top:2px}
  .rc-itr>span:nth-child(2){grid-area:k}
  .rc-itr>span:nth-child(3){grid-area:t}
  .rc-itr>span:nth-child(4){grid-area:s}
  .rc-itr>span:nth-child(5){grid-area:b;justify-content:flex-end;display:flex;gap:4px}
  .rc-itr .rc-its{width:100%;max-width:200px}
  .rc-itr .rc-ib{width:36px;height:36px}
  .rc-bar{margin:0 -14px;padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));box-shadow:0 -6px 14px rgba(10,30,60,.06)}
  .rc-bar>span{display:flex;flex-wrap:wrap;gap:8px;width:100%}
  .rc-bar>span>.btn{flex:1 1 calc(50% - 4px)}
  .rc-bar>span:empty{display:none}
  .rc-bar [data-act=close]{display:none}
  .rc-bar .btn{min-height:44px;font-size:14px}
  /* цэс */
  .rc-menu{display:flex;flex-direction:column;gap:14px}
  .rc-mme{display:flex;gap:12px;align-items:center;padding:4px 2px 12px;border-bottom:1px solid var(--line-2)}
  .rc-mme span{display:flex;flex-direction:column;min-width:0}
  .rc-mme b{font-size:16px}.rc-mme small{color:var(--muted);font-size:12.5px;overflow:hidden;text-overflow:ellipsis}
  .rc-mgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
  .rc-mi{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--surface);font-weight:600;font-size:14px;text-align:left;cursor:pointer;color:var(--fg)}
  .rc-mi svg{width:22px;height:22px;color:#16324f}
  .rc-mi i{position:absolute;top:10px;right:10px;background:#d7262e;color:#fff;font-style:normal;font-size:11px;border-radius:9px;padding:1px 7px}
  .rc-mlist{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:14px;overflow:hidden}
  .rc-ml{display:flex;align-items:center;gap:12px;padding:14px;border:0;border-top:1px solid var(--line-2);background:var(--surface);font-size:15px;text-align:left;cursor:pointer;color:var(--fg)}
  .rc-ml:first-child{border-top:0}
  .rc-ml svg{width:20px;height:20px;color:var(--muted)}
  .rc-ml.bad,.rc-ml.bad svg{color:#b42318}
}
.rc-rp{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.rc-rp-i{display:flex;flex-direction:column;align-items:center;gap:2px;border:1px solid var(--line);border-radius:12px;padding:10px 6px;cursor:pointer;background:var(--surface);position:relative}
.rc-rp-i:hover{border-color:var(--faint)}
.rc-rp-i input{position:absolute;opacity:0;pointer-events:none}
.rc-rp-i b{font-size:22px;line-height:1.1}
.rc-rp-i small{color:var(--muted);font-size:12px;text-align:center}
.rc-rp-i:has(input:checked){border-color:var(--accent);background:var(--accent-soft);box-shadow:0 0 0 2px var(--accent-soft)}
.rc-rp-i:has(input:checked) b{color:var(--accent)}
.rc-rp-i:has(input:focus-visible){outline:2px solid var(--accent);outline-offset:1px}
.rc-pp{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;max-height:340px;overflow:auto;padding:2px}
.rc-pp-i{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:8px 10px;cursor:pointer;background:var(--surface);min-height:56px}
.rc-pp-i:hover{border-color:var(--faint)}
.rc-pp-i input{position:absolute;opacity:0;pointer-events:none}
.rc-pp-i:has(input:checked){border-color:var(--accent);background:var(--accent-soft);box-shadow:0 0 0 2px var(--accent-soft)}
.rc-pp-i:has(input:focus-visible){outline:2px solid var(--accent);outline-offset:1px}
.rc-pp-t{display:flex;flex-direction:column;min-width:0}
.rc-pp-t b{font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rc-pp-t small{font-size:12px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rc-pp-ic{width:40px;height:40px;border-radius:50%;background:var(--accent-soft);color:var(--accent);display:grid;place-items:center;flex:none}
.rc-top{display:flex;flex-wrap:wrap;gap:14px 24px;align-items:center;justify-content:space-between;background:linear-gradient(120deg,#16324f,#1f4a75);color:#fff;border-radius:16px;padding:22px 26px}
.rc-top h1{font-size:24px;color:#fff;margin:0}
.rc-top p{margin:4px 0 0;color:#c4d3e6;font-size:14px}
.rc-top .rc-tag{display:inline-block;background:rgba(255,255,255,.14);border-radius:999px;padding:3px 10px;font-size:12.5px;margin-right:6px;color:#fff}
.rc-top .btn{min-height:44px}
.rc-top .btn-w{background:#fff;color:#16324f;border-color:#fff;font-weight:600}
.rc-top .btn-o{background:transparent;color:#fff;border-color:rgba(255,255,255,.45)}
.rc-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
@media (max-width:820px){.rc-2{grid-template-columns:1fr}}
.rc-box{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:12px}
.rc-box h2{font-size:15px;margin:0;display:flex;align-items:center;gap:8px}
.rc-box h2 small{font-weight:400;color:var(--muted);font-size:12.5px}
.rc-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.rc-n{border:0;border-radius:10px;padding:12px;text-align:left;cursor:pointer;font:inherit;background:var(--bg-c);color:var(--fg-c);display:flex;flex-direction:column;gap:2px;min-height:72px}
.rc-n b{font-size:28px;line-height:1;font-variant-numeric:tabular-nums}
.rc-n span{font-size:12.5px;font-weight:600}
.rc-n.hot{box-shadow:0 0 0 2px var(--fg-c) inset}
.rc-n:hover{filter:brightness(.97)}
.rc-todo{display:flex;flex-direction:column;gap:8px}
.rc-map{position:relative;border-radius:14px;padding:12px 16px 14px;overflow:hidden;color:#cfeee6;font-family:ui-monospace,'JetBrains Mono','Cascadia Code',Consolas,monospace;
  background:radial-gradient(ellipse at 50% 0%,rgba(0,229,255,.16),transparent 60%),radial-gradient(ellipse at 100% 100%,rgba(57,255,20,.07),transparent 50%),
  repeating-linear-gradient(0deg,rgba(0,255,170,.06) 0 1px,transparent 1px 24px),repeating-linear-gradient(90deg,rgba(0,255,170,.06) 0 1px,transparent 1px 24px),#040a12;
  border:1px solid rgba(0,229,255,.28);box-shadow:inset 0 0 40px rgba(0,229,255,.08),0 6px 22px rgba(0,10,20,.35)}
.rc-map::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:3;background:repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px)}
.rc-map::before{content:"";position:absolute;left:0;right:0;top:-30%;height:30%;pointer-events:none;z-index:3;background:linear-gradient(180deg,transparent,rgba(0,229,255,.07),transparent);animation:rcscan 6s linear infinite}
@keyframes rcscan{to{top:100%}}
.rc-map-top{position:relative;z-index:1;display:flex;flex-wrap:wrap;gap:2px 12px;justify-content:space-between;font-size:11.5px;letter-spacing:.08em;color:#5ff2c9;margin:0 2px 10px;text-shadow:0 0 6px rgba(0,255,170,.45)}
.rc-map-top .cur{font-style:normal;animation:rcblink 1s steps(1) infinite}
.rc-map-top .dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#39ff14;box-shadow:0 0 8px #39ff14;margin-left:4px;animation:rcblink 1.4s steps(1) infinite}
@keyframes rcblink{50%{opacity:0}}
.rc-map-svg{position:absolute;inset:0;pointer-events:none;z-index:2;overflow:visible}
.rc-flow{pointer-events:auto;cursor:pointer}
.rc-flow-hit{fill:none;stroke:transparent;stroke-width:14}
.rc-flow-p{fill:none;stroke-width:1.8;stroke-dasharray:5 5;opacity:.9;animation:rcdash 1s linear infinite;filter:drop-shadow(0 0 3px currentColor)}
.rc-flow:hover .rc-flow-p{stroke-width:3}
.rc-env{filter:drop-shadow(0 0 5px rgba(0,229,255,.8))}
@keyframes rcdash{to{stroke-dashoffset:-20}}
@media (prefers-reduced-motion:reduce){.rc-flow-p,.rc-map::before,.rc-map-top .cur,.rc-map-top .dot{animation:none}}
.rc-zones{position:relative;z-index:1;display:grid;grid-template-columns:repeat(var(--zones),minmax(0,360px));justify-content:space-between;gap:clamp(60px,9vw,130px)}
.rc-zhead{position:relative;z-index:1;display:flex;justify-content:center;gap:12px;margin-bottom:12px}
.rc-zhead .rc-pc.rc-mp{width:min(340px,100%)}
.rc-ztop{position:relative;z-index:1;display:flex;justify-content:center;gap:12px;margin-bottom:14px}
.rc-ztop .rc-zone{width:min(360px,100%)}
.rc-zcol{display:flex;flex-direction:column;gap:12px;min-width:0}
.rc-zone{border:1px dashed rgba(0,255,170,.32);border-radius:10px;padding:8px;background:rgba(0,255,170,.025)}
.rc-zone-h{display:flex;justify-content:space-between;align-items:baseline;margin:0 4px 8px;font-size:11px;color:#6fbfae;letter-spacing:.06em}
.rc-zone-h b{font-size:12.5px;color:#5ff2c9;text-shadow:0 0 6px rgba(0,255,170,.5)}
.rc-zone-b{display:flex;flex-direction:column;gap:6px}
.rc-map .rc-pc.rc-mp{display:flex;flex-direction:row;align-items:center;gap:9px;padding:6px 8px;border-radius:8px;background:rgba(8,22,36,.92);border:1px solid rgba(0,229,255,.22);color:#d9f7ee;box-shadow:none;transition:border-color .15s,box-shadow .15s}
.rc-map .rc-pc.rc-mp:hover{border-color:rgba(0,229,255,.7);box-shadow:0 0 12px rgba(0,229,255,.25)}
.rc-map .rc-pc.sup{border-color:rgba(255,209,102,.6);background:linear-gradient(90deg,rgba(255,209,102,.10),rgba(8,22,36,.92) 60%)}
.rc-map .rc-pc.me{border-color:#39ff14;box-shadow:0 0 10px rgba(57,255,20,.3)}
.rc-mp-av{position:relative;flex:none;display:inline-flex}
.rc-mp-av .av{width:32px;height:32px;font-size:11px;box-shadow:0 0 0 1.5px rgba(0,229,255,.55)}
.rc-mp-av i{position:absolute;right:-1px;bottom:-1px;width:9px;height:9px;border-radius:50%;border:1.5px solid #040a12}
.rc-mp-av i.idle{background:#39ff14;box-shadow:0 0 5px #39ff14}.rc-mp-av i.busy{background:#ff4d6d;box-shadow:0 0 6px #ff4d6d}
.rc-mp-t{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25}
.rc-mp-t b{font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#eafff8}
.rc-mp-t b em{font-style:normal;color:#39ff14;font-weight:500}
.rc-mp-t small{font-size:10.5px;color:#7fb3a7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rc-mp-t .ld{color:#ff6b81}
.rc-sup{display:inline-block;font-size:9px;font-weight:700;letter-spacing:.08em;color:#03101c;background:#ffd166;border-radius:3px;padding:0 4px;margin-right:5px;vertical-align:1px}
.rc-mp-a{display:flex;gap:4px;flex:none}
.rc-ib{width:28px;height:28px;display:grid;place-items:center;border-radius:6px;border:1px solid rgba(0,229,255,.35);background:transparent;color:#5ff2c9;cursor:pointer;padding:0}
.rc-ib svg{width:14px;height:14px}
.rc-ib:hover{background:rgba(0,229,255,.14);color:#fff;box-shadow:0 0 8px rgba(0,229,255,.4)}
.rc-ib:focus-visible{outline:2px solid #00e5ff;outline-offset:1px}
.rc-map-leg{font-size:11.5px;color:var(--muted);margin:8px 2px 0;display:flex;gap:14px;flex-wrap:wrap;font-family:ui-monospace,Consolas,monospace}
@media (max-width:760px){.rc-zones{grid-template-columns:1fr;gap:26px}.rc-map{padding:12px 30px}}
.rc-team{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.rc-pc{border:1px solid var(--line);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:10px;background:var(--surface)}
.rc-pc-h{display:flex;gap:10px;align-items:center;min-width:0}
.rc-pc-h .rc-pp-t b{white-space:normal}
.rc-pc-a{display:flex;gap:6px}
.rc-pc-a .btn{flex:1;justify-content:center}
.rc-pc .rc-load{font-size:12px;color:var(--muted)}
.rc-act .av{width:26px;height:26px;font-size:10px}
.rc-det2{gap:12px}
.rc-subj{font-size:17px;font-weight:700;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.rc-edit-b{font-size:13px;font-weight:600}
.rc-irow-x{flex:none;width:auto!important;padding:0 12px;color:#b42318}
.rc-irow-x:hover{background:#fdecea}
.rc-ib-del{color:#b42318}
.rc-ib-del:hover{background:#fdecea}
.rc-mrow{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;font-size:13.5px}
.rc-mchip{display:inline-flex;gap:6px;align-items:center;background:#e6eefb;color:#1e3a6e;border-radius:999px;padding:4px 12px}
.rc-mchip.bad{background:var(--bad-soft);color:var(--bad)}
.rc-st{display:inline-flex;gap:6px;align-items:center;border-radius:999px;padding:4px 12px;font-weight:700;font-size:13px}
.rc-st.ok{background:#dcf3e4;color:#16733f}.rc-st.bad{background:#fde3e3;color:#b91c1c}.rc-st.warn{background:#fff0cf;color:#a15c00}
.rc-mi2{display:inline-flex;gap:6px;align-items:center;color:var(--muted)}
.rc-mi2 b{color:var(--fg)}
.rc-sh{display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:#e8f0fc;color:#1e3a6e;border-radius:8px;padding:7px 12px;font-size:14.5px}
.rc-sh2{display:flex;gap:8px;align-items:center;color:#1e3a6e;font-size:14.5px}
.rc-sh2 svg{color:var(--ok)}
.rc-sb{padding:0 12px;overflow-wrap:anywhere}
.rc-fts{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap}
.rc-ft{border:1px solid #c9d6ea;background:#fff;color:#1e3a6e;border-radius:999px;padding:4px 12px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;min-height:30px}
.rc-ft.on{background:#16324f;color:#fff;border-color:#16324f}
.rc-itbl{border:1px solid var(--line);border-radius:10px;overflow:hidden}
.rc-itr{display:grid;grid-template-columns:36px 76px minmax(0,1fr) 170px 72px;gap:8px;align-items:center;padding:6px 10px;border-top:1px solid var(--line-2);font-size:14px;background:var(--surface)}
.rc-itr:first-child{border-top:0}
.rc-ith{background:var(--surface-2);font-size:12.5px;font-weight:700;color:var(--muted)}
.rc-itr.closed .rc-itx{color:var(--muted)}
.rc-itx small{display:block;font-size:11.5px;color:var(--faint)}
.rc-itr input[type=checkbox]{width:18px;height:18px;accent-color:#16733f}
.rc-code{white-space:nowrap;flex:none;display:inline-block;background:#e6eefb;color:#1e3a6e;border-radius:6px;padding:2px 8px;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums}
.rc-its{font:inherit;font-size:13px;font-weight:600;border-radius:999px;padding:4px 10px;border:1px solid #f3b4b4;background:#fde3e3;color:#b91c1c;width:100%}
.rc-its.doing{background:#fff0cf;border-color:#f0c56b;color:#a15c00}
.rc-its.closed{background:#dcf3e4;border-color:#9fd9b4;color:#16733f}
.rc-its option{background:#fff;color:#1f2937}
.rc-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:0}
.rc-dot.open{background:#dc2626}.rc-dot.doing{background:#e0a100}.rc-dot.closed{background:#16a34a}
.rc-itr.doing{background:#fffbf0}
span.rc-its{display:inline-block;width:auto}
.rc-ib{border:0;background:none;cursor:pointer;color:var(--muted);width:32px;height:32px;border-radius:6px;display:grid;place-items:center}
.rc-ib:hover{background:var(--surface-2);color:var(--fg)}
.rc-itb{display:flex;gap:2px;justify-content:flex-end}
.rc-itf{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.rc-itf a{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:8px;background:var(--surface);text-decoration:none;color:inherit;font-size:12px;max-width:200px}
.rc-itf a.img{padding:0;overflow:hidden;width:56px;height:56px}
.rc-itf a.img img{width:100%;height:100%;object-fit:cover;display:block;background:var(--surface-2)}
.rc-itf a.doc{padding:4px 8px}
.rc-itf a.doc span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rc-itf .up{font-size:12px;color:var(--muted);align-self:center}
.rc-addrow{width:100%;border:1.5px dashed #9db6dd;background:#f6f9fe;color:#1e4f9c;border-radius:10px;padding:8px;font:inherit;font-weight:600;cursor:pointer;min-height:40px}
.rc-addrow:hover{background:#eaf1fc}
.rc-irows{display:flex;flex-direction:column;gap:6px}
.rc-irow{display:flex;gap:8px;align-items:center}
.rc-irow-w{display:flex;flex-direction:column;gap:4px}
.rc-irow-f{white-space:nowrap;flex:none;cursor:pointer;min-height:40px}
.rc-irow-st{flex:none;width:auto!important;white-space:nowrap}
.rc-irow-st[hidden]{display:none!important}
.rc-irow-c{padding-left:70px}
.rc-irow-c:empty{display:none}
@media (max-width:620px){.rc-irow-f span{display:none}.rc-irow-c{padding-left:0}}
.rc-rem{background:#fff8e1;border:1px solid #f3d27a;border-radius:10px;padding:10px 14px}
.rc-rem-h{display:flex;gap:8px;align-items:center;color:#8a5a00;margin-bottom:4px}
.rc-bul{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:2px}
.rc-note-box{border-radius:10px;padding:10px 12px}
.rc-note-box.bad{background:#fdecec}.rc-note-box.ok{background:#e8f7ee}.rc-note-box.warn{background:#fff4dc}
.rc-bar{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;border-top:1px solid var(--line);padding-top:12px;position:sticky;bottom:-1px;background:var(--surface)}
.rc-bar .btn{min-height:42px}
.rc-bad-o{color:var(--bad);border-color:var(--bad)}
@media (max-width:620px){.rc-itr{grid-template-columns:28px 60px minmax(0,1fr) 72px;}.rc-itr>span:nth-child(4){grid-column:2/4}.rc-ith>span:nth-child(4){display:none}}
@media (max-width:620px){.rc-box h2 small{display:none}.rc-top{padding:18px}.rc-top h1{font-size:20px}}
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
const rcSt = h => h.status || 'open';
const rcIsOpen = h => rcSt(h) !== 'completed';                                    // хаагдаагүй (Open эсвэл хаах хүсэлт)
const rcIsReview = h => rcSt(h) === 'review';
const rcOverdue = h => rcSt(h) === 'open' && !!h.due_date && h.due_date < todayStr();
const rcItemsOf = id => RC.items.filter(x => x.handover_id === id).sort((a, b) => a.seq - b.seq);
// Хаагдаагүй (Нээлттэй / Хийгдэж байна) мөрүүд — эдгээр үлдсэн бол handover хаагдахгүй
const rcItemsLeft = id => rcItemsOf(id).filter(x => x.status !== 'closed');
// Үргэлжлүүлэх ажлын мөрүүд нэг дор: 'me' = надад ирсэн handover-ын, 'by' = миний хүлээлгэн өгсөн, 'all' = харж болох бүх
function rcItemRows(scope){
  const hs = new Map(RC.hs.map(h => [h.id, h]));
  return RC.items.map(it => ({ it, h:hs.get(it.handover_id) })).filter(({ h }) => h && (scope === 'all' || (scope === 'me' ? rcIsRecipient(h) : rcIsMine(h))))
    .map(r => ({ ...r, late:r.it.status !== 'closed' && !!r.h.due_date && r.h.due_date < todayStr() }));
}
function rcItemStats(scope){
  const r = rcItemRows(scope);
  const open = r.filter(x => x.it.status === 'open').length, doing = r.filter(x => x.it.status === 'doing').length;
  return { open, doing, closed:r.length - open - doing, todo:open + doing, late:r.filter(x => x.late).length, total:r.length };
}
const RC_ITS = { open:'Нээлттэй', doing:'Хийгдэж байна', closed:'Хаагдсан' };
const rcIfilesOf = id => RC.ifiles.filter(f => f.item_id === id);
function rcItemFilesHtml(id){
  const fs = rcIfilesOf(id), up = RC.itUp === id ? '<span class="up">Байршуулж байна…</span>' : '';
  if(!fs.length && !up) return '';
  return `<span class="rc-itf">${fs.map(f => rcKind(f.mime || '') === 'img'
    ? `<a class="img" href="#" target="_blank" rel="noopener" data-rc-href="${esc(f.path)}" data-name="${esc(f.name)}" title="${esc(f.name)}"><img alt="${esc(f.name)}" data-rc-src="${esc(f.path)}"></a>`
    : `<a class="doc" href="#" target="_blank" rel="noopener" data-rc-href="${esc(f.path)}" data-name="${esc(f.name)}" title="${esc(f.name)} · ${rcSize(f.size)}">${RCI.file}<span>${esc(f.name)}</span></a>`).join('')}${up}</span>`;
}
const rcCode = it => 'T-' + String(it.seq).padStart(3, '0');
const rcHlogOf = id => RC.hlog.filter(l => l.handover_id === id).sort((a, b) => a.at.localeCompare(b.at));
const rcPending = () => RC.hs.filter(h => rcIsRecipient(h) && rcSt(h) === 'open');  // надад ирсэн, хийх ёстой
// Миний даалгасан, хаах хүсэлт ирсэн — би шийдвэр гаргана (handover + task)
const rcToApprove = () => [...RC.hs.filter(h => (rcIsMine(h) || (rcIsLead() && !rcIsRecipient(h))) && rcIsReview(h)), ...RC.tasks.filter(t => (rcTaskMine(t) || (rcIsLead() && !rcTaskForMe(t))) && t.status === 'review')];
const rcDoneForMe = () => RC.hs.filter(h => rcIsRecipient(h) && !rcIsOpen(h));
const rcHoFilter = (list, f) => f === 'all' ? list : list.filter(h => f === 'open' ? rcIsOpen(h) : !rcIsOpen(h));
const rcTime = iso => { const d = new Date(iso); return `${fmtDate(ymd(d))} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const rcSize = b => b == null ? '' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
const rcWho = (name, dept, roster) => esc(name || '') + (dept || roster ? ` <span class="faint">(${esc([dept, roster ? 'Roster ' + roster : ''].filter(Boolean).join(' · '))})</span>` : '');
const rcExt = n => (String(n).match(/\.([a-z0-9]{1,5})$/i)?.[1] || '').toLowerCase();
const rcMime = f => f.type || RC_EXT_MIME[rcExt(f.name)] || 'application/octet-stream';
const rcKind = m => m.startsWith('image/') ? 'img' : m.startsWith('video/') ? 'vid' : 'file';

/* ---------- ачаалах ---------- */
// loadAll() дуусахад дуудагдана: хэрэглэгч ээлж солилтын эрхтэй эсэхийг тогтооно
async function rcInit(){
  Object.assign(RC, { ready:false, ok:false, missing:false, me:null, members:[], hs:[], atts:[], acks:[], tasks:[], tlog:[], posts:[], pfiles:[], reacts:[], cmts:[], cdraft:{}, cOpen:{}, hlog:[], cfiles:[], items:[], ifiles:[], view:'home', files:[], urls:{}, loadedAt:0, loading:false });
  if(DEMO){ rcSeedDemo(); RC.ok = RC.ready = true; RC.memExtra = true; return; }
  const r = await sb.from('rc_members').select('*').eq('email', rcEmail()).maybeSingle();
  if(r.error){ console.warn('rc_members:', r.error.message); RC.missing = true; RC.ready = true; return; }
  RC.ok = true; RC.me = r.data && r.data.active ? r.data : null; RC.ready = true;
  if(RC.me) rcWatchStart();
}
// ---------- Шинэ handover ирэхэд: дуу (хонх), дэлгэцийн мэдэгдэл, табын гарчиг ----------
// Сайт нээлттэй (аль ч хэсэгт) байх үед 30 секунд тутам шалгана. Сайт хаалттай үед имэйл очно.
const rcMuted = () => { try{ return localStorage.getItem('rc_mute') === '1'; } catch{ return false; } };
let rcAudio = null;
function rcChime(){
  if(rcMuted()) return;
  try{
    rcAudio = rcAudio || new (window.AudioContext || window.webkitAudioContext)();
    if(rcAudio.state === 'suspended') rcAudio.resume();
    const t0 = rcAudio.currentTime;
    [[880, 0], [1318.5, .16], [1760, .32]].forEach(([f, d]) => {               // дин-дон-дин хонх
      const o = rcAudio.createOscillator(), g = rcAudio.createGain();
      o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(rcAudio.destination);
      g.gain.setValueAtTime(0, t0 + d); g.gain.linearRampToValueAtTime(.28, t0 + d + .02); g.gain.exponentialRampToValueAtTime(.001, t0 + d + .9);
      o.start(t0 + d); o.stop(t0 + d + 1);
    });
  } catch(e){ console.warn('chime', e); }
}
// Хөтөч дууг зөвхөн хэрэглэгч хуудас дээр нэг ч удаа дарсны дараа тоглуулдаг — эхний дарахад бэлдэнэ
document.addEventListener('pointerdown', () => { try{ rcAudio = rcAudio || new (window.AudioContext || window.webkitAudioContext)(); if(rcAudio.state === 'suspended') rcAudio.resume(); } catch{} }, { once:true, capture:true });
// Илгээгчийн нэрийг дуудаж хэлнэ: "<Нэр> handover"
function rcSpeak(text){
  if(rcMuted() || !('speechSynthesis' in window)) return;
  try{
    const u = new SpeechSynthesisUtterance(text), vs = speechSynthesis.getVoices();
    const v = vs.find(x => /^mn/i.test(x.lang)) || vs.find(x => /^en/i.test(x.lang) && /female|zira|samantha|google us/i.test(x.name)) || vs.find(x => /^en/i.test(x.lang));
    if(v){ u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
    u.rate = .95; u.pitch = 1; u.volume = 1;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch(e){ console.warn('speak', e); }
}
if('speechSynthesis' in window) try{ speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } catch{}
const RC_TITLE = document.title;
function rcTitleBadge(){ const n = RC.newCount || 0; document.title = n ? `(${n}) 🔔 Handover ирлээ — ${RC_TITLE}` : RC_TITLE; }
document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible' && S.module === 'shift'){ RC.newCount = 0; rcTitleBadge(); } });
function rcNotify(h){
  RC.newCount = (RC.newCount || 0) + 1; rcTitleBadge(); rcChime();
  setTimeout(() => rcSpeak(`${h.from_name || 'New'} handover`), 1300);   // хонхны дараа нэрийг хэлнэ
  toast(`🔔 Танд handover ирлээ — ${h.from_name}: ${h.subject}`);
  try{
    if('Notification' in window && Notification.permission === 'granted'){
      const n = new Notification('Танд handover ирлээ', { body:`${h.from_name}: ${h.subject}`, tag:'rc-ho-' + h.id, icon:'logo-mark.png', renotify:true });
      n.onclick = () => { window.focus(); n.close(); S.module = 'shift'; RC.view = 'home'; RC.deepHo = h.id; RC.newCount = 0; rcTitleBadge(); if(RC.loadedAt) rcRefresh(true).then(render); else render(); };
    }
  } catch(e){ console.warn('notify', e); }
}
// Egress хэмнэх: бүх өгөгдлийг дахин татахын оронд rc_ver (жижиг тоолуур)-оор өөрчлөлт байгаа эсэхийг шалгана.
// rc_ver байхгүй (SQL ажиллаагүй) бол 5 минут тутам л бүрэн шинэчилнэ.
async function rcStamp(){
  if(RC.noVer) return null;
  const r = await sb.from('rc_ver').select('*').eq('id', 1).maybeSingle();
  if(r.error){ RC.noVer = true; return null; }
  return { v:r.data?.v ?? 0, b:r.data?.b ?? 0 };
}
async function rcMaybeRefresh(){
  if(S.module !== 'shift' || !(RC.loadedAt > 0) || document.visibilityState !== 'visible') return;
  const v = await rcStamp();
  if(v == null){ if(Date.now() - RC.loadedAt > 300000) await rcRefresh(true); return; }
  if(!RC.ver){ RC.ver = v; return; }
  if(v.v !== RC.ver.v){ RC.ver = v; await rcRefresh(true); }
  else if(v.b !== RC.ver.b){ RC.ver = v; await rcRefreshBoard(); }
}
// Newsfeed: шинэ мэдээ, миний мэдээнд бичсэн сэтгэгдлийг 30 сек тутам шалгаж мэдэгдэнэ (жижиг асуулга)
async function rcWatchFeed(){
  if(RC.noFeedWatch) return;
  try{
    if(RC.seenPost == null){
      const [a, c] = await Promise.all([sb.from('rc_posts').select('id').order('id', { ascending:false }).limit(1), sb.from('rc_post_comments').select('id').order('id', { ascending:false }).limit(1)]);
      if(a.error){ RC.noFeedWatch = true; return; }
      RC.seenPost = a.data?.[0]?.id || 0; RC.seenCmt = c.error ? null : (c.data?.[0]?.id || 0); return;
    }
    const me = rcEmail();
    const a = await sb.from('rc_posts').select('*').gt('id', RC.seenPost).order('id').limit(20);
    if(!a.error && a.data.length){
      RC.seenPost = a.data[a.data.length - 1].id;
      const fresh = a.data.filter(p => rcLc(p.author_email) !== me), tagged = fresh.filter(p => (p.mentions || []).map(rcLc).includes(me));
      if(tagged.length){ const p = tagged[tagged.length - 1]; rcFeedNotify(`🔔 ${p.author_name} таныг мэдээндээ дурдлаа`, p.title, 'rc-post-' + p.id, p.id); }
      else if(fresh.length){ const p = fresh[fresh.length - 1];
        rcFeedNotify(fresh.length > 1 ? `📰 ${fresh.length} шинэ мэдээ нийтлэгдлээ` : `📰 ${p.author_name} шинэ мэдээ нийтэллээ`, p.title, 'rc-post-' + p.id, p.id); }
    }
    if(RC.seenCmt != null){
      const c = await sb.from('rc_post_comments').select('*').gt('id', RC.seenCmt).order('id').limit(30);
      if(!c.error && c.data.length){
        RC.seenCmt = c.data[c.data.length - 1].id;
        const mine = new Set(RC.posts.filter(p => rcLc(p.author_email) === me).map(p => p.id));
        const tag = c.data.filter(x => rcLc(x.author_email) !== me && (x.mentions || []).map(rcLc).includes(me));
        const hit = c.data.filter(x => mine.has(x.post_id) && rcLc(x.author_email) !== me);
        if(tag.length){ const x = tag[tag.length - 1]; rcFeedNotify(`🔔 ${x.author_name} таныг сэтгэгдэлдээ дурдлаа`, x.body, 'rc-cmt-' + x.post_id, x.post_id); }
        else if(hit.length){ const x = hit[hit.length - 1]; rcFeedNotify(`💬 ${x.author_name} таны мэдээнд сэтгэгдэл бичлээ`, x.body, 'rc-cmt-' + x.post_id, x.post_id); }
      }
    }
  } catch(e){ console.warn('feed watch', e); }
}
function rcFeedNotify(title, body, tag, pid){
  rcChime(); toast(`${title}${body ? ' — ' + String(body).slice(0, 80) : ''}`);
  if(S.module === 'shift' && RC.view === 'board' && RC.loadedAt) rcRefreshBoard();
  try{
    if('Notification' in window && Notification.permission === 'granted' && document.visibilityState !== 'visible'){
      const n = new Notification(title, { body:String(body || '').slice(0, 140), tag, icon:'logo-mark.png', renotify:true });
      n.onclick = () => { window.focus(); n.close(); S.module = 'shift'; RC.view = 'board'; RC.fAuthor = null; RC.bArch = false; RC.deepPost = pid; if(RC.loadedAt) rcRefreshBoard().then(render); else render(); };
    }
  } catch(e){ console.warn('notify', e); }
}
async function rcWatchTick(){
  if(DEMO || !sb || !RC.me || RC.watchBusy) return; RC.watchBusy = true;
  try{
    await rcWatchFeed();
    if(RC.seenId == null){ const r = await sb.from('rc_handovers').select('id').order('id', { ascending:false }).limit(1); if(!r.error) RC.seenId = r.data?.[0]?.id || 0; return; }
    const r = await sb.from('rc_handovers').select('id,from_name,from_email,subject,to_kind,to_value,to_dept,sender_id,created_at').gt('id', RC.seenId).order('id').limit(30);
    if(r.error || !r.data.length){ if(!r.error) await rcMaybeRefresh(); return; }
    RC.seenId = r.data[r.data.length - 1].id;
    const mine = r.data.filter(h => h.sender_id !== S.user?.id && rcIsRecipient(h));
    for(const h of mine.slice(-3)) rcNotify(h);
    if(mine.length && S.module === 'shift' && RC.loadedAt > 0) rcRefresh(true);
    else await rcMaybeRefresh();  // бусдын хаасан, хүсэлт илгээснийг шинэчилнэ
  } catch(e){ console.warn('watch', e); }
  finally{ RC.watchBusy = false; }
}
// ---------- Утас руу PUSH (сайт хаалттай байсан ч) ----------
const RC_VAPID = 'BFoZKAGMjITBRYe3Agq99I33JobkRpTWgacUW44wvxWhhoCrsQn3Lw2kbilJGN8DGGYtA2QFOc3Jww4-bCNCrvk';
const rcIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const rcStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const rcPushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const rcB64 = s => { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
async function rcPushSubscribe(quiet){
  if(DEMO || !sb || !RC.me || !rcPushOk() || Notification.permission !== 'granted') return false;
  try{
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if(!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:rcB64(RC_VAPID) });
    const j = sub.toJSON();
    const { error } = await sb.from('rc_push_subs').upsert({ email:rcEmail(), endpoint:j.endpoint, p256dh:j.keys.p256dh, auth:j.keys.auth, ua:navigator.userAgent.slice(0, 200) }, { onConflict:'endpoint' });
    if(error) throw error;
    return true;
  } catch(e){ console.warn('push', e); if(!quiet) toast('Утасны мэдэгдлийг бүртгэж чадсангүй: ' + (e.message || e), 'bad'); return false; }
}
function rcWatchStart(){ if(RC.watchT || DEMO) return; setTimeout(() => rcPushSubscribe(true), 3000); rcWatchTick(); RC.watchT = setInterval(rcWatchTick, 30000); }
function rcNotifState(){
  const can = 'Notification' in window, p = can ? Notification.permission : 'denied', mute = rcMuted();
  return { can, p, mute, label: mute ? 'Мэдэгдэл: унтраалттай' : p === 'granted' ? 'Мэдэгдэл, дуу: асаалттай' : 'Мэдэгдэл асаах' };
}

// Ажилтны албыг (rc_members.dept) сургалтын системийн алба (departments) руу тааруулна
function rcDeptId(){
  const k = normKey(RC.me?.dept || ''); if(!k) return null;
  const ds = S.depts || [];
  return (ds.find(d => normKey(d.name) === k) || ds.find(d => normKey(d.name).startsWith(k)))?.id ?? null;
}
async function rcLoad(){
  if(DEMO){ RC.loadedAt = Date.now(); return; }
  const ver0 = await rcStamp();   // ачааллаас өмнөх хувилбар — ачааллын үеийн өөрчлөлт дараагийн шалгалтаар орж ирнэ
  const [m, h] = await Promise.all([
    sb.from('rc_members').select('*').order('full_name'),
    sb.from('rc_handovers').select('*').order('created_at', { ascending:false }).limit(2000)
  ]);
  if(m.error) throw m.error; if(h.error) throw h.error;
  const ids = h.data.map(x => x.id), atts = [], acks = [], hlog = [], cfiles = [], items = [], ifiles = [];
  for(let i = 0; i < ids.length; i += 200){
    const sl = ids.slice(i, i + 200);
    const [a, k] = await Promise.all([sb.from('rc_attachments').select('*').in('handover_id', sl), sb.from('rc_acks').select('*').in('handover_id', sl)]);
    if(a.error) throw a.error; if(k.error) throw k.error; atts.push(...a.data); acks.push(...k.data);
    const l = await sb.from('rc_handover_log').select('*').in('handover_id', sl); if(!l.error) hlog.push(...l.data); // хуучин санд хүснэгт байхгүй байж болно
    const cf = await sb.from('rc_close_files').select('*').in('handover_id', sl); if(!cf.error) cfiles.push(...cf.data);
    const it = await sb.from('rc_handover_items').select('*').in('handover_id', sl); if(!it.error) items.push(...it.data); else RC.noItems = true;
    const itf = await sb.from('rc_item_files').select('*').in('handover_id', sl); if(!itf.error) ifiles.push(...itf.data); else RC.noIfiles = true;
  }
  // Task, Board (shift_setup.sql-ийн шинэ хэсэг ажиллаагүй бол нуугдана)
  const missing = e => e && /rc_tasks|rc_posts|rc_task_log|rc_post_files|schema cache|does not exist/i.test(e.message || '');
  const t = await sb.from('rc_tasks').select('*').order('created_at', { ascending:false }).limit(2000);
  RC.hasTasks = !missing(t.error);
  if(t.error && RC.hasTasks) throw t.error;
  const tasks = t.data || [], tlog = [];
  for(let i = 0; i < tasks.length; i += 200){ const r = await sb.from('rc_task_log').select('*').in('task_id', tasks.slice(i, i + 200).map(x => x.id)); if(r.error) throw r.error; tlog.push(...r.data); }
  await rcLoadBoard();
  if(ver0) RC.ver = ver0;
  Object.assign(RC, { members:m.data, hs:h.data, atts, acks, hlog, cfiles, items, ifiles, tasks, tlog, loadedAt:Date.now() });
  const me = m.data.find(x => x.email === rcEmail()); if(me) RC.me = me.active ? me : null;
  RC.memExtra = !!m.data[0] && 'position' in m.data[0];
}
// Самбар (мэдээ, файл, reaction, сэтгэгдэл)-ыг тусад нь ачаална — like дарахад бүх өгөгдлийг дахин татахгүй
// Бүх ажилтны нэр, зураг (алба харгалзахгүй) — сэтгэгдэл, мэдээнд профайл зураг харуулахад; сессэд нэг удаа
async function rcLoadPeople(){
  if(RC.people || RC.noPeople || DEMO) return;
  const r = await sb.rpc('rc_people');
  if(r.error){ RC.noPeople = true; return; }
  RC.people = r.data || [];
}
async function rcLoadBoard(){
  await rcLoadPeople();
  const missing = e => e && /rc_posts|rc_post_files|schema cache|does not exist/i.test(e.message || '');
  const po = await sb.from('rc_posts').select('*').order('created_at', { ascending:false }).limit(500);
  RC.hasBoard = !missing(po.error); if(po.error && RC.hasBoard) throw po.error;
  const posts = po.data || [], pfiles = [], reacts = [], cmts = []; let social = true;
  for(let i = 0; i < posts.length; i += 200){ const ids = posts.slice(i, i + 200).map(x => x.id);
    const [f, r, c] = await Promise.all([sb.from('rc_post_files').select('*').in('post_id', ids), sb.from('rc_post_reacts').select('post_id,email,name,kind,created_at').in('post_id', ids), sb.from('rc_post_comments').select('*').in('post_id', ids).order('created_at')]);
    if(f.error) throw f.error; pfiles.push(...f.data);
    if(r.error || c.error) social = false; else { reacts.push(...r.data); cmts.push(...c.data); } }
  const creacts = [];
  for(let i = 0; i < cmts.length; i += 200){ const q = await sb.from('rc_cmt_reacts').select('comment_id,email,name,kind').in('comment_id', cmts.slice(i, i + 200).map(x => x.id)); if(q.error){ RC.noCReact = true; break; } creacts.push(...q.data); }
  RC.creacts = creacts;
  const bn = await sb.from('rc_banners').select('*').order('slot').order('sort').order('id');
  Object.assign(RC, { posts, pfiles, reacts, cmts, social, banners:bn.error ? [] : bn.data, hasBanners:!bn.error });
}
// Хэрэглэгч сэтгэгдэл бичиж байхад дэлгэцийг дахин зурахгүй (бичсэн нь арилахгүй)
const rcTyping = () => { const a = document.activeElement; return !!(a && a.dataset && 'rccmt' in a.dataset && a.value.trim()); };
async function rcRefreshBoard(){
  if(RC.loading) return; RC.loading = true;
  try{ await rcLoadBoard(); } catch(e){ console.warn('board', e); }
  RC.loading = false;
  if(S.module === 'shift' && !$('#modal-root').innerHTML && RC.view !== 'new' && !rcTyping()) render();
}
async function rcRefresh(quiet){
  if(RC.loading) return; RC.loading = true;
  try{ await rcLoad(); } catch(e){ console.error(e); if(!quiet) toast(errMsg(e), 'bad'); if(!RC.loadedAt) RC.loadedAt = -1; }
  RC.loading = false;
  if(RC.loadedAt > 0 && RC.me && !RC._warned){ RC._warned = true; const st = rcItemStats('me');
    if(st.late) setTimeout(() => toast(`Танд ${st.todo} ажил үлдсэн — ${st.late} нь хугацаа хэтэрсэн`, 'bad'), 600); }
  if(S.module === 'shift' && !(quiet && ($('#modal-root').innerHTML || RC.view === 'new' || rcTyping()))) render();
}
function rcOpen(){
  if(RC.missing){ toast(S.admin ? 'Ээлж солилтын сан тохируулаагүй байна. Supabase SQL Editor дээр shift_setup.sql-ийг ажиллуулна уу.' : 'Ээлж солилтын хэсэг тохируулагдаж байна. Удахгүй нээгдэнэ.', 'bad'); return; }
  if(!rcAccess()){ toast('Танд ээлж солилтын эрх алга. Админтай холбогдоно уу.', 'bad'); return; }
  S.module = 'shift'; RC.view = RC.me ? 'home' : 'hist';
  try{ sessionStorage.setItem('pc_module', 'shift'); history.pushState({ pcm:'shift' }, ''); } catch{}
  RC.loadedAt = 0; render(); window.scrollTo(0, 0);
}
document.addEventListener('visibilitychange', () => {
  if(document.visibilityState === 'visible') rcMaybeRefresh();
});

/* ---------- нүүр хуудасны карт ---------- */
function rcHubCard(mod, icon){
  if(DEMO || rcAccess()) return mod('shift', 'Ээлж солилтын мэдээлэл', 'Ээлж хүлээлцэх, мэдээлэл, файл, түүх', icon, false);
  return `<button class="hub-card soon" data-act="hub-open" data-m="shift"><span class="hub-ic">${icon}</span><span class="hub-t">Ээлж солилтын мэдээлэл</span><span class="hub-s">Ээлж хүлээлцэх, мэдээлэл, файл, түүх</span><span class="hub-badge">${RC.missing ? 'Тун удахгүй' : 'Эрх хэрэгтэй'}</span></button>`;
}

/* ---------- үндсэн харагдац ---------- */
const RC_VTITLE = { home:'Нүүр', ho:'Handover', depts:'Алба', tasks:'Task Assignment', items:'Үргэлжлүүлэх ажил', board:'Newsfeed', hist:'History', members:'Хэрэглэгчид' };
const rcTab = (v, l, ic, cur, n, key) => `<button class="rc-tab ${cur === (key || v) ? 'on' : ''}" data-act="rc-nav" data-v="${v}" ${cur === (key || v) ? 'aria-current="page"' : ''}>${ic}<span>${l}</span>${n ? `<i>${n}</i>` : ''}</button>`;
function viewShift(){
  if(!rcAccess()) return `<div class="rc-lock"><h1 style="font-size:22px">Ээлж солилтын мэдээлэл</h1><p class="muted">Танд энэ хэсгийн эрх алга. Админтай холбогдоно уу.</p><button class="btn" data-act="hub-home">Нүүр хуудас руу буцах</button></div>`;
  if(!RC.loadedAt){ if(!RC.loading) setTimeout(() => rcRefresh(), 0); return `<div class="login" style="background:none"><div class="spinner" role="status" aria-label="Ачаалж байна"></div></div>`; }
  if(!S.admin && RC.view === 'members') RC.view = 'home';
  RCI.items = RCD.list;
  if(!RC.me && ['home','new','in','out'].includes(RC.view)) RC.view = 'hist';
  const pend = rcPending().length + RC.hs.filter(h => rcIsMine(h) && rcIsReview(h)).length, myOpen = rcMyTasks().length + RC.tasks.filter(t => rcTaskMine(t) && t.status === 'review').length, unread = rcUnreadPosts().length;
  const cur = ['new','in','out'].includes(RC.view) ? 'ho' : RC.view;
  const nav = [...(RC.me ? [['home','Нүүр'],['ho','Handover', pend]] : []), ...(rcOverseer() ? [['depts','Алба']] : []), ['tasks','Task Assignment', myOpen], ...(RC.items.length || !RC.noItems ? [['items','Үргэлжлүүлэх ажил', rcItemStats('me').todo]] : []), ...(RC.hasBoard ? [['board','Newsfeed', unread]] : []), ['hist','History'], ...(S.admin ? [['members','Хэрэглэгчид']] : [])];
  const me = RC.me;
  return `<div class="shell rc">
    <aside class="side">
      <button class="side-back" data-act="hub-home" title="Үндсэн нүүр хуудас руу буцах"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg><span class="lbl">Үндсэн нүүр</span></button>
      <div class="brand" data-act="hub-home" title="Үндсэн нүүр хуудас" style="cursor:pointer"><img class="brand-logo" src="logo-dark.png" alt="Premium"><img class="brand-mark-img" src="logo-mark.png" alt="Premium"><span class="brand-app">Ээлж солилтын мэдээлэл</span></div>
      <nav class="nav" aria-label="Цэс">${nav.map(([k, l, n]) => `<button data-act="rc-nav" data-v="${k === 'ho' ? (pend ? 'in' : 'new') : k}" ${cur === k ? 'aria-current="page"' : ''}>${RCI[k]}<span class="lbl">${l}</span>${n ? `<span class="badge"${k === 'board' ? ' style="background:#3d7be0"' : ''}>${n}</span>` : ''}</button>`).join('')}</nav>
      <div class="side-foot">${DEMO ? '<span>Демо горим</span>' : `<span class="role ${S.admin ? 'adm' : 'view'}">${me ? esc([me.dept, me.roster ? 'Roster ' + me.roster : ''].filter(Boolean).join(' · ') || 'Хэрэглэгч') : 'Админ'}${RC_ROLE[me?.role] ? ' · ' + RC_ROLE[me.role] : ''}</span><span class="who-email">${esc(S.user?.email || '')}</span>${me ? (() => { const st = rcNotifState(); return `<button class="logout rc-bell ${st.mute ? 'off' : st.p === 'granted' ? 'on' : ''}" data-act="rc-notif" title="${st.label}" aria-label="${st.label}">${RCI.bell}<span class="lbl">${st.label}</span></button>`; })() : ''}<button class="logout" data-act="pw-change" title="Нууц үг солих" aria-label="Нууц үг солих">${I.lock}<span class="lbl">Нууц үг солих</span></button><button class="logout" data-act="logout" title="Системээс гарах" aria-label="Системээс гарах">${I.out}<span class="lbl">Системээс гарах</span></button>`}</div>
    </aside>
    <header class="rc-mbar"><button class="rc-mb-logo" data-act="hub-home" aria-label="Үндсэн нүүр хуудас"><img src="logo-mark.png" alt=""></button>
      <div class="rc-mb-t"><b>${esc(RC_VTITLE[cur] || 'Ээлж солилт')}</b><small>${esc(me ? [me.dept, me.roster ? 'Roster ' + me.roster : ''].filter(Boolean).join(' · ') : 'Ээлж солилтын мэдээлэл')}</small></div>
      <button class="rc-mb-ic" data-act="rc-refresh" aria-label="Шинэчлэх">${RCD.re || '↻'}</button>
      <button class="rc-mb-av" data-act="rc-menu" aria-label="Цэс, тохиргоо">${me ? avatar(rcProf(me), 'sm') : RCI.members}</button></header>
    <main class="main"><div class="wrap">${DEMO ? '<div class="demo-bar"><b>Демо горим.</b><span>Жишээ өгөгдөл. Өөрчлөлт хадгалагдахгүй.</span></div>' : ''}${RC_VIEWS[RC.view]()}</div></main>
    <nav class="rc-tabbar" aria-label="Үндсэн цэс">
      ${me ? rcTab('home', 'Нүүр', RCI.home, cur) + rcTab(pend ? 'in' : 'out', 'Handover', RCI.ho, cur, pend, 'ho') : rcTab('hist', 'History', RCI.hist, cur)}
      ${me ? `<button class="rc-fab" data-act="rc-nav" data-v="new" aria-label="Шинэ handover"><span>+</span></button>` : ''}
      ${rcTab('tasks', 'Ажил', RCI.tasks, cur, myOpen)}
      <button class="rc-tab ${['items','board','hist','depts','members'].includes(cur) ? 'on' : ''}" data-act="rc-menu" aria-label="Бусад цэс">${RCI.more}<span>Цэс</span>${(rcItemStats('me').todo || 0) + unread ? `<i>${(rcItemStats('me').todo || 0) + unread}</i>` : ''}</button>
    </nav>
  </div>`;
}

function rcStatusChip(h){
  const due = h.due_date ? `<span class="chip ${rcOverdue(h) ? 'chip-bad' : 'chip-plain'}" title="Дуусгах хугацаа">${rcOverdue(h) ? 'Хэтэрсэн · ' : 'Хугацаа · '}${fmtDate(h.due_date)}</span>` : '';
  return due + (rcIsReview(h) ? '<span class="chip chip-warn">Хаах хүсэлт</span>' : rcIsOpen(h) ? '<span class="chip chip-bad">Open</span>' : '<span class="chip chip-ok">Completed</span>');
}
function rcRow(h, tagged){
  const na = rcAttsOf(h.id).length, unread = (rcIsRecipient(h) && rcSt(h) === 'open') || (rcIsMine(h) && rcIsReview(h));
  return `<button class="rc-row ${rcIsReview(h) ? 'st-review' : rcIsOpen(h) ? 'st-open' : 'st-done'} ${unread ? 'unread' : ''}" data-act="rc-open" data-id="${h.id}">
    <span><span class="t">${esc(h.subject)}</span><br><span class="m">${rcWho(h.from_name, h.from_dept, h.from_roster)} → <b>${esc(h.to_label || h.to_value)}</b> · ${rcTime(h.created_at)}</span></span>
    <span class="r">${h.confidential ? `<span class="chip rc-conf" title="Нууцлалтай — зөвхөн илгээгч, хүлээн авагч, хянагч харна">${I.lock} Нууц</span>` : ''}${tagged ? '<span class="chip chip-plain">Handover</span>' : ''}${(() => { const it = rcItemsOf(h.id); return it.length ? `<span class="chip chip-plain" title="Хаагдсан мөр / нийт">${it.filter(x => x.status === 'closed').length}/${it.length}</span>` : ''; })()}${na ? `<span class="chip chip-plain" title="Хавсралт">${RCI.clip} ${na}</span>` : ''}${rcStatusChip(h)}</span></button>`;
}
function rcListHtml(list, empty){
  if(!list.length) return `<div class="panel empty">${empty}</div>`;
  let out = '', day = '';
  for(const h of list){ const d = fmtDate(h.shift_date || ymd(new Date(h.created_at))); if(d !== day){ day = d; out += `<div class="rc-day">${d}</div>`; } out += rcRow(h); }
  return `<div class="rc-list">${out}</div>`;
}
const rcHead = (title, sub, actions = '') => `<div class="page-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="actions"><button class="btn" data-act="rc-refresh" title="Шинэчлэх">${RCI.ref}<span>Шинэчлэх</span></button>${actions}</div></div>`;

function rcHome(){
  const me = RC.me, first = me ? esc(me.full_name.trim().split(/\s+/)[0]) : '';
  const hIn = RC.hs.filter(h => rcIsRecipient(h)), hBy = RC.hs.filter(rcIsMine);
  const tIn = RC.tasks.filter(rcTaskForMe), tBy = RC.tasks.filter(rcTaskMine);
  const cnt = (hs, ts, st) => hs.filter(h => st === 'open' ? rcSt(h) === 'open' : st === 'review' ? rcIsReview(h) : !rcIsOpen(h)).length
    + ts.filter(t => st === 'open' ? ['new','doing'].includes(t.status) : st === 'review' ? t.status === 'review' : t.status === 'done').length;
  const n = (v, l, sc, st, bg, fg, hot) => `<button class="rc-n ${hot && v ? 'hot' : ''}" style="--bg-c:${bg};--fg-c:${fg}" data-act="rc-go" data-scope="${sc}" data-st="${st}"><b>${v}</b><span>${l}</span></button>`;
  const R = ['#fdecec', '#b91c1c'], A = ['#fff4dc', '#b45309'], G = ['#e8f7ee', '#15803d'];
  // Надаас хийх ёстой: надад ирсэн нээлттэй + миний батлах хүсэлт
  const todo = [
    ...hIn.filter(h => rcSt(h) === 'open').map(h => ({ due:h.due_date, at:h.created_at, html:rcRow(h, true) })),
    ...tIn.filter(t => ['new','doing'].includes(t.status)).map(t => ({ due:t.due_date, at:t.created_at, html:rcTaskRow(t) })),
    ...hBy.filter(rcIsReview).map(h => ({ due:'0000', at:h.created_at, html:rcRow(h, true) })),
    ...tBy.filter(t => t.status === 'review').map(t => ({ due:'0000', at:t.created_at, html:rcTaskRow(t) }))
  ].sort((x, y) => String(x.due || '9999').localeCompare(String(y.due || '9999')) || y.at.localeCompare(x.at));
  const unread = rcUnreadPosts().length;
  const dayName = ['Ням','Даваа','Мягмар','Лхагва','Пүрэв','Баасан','Бямба'][new Date().getDay()];
  return `<div class="rc-top"><div><h1>Сайн байна уу${first ? ', ' + first : ''}!</h1>
      <p>${me?.dept ? `<span class="rc-tag">${esc(me.dept)} алба</span>` : ''}${me?.roster ? `<span class="rc-tag">Roster ${esc(me.roster)}</span>` : ''}${RC_ROLE[me?.role] ? `<span class="rc-tag">${RC_ROLE[me.role]}</span>` : ''} ${fmtDate(todayStr())}, ${dayName} · Өөр ээлж, нэг баг.</p></div>
    ${me ? `<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-w" data-act="rc-nav" data-v="new">${RCI.new} Handover илгээх</button>${RC.hasTasks ? `<button class="btn btn-o" data-act="rc-task-new">${RCI.task} Ажил даалгах</button>` : ''}</div>` : ''}</div>
  ${(() => { const st = rcNotifState(); return !DEMO && st.can && st.p === 'default' && !st.mute ? `<div class="rc-alert rc-notif-ask">${RCI.bell}<span style="flex:1"><b>Handover ирэхэд мэдэгдэх үү?</b> Утсанд апп болгож суулгасан бол сайт хаалттай байсан ч утсанд мэдэгдэл ирнэ.</span><button class="btn btn-sm btn-primary" data-act="rc-notif">Мэдэгдэл асаах</button></div>`
    : !DEMO && rcIOS() && !rcStandalone() ? `<div class="rc-alert rc-notif-ask">${RCI.bell}<span style="flex:1"><b>iPhone-д мэдэгдэл авах:</b> Safari-ийн доод хэсгийн Share (⬆) → «Add to Home Screen» дарж апп болгоод, тэр апп-аас нэвтэрч «Мэдэгдэл асаах»-ыг дарна.</span></div>` : ''; })()}
  ${rcItemAlert()}
  <div class="rc-2">
    <section class="rc-box"><h2>${RCI.in} Надад ирсэн ажил <small>— хийгээд хаах хүсэлт илгээнэ</small></h2>
      <div class="rc-3">${n(cnt(hIn, tIn, 'open'), 'Хийх ёстой', 'me', 'open', ...R, true)}${n(cnt(hIn, tIn, 'review'), 'Хаах хүсэлт илгээсэн', 'me', 'review', ...A)}${n(cnt(hIn, tIn, 'done'), 'Completed', 'me', 'closed', ...G)}</div></section>
    <section class="rc-box"><h2>${RCI.out} Хүлээлгэн өгсөн ажил <small>— шалгаад хаана</small></h2>
      <div class="rc-3">${n(cnt(hBy, tBy, 'open'), 'Хийгдэж байна', 'by', 'open', ...R)}${n(cnt(hBy, tBy, 'review'), 'Батлах хүсэлт', 'by', 'review', ...A, true)}${n(cnt(hBy, tBy, 'done'), 'Completed', 'by', 'closed', ...G)}</div></section>
  </div>
  <section class="rc-box"><h2>Анхаарах шаардлагатай <small>${todo.length ? todo.length + ' ажил' : ''}</small>${todo.length > 6 ? '<button class="btn btn-sm" style="margin-left:auto" data-act="rc-go" data-scope="mine" data-st="open">Бүгдийг харах</button>' : ''}</h2>
    ${todo.length ? `<div class="rc-todo">${todo.slice(0, 6).map(x => x.html).join('')}</div>` : '<p class="note" style="margin:0">Танаас хийх ажил алга. Бүгд цэгцтэй байна.</p>'}</section>
  ${rcTeamHtml()}
  <div class="rc-2">
    <section class="rc-box"><h2>${RCI.board} Newsfeed ${unread ? `<span class="chip chip-bad">${unread} шинэ</span>` : ''}<button class="btn btn-sm" style="margin-left:auto" data-act="rc-nav" data-v="board">Нээх</button></h2>
      ${RC.posts.filter(p => !p.archived).slice(0, 3).map(p => `<button class="rc-row" data-act="rc-nav" data-v="board"><span><span class="t">${esc(p.title)}</span><br><span class="m">${esc(p.author_name || '')} · ${rcTime(p.created_at)}</span></span></button>`).join('') || '<p class="note" style="margin:0">Мэдээ алга.</p>'}</section>
    <section class="rc-box"><h2>${RCI.hist} Сүүлийн үйл ажиллагаа<button class="btn btn-sm" style="margin-left:auto" data-act="rc-refresh">${RCI.ref} Шинэчлэх</button></h2>${rcActivityHtml(6)}</section>
  </div>`;
}
// Миний албаны хүмүүс — профайл, ачаалал, шууд илгээх
// Миний алба: ээлжээр (C1 зүүн, C баруун) хуваасан цэнхэр "газрын зураг" — нээлттэй handover-ыг захидал гүйж буй сумаар харуулна
const RC_ZONE_ORDER = ['c1', 'a', 'b', 'c'];
const RC_DIR_RE = /d[ie]?r[ie]?ct[oe]r|захирал|директор/i;   // Director (Drictor гэх мэт алдаатай бичсэнийг ч)
function rcTeamHtml(){
  const me = RC.me; if(!me) return '';
  const d = rcLc(me.dept);
  const team = RC.members.filter(m => m.active && (d ? rcLc(m.dept) === d : m.email === me.email))
    .sort((a, b) => a.full_name.localeCompare(b.full_name));
  if(team.length < 2) return '';
  const load = m => RC.hs.filter(h => rcSt(h) !== 'completed' && rcIsRecipient(h, m) && h.to_kind === 'person').length + RC.tasks.filter(t => rcTaskOpen(t) && t.to_kind === 'person' && rcLc(t.to_value) === m.email).length;
  const zones = new Map();
  const isSup = m => /superintendent|manager/i.test(rcProf(m).position || '') || RC_DIR_RE.test(rcProf(m).position || '');
  const lvl = m => { const p = rcProf(m).position || ''; return RC_DIR_RE.test(p) ? 6 : /superintendent|manager|менежер/i.test(p) ? 5 : /senior|ахлах/i.test(p) ? 4 : /fixed\s*plant/i.test(p) ? 3 : /planning|төлөвлө/i.test(p) ? 2 : /survey|engineer|инженер/i.test(p) ? 1 : 0; };
  // Дараалал: Manager/Superintendent → Senior → Fixed Plant Engineer → Planning Engineer → бусад инженер, Survey → Shift master г.м.
  const heads = team.filter(m => lvl(m) === 6 || (lvl(m) === 5 && !String(m.roster || '').trim()))   // Захирал, ээлжгүй менежер — бүсээс гадна, хамгийн дээр голд
    .sort((a, b) => lvl(b) - lvl(a) || a.full_name.localeCompare(b.full_name));
  for(const m of team){ if(heads.includes(m)) continue; const k = rcLc(m.roster) || '-'; if(!zones.has(k)) zones.set(k, []); zones.get(k).push(m); }
  for(const l of zones.values()) l.sort((a, b) => lvl(b) - lvl(a) || a.full_name.localeCompare(b.full_name));
  const rank = k => { const i = RC_ZONE_ORDER.indexOf(k); return i < 0 ? (k === '-' ? 99 : 50) : i; };
  const zk = [...zones.keys()].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  // Хоёр багана: C1 (ба A) зүүн, C (ба B) баруун; бусдыг хүн цөөтэй тал руу
  const cols = [[], []], cnt = [0, 0];
  const top = zk.filter(k => k === '7/7');   // өдрийн ээлж (7/7) — голд, дээд талд
  for(const k of zk.filter(k => !top.includes(k))){ const side = k === 'c1' || k === 'a' ? 0 : k === 'c' || k === 'b' ? 1 : (cnt[0] <= cnt[1] ? 0 : 1); cols[side].push(k); cnt[side] += zones.get(k).length; }
  cols[1].sort((x, y) => (x === 'c' ? -1 : 0) - (y === 'c' ? -1 : 0));   // баруун талд C дээрээ (C1-тэй тэгш)
  if(!cols[1].length) cols.pop(); else if(!cols[0].length) cols.shift();
  const zoneHtml = k => `<div class="rc-zone" data-zone="${esc(k)}"><div class="rc-zone-h"><b>// ROSTER_${k === '-' ? 'NONE' : esc(String(zones.get(k)[0].roster).toUpperCase())}</b><span>${String(zones.get(k).length).padStart(2, '0')} node</span></div><div class="rc-zone-b">${zones.get(k).map(card).join('')}</div></div>`;
  const card = m => { const pr = rcProf(m), l = load(m), self = m.email === me.email, sup = isSup(m);
    return `<div class="rc-pc rc-mp ${self ? 'me' : ''} ${sup ? 'sup' : ''}" data-node="${esc(m.email)}">
      <span class="rc-mp-av">${avatar(pr, 'sm')}<i class="${l ? 'busy' : 'idle'}" title="${l ? l + ' нээлттэй ажил' : 'Нээлттэй ажилгүй'}"></i></span>
      <span class="rc-mp-t"><b>${esc(m.full_name)}${self ? ' <em>· Та</em>' : ''}</b><small>${sup ? `<span class="rc-sup">${RC_DIR_RE.test(pr.position || '') ? 'DIR' : /manager/i.test(pr.position || '') ? 'MGR' : 'SUPT'}</span>` : ''}${esc(pr.position || '—')}${l ? ` · <span class="ld">${l} нээлттэй</span>` : ''}</small></span>
      ${self ? '' : `<span class="rc-mp-a"><button class="rc-ib" data-act="rc-quick" data-k="ho" data-to="${esc(m.email)}" title="Handover илгээх" aria-label="${esc(m.full_name)} руу handover илгээх">${RCI.ho}</button>${RC.hasTasks ? `<button class="rc-ib" data-act="rc-quick" data-k="task" data-to="${esc(m.email)}" title="Ажил даалгах" aria-label="${esc(m.full_name)}-д ажил даалгах">${RCI.task}</button>` : ''}</span>`}</div>`; };
  const flows = rcTeamFlows(team);
  return `<section class="rc-box"><h2>${RCI.members} Миний алба — ${esc(me.dept)} <small>${team.length} хүн · ${flows.length ? flows.length + ' нээлттэй handover замдаа' : 'картаас шууд илгээнэ'}</small></h2>
    <div class="rc-map" id="rc-map" style="--zones:${cols.length}"><svg class="rc-map-svg" aria-hidden="true"></svg>
      <div class="rc-map-top"><span>&gt; SHIFT_NET :: ${esc(String(me.dept || '').toUpperCase())}<i class="cur">_</i></span><span>${team.length} NODES · ${flows.length} LIVE${flows.length ? ' <b class="dot"></b>' : ''}</span></div>
      ${heads.length ? `<div class="rc-zhead">${heads.map(card).join('')}</div>` : ''}
      ${top.length ? `<div class="rc-ztop">${top.map(zoneHtml).join('')}</div>` : ''}
      <div class="rc-zones">${cols.map(col => `<div class="rc-zcol">${col.map(zoneHtml).join('')}</div>`).join('')}</div>
    </div>
    ${flows.length ? `<p class="rc-map-leg"><span style="color:#00e5ff">━ нээлттэй</span><span style="color:#ffd166">━ хаах хүсэлт</span><span style="color:#ff4d6d">━ хугацаа хэтэрсэн</span><span>✉ сум дээр дарвал handover нээгдэнэ</span></p>` : ''}</section>`;
}
// Нээлттэй handover: хүнээс хүнд, эсвэл хүнээс ээлж рүү (албан доторх)
function rcTeamFlows(team){
  const set = new Set(team.map(m => m.email)), d = rcLc(RC.me?.dept);
  return RC.hs.filter(h => rcSt(h) !== 'completed' && set.has(rcLc(h.from_email)) && (
      (h.to_kind === 'person' && set.has(rcLc(h.to_value)) && rcLc(h.to_value) !== rcLc(h.from_email))
   || (h.to_kind === 'roster' && rcLc(h.to_dept || h.from_dept) === d)))
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).slice(0, 14)
    .map(h => ({ id:h.id, from:rcLc(h.from_email), to:h.to_kind === 'person' ? rcLc(h.to_value) : null, zone:h.to_kind === 'roster' ? rcLc(h.to_value) : null, review:rcIsReview(h), late:rcOverdue(h), subj:h.subject, who:h.from_name, tl:h.to_label || h.to_value }));
}
function rcMapDraw(){
  const map = document.getElementById('rc-map'); if(!map) return;
  const svg = map.querySelector('.rc-map-svg'), team = RC.members.filter(m => m.active && rcLc(m.dept) === rcLc(RC.me?.dept));
  const flows = rcTeamFlows(team), R = map.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`); svg.setAttribute('width', R.width); svg.setAttribute('height', R.height);
  const box = el => { const r = el.getBoundingClientRect(); return { l:r.left - R.left, r:r.right - R.left, t:r.top - R.top, b:r.bottom - R.top, cx:r.left - R.left + r.width / 2, cy:r.top - R.top + r.height / 2 }; };
  const node = em => map.querySelector(`[data-node="${CSS.escape(em)}"]`);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, W = R.width;
  let out = `<defs><marker id="rc-mh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>`;
  const seen = {};
  flows.forEach((f, i) => {
    const ae = node(f.from), be = f.to ? node(f.to) : map.querySelector(`[data-zone="${CSS.escape(f.zone)}"] .rc-zone-h`); if(!ae || !be) return;
    const A = box(ae), B = box(be), key = [f.from, f.to || f.zone].sort().join('|'), k = seen[key] = (seen[key] || 0) + 1;
    let x1, y1, x2, y2, mx, my;
    if(Math.abs(A.cx - B.cx) < Math.max(40, (A.r - A.l) / 2)){            // нэг баганад: гадна тал руу нумарна
      const right = A.cx < W / 2; x1 = right ? A.r : A.l; x2 = right ? B.r : B.l; y1 = A.cy; y2 = f.to ? B.cy : B.b;
      mx = (x1 + x2) / 2 + (right ? 1 : -1) * (34 + 14 * k); my = (y1 + y2) / 2;
    } else {
      const toR = B.cx > A.cx; x1 = toR ? A.r : A.l; y1 = A.cy; x2 = f.to ? (toR ? B.l : B.r) : B.cx; y2 = f.to ? B.cy : B.b + 4;
      mx = (x1 + x2) / 2; my = (y1 + y2) / 2 + (k % 2 ? -1 : 1) * (18 + 16 * k);
    }
    const d = `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    const col = f.late ? '#ff4d6d' : f.review ? '#ffd166' : '#00e5ff', dur = (2.4 + Math.hypot(x2 - x1, y2 - y1) / 400).toFixed(1);
    const env = `<g class="rc-env"><rect x="-11" y="-7.5" width="22" height="15" rx="2" fill="#03101c" stroke="${col}" stroke-width="1.6"/><path d="M-10 -6.5L0 1.5L10 -6.5" fill="none" stroke="${col}" stroke-width="1.5"/></g>`;
    out += `<g class="rc-flow" data-act="rc-open" data-id="${f.id}" role="button"><title>${esc(f.who)} → ${esc(f.tl)}: ${esc(f.subj)}${f.review ? ' (хаах хүсэлт)' : ''}${f.late ? ' — хугацаа хэтэрсэн' : ''}</title>
      <path d="${d}" class="rc-flow-hit"/><path d="${d}" class="rc-flow-p" stroke="${col}" marker-end="url(#rc-mh)"/>
      <circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="4" fill="${col}"/>
      ${still ? `<g transform="translate(${mx.toFixed(1)} ${my.toFixed(1)})">${env}</g>` : `<g>${env}<animateMotion dur="${dur}s" begin="${(i * .5).toFixed(2)}s" repeatCount="indefinite" path="${d}" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".45 0 .55 1"/></g>`}</g>`;
  });
  svg.innerHTML = out;
  if(!map._ro && window.ResizeObserver){ let t; map._ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(rcMapDraw, 80); }); map._ro.observe(map); }
}
// Сүүлийн үйл ажиллагаа: handover, баталгаа, ажил, төлөв, мэдээ
function rcActivity(){
  const out = [], hs = new Map(RC.hs.map(h => [h.id, h])), ts = new Map(RC.tasks.map(t => [t.id, t]));
  for(const h of RC.hs) out.push({ at:h.created_at, act:'rc-open', id:h.id, who:h.from_name, tx:`<b>${esc(h.from_name)}</b> handover илгээлээ → ${esc(h.to_label || h.to_value)}: ${esc(h.subject)}` });
  for(const a of RC.acks){ const h = hs.get(a.handover_id); if(h) out.push({ at:a.acked_at, act:'rc-open', id:h.id, who:a.name, tx:`<b>${esc(a.name || a.email)}</b> хүлээн авснаа баталлаа: ${esc(h.subject)}` }); }
  for(const l of RC.hlog){ const h = hs.get(l.handover_id); if(h && l.action !== 'comment') out.push({ at:l.at, act:'rc-open', id:h.id, who:l.name, tx:`<b>${esc(l.name || l.email)}</b> ${l.action === 'request' ? 'хаах хүсэлт илгээлээ' : l.action === 'close' ? 'хаалаа (Completed)' : 'буцаалаа (Open)'}: ${esc(h.subject)}` }); }
  for(const t of RC.tasks) out.push({ at:t.created_at, act:'rc-task', id:t.id, who:t.from_name, tx:`<b>${esc(t.from_name)}</b> ажил даалгалаа → ${esc(t.to_label || t.to_value)}: ${esc(t.title)}` });
  for(const l of RC.tlog){ const t = ts.get(l.task_id); if(t && l.status) out.push({ at:l.at, act:'rc-task', id:t.id, who:l.name, tx:`<b>${esc(l.name || l.email)}</b>: ${esc(t.title)} → ${RC_TST[l.status]}` }); }
  for(const p of RC.posts) if(!p.archived) out.push({ at:p.created_at, act:'rc-nav', v:'board', who:p.author_name, tx:`<b>${esc(p.author_name)}</b> мэдээ нийтэллээ: ${esc(p.title)}` });
  return out.sort((a, b) => b.at.localeCompare(a.at));
}
function rcActivityHtml(n){
  const l = rcActivity().slice(0, n);
  if(!l.length) return '<p class="note">Одоогоор үйл ажиллагаа алга.</p>';
  return `<div class="rc-act">${l.map(x => { const m = x.who && rcMemberByName(x.who); return `<button data-act="${x.act}" ${x.id ? `data-id="${x.id}"` : ''} ${x.v ? `data-v="${x.v}"` : ''}>${avatar(m ? rcProf(m) : { id:1, full_name:x.who || '?' }, 'sm')}<span class="tx" style="flex:1">${x.tx}<br><span class="faint" style="font-size:12px">${rcTime(x.at)}</span></span></button>`; }).join('')}</div>`;
}
const rcHoTabs = () => `<div class="rc-tabs">${[['in', `Ирсэн${rcPending().length ? ' (' + rcPending().length + ')' : ''}`], ['out', 'Илгээсэн'], ['new', '+ Шинэ handover']].map(([v, l]) => `<button class="btn btn-sm ${RC.view === v ? 'btn-primary' : ''}" data-act="rc-nav" data-v="${v}">${l}</button>`).join('')}</div>`;

// Ахлах, админаас бусад нь зөвхөн өөрийн албан дотор илгээнэ
const rcMyDeptOnly = () => rcIsLead() ? null : rcLc(RC.me?.dept) || '\u0000';
function rcToOptions(kind, withMe){
  const only = rcMyDeptOnly(), mine = rcEmail();
  const act = RC.members.filter(m => m.active && (only == null || rcLc(m.dept) === only));
  if(kind === 'roster'){
    const ds = [...new Set(act.map(m => m.dept).filter(Boolean))].sort();
    return ds.flatMap(d => RC_ROSTERS.map(r => [d + '|' + r, d + ' · Roster ' + r]));
  }
  if(kind === 'dept') return [...new Set(act.map(m => m.dept).filter(Boolean))].sort().map(d => [d, d + ' алба']);
  return act.filter(m => withMe || m.email !== mine).sort((a, b) => (b.email === mine) - (a.email === mine) || a.full_name.localeCompare(b.full_name, 'mn'))
    .map(m => [m.email, (m.email === mine ? 'Би өөрөө — ' : '') + m.full_name + (m.dept || m.roster ? ' — ' + [m.dept, m.roster ? 'Roster ' + m.roster : ''].filter(Boolean).join(' · ') : '')]);
}
const RC_ROSTERS = ['A', 'B', 'C', 'C1'];
const RC_DUE_DAYS = 14; // Дуусгах хугацаа: ээлжийн огнооноос 14 хоног
const rcRosterN = (d, r) => RC.members.filter(m => m.active && rcLc(m.dept) === rcLc(d) && rcLc(m.roster) === rcLc(r)).length;
// Ээлж сонгох: A, B, C, C1 (ахлах бол алба сонгоно)
function rcRosterPick(def){
  const opts = rcToOptions('roster');
  const ds = [...new Set(opts.map(o => o[0].split('|')[0]))];
  if(!ds.length) return null;
  let [dd, dr] = String(def || '').split('|');
  if(!ds.includes(dd)) dd = ds.includes(RC.me?.dept) ? RC.me.dept : ds[0];
  const sel = ds.length > 1 ? `<select class="inp" data-rcrdept aria-label="Алба" style="margin-bottom:8px;max-width:240px">${ds.map(d => `<option value="${esc(d)}" ${d === dd ? 'selected' : ''}>${esc(d)} алба</option>`).join('')}</select>` : `<p class="note" style="margin:0 0 6px">${esc(dd)} албаны ээлж</p>`;
  return `${sel}<div class="rc-rp" role="radiogroup" aria-label="Ээлж">${RC_ROSTERS.map((r, i) => { const n = rcRosterN(dd, r), mine = rcLc(RC.me?.roster) === rcLc(r) && rcLc(RC.me?.dept) === rcLc(dd);
    return `<label class="rc-rp-i"><input type="radio" name="to_value" value="${esc(dd + '|' + r)}" data-r="${r}" ${r === dr ? 'checked' : ''} ${i === 0 ? 'required' : ''}><b>${r}</b><small data-rcrn>${n} хүн${mine ? ' · миний ээлж' : ''}</small></label>`; }).join('')}</div>`;
}
function rcToSelect(kind, def, withMe){
  if(kind === 'roster'){ const h = rcRosterPick(def); if(h) return h; }
  const opts = rcToOptions(kind, withMe);
  if(!opts.length){
    const d = RC.me?.dept, only = rcMyDeptOnly() != null;
    const why = only && !d ? 'Таны алба тохируулагдаагүй байна — Хэрэглэгчид хэсэгт таны «Алба»-г бөглөнө.'
      : only ? `«${esc(d)}» албанд ${kind === 'person' ? 'өөр хэрэглэгч' : kind === 'roster' ? 'ээлж бүхий хэрэглэгч' : 'хэрэглэгч'} бүртгэгдээгүй байна. Handover зөвхөн өөрийн албан дотор явна.`
      : (kind === 'person' ? 'Өөр хэрэглэгч бүртгэгдээгүй байна.' : 'Хэрэглэгчдийн жагсаалтад ' + (kind === 'roster' ? 'ээлж' : 'алба') + ' бүртгэгдээгүй байна.');
    return `<p class="note" style="color:var(--bad)">${why} Админд хандана уу.</p>`;
  }
  def = def ?? (kind === 'dept' ? RC.me?.dept : '');
  if(kind !== 'person' && opts.length === 1) def = opts[0][0];
  const card = ([v, l], i) => {
    let pic, sub = '';
    if(kind === 'person'){ const m = RC.members.find(x => x.email === v) || { full_name:l, email:v }; const pr = rcProf(m);
      pic = avatar(pr, 'md'); l = (v === rcEmail() ? 'Би өөрөө — ' : '') + m.full_name; sub = [pr.position, m.roster ? 'Roster ' + m.roster : ''].filter(Boolean).join(' · '); }
    else { const n = kind === 'dept' ? RC.members.filter(m => m.active && rcLc(m.dept) === rcLc(v)).length : RC.members.filter(m => m.active && (m.dept || '') + '|' + m.roster === v).length;
      pic = `<span class="rc-pp-ic">${kind === 'dept' ? RCI.members : RCI.ho}</span>`; sub = n + ' хүн'; }
    return `<label class="rc-pp-i" data-q="${esc(rcLc(l + ' ' + sub))}"><input type="radio" name="to_value" value="${esc(v)}" ${v === def ? 'checked' : ''} ${i === 0 ? 'required' : ''}>${pic}<span class="rc-pp-t"><b>${esc(l)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></label>`;
  };
  const picked = opts.some(o => o[0] === def);
  return `<div class="rc-ppw${picked ? ' picked' : ''}">${kind === 'person' && opts.length > 8 ? '<input class="inp search" type="search" placeholder="Нэрээр хайх…" data-rcpp aria-label="Хүн хайх" style="margin-bottom:8px">' : ''}<div class="rc-pp" role="radiogroup" aria-label="Хүлээн авагч">${opts.map(card).join('')}</div>${opts.length > 1 ? `<button type="button" class="btn btn-sm rc-pp-chg" data-act="rc-pp-chg">${RCD.re} Өөр ${kind === 'person' ? 'хүн' : 'алба'} сонгох</button>` : ''}</div>`;
}
// Хэрэглэгчийн профайл: сургалтын системийн ажилтны зураг, албан тушаалтай нэгтгэнэ (имэйл, эсвэл нэрээр)
function rcProf(m){
  const emps = S.emps || [];
  if(RC._pe !== emps){ RC._pe = emps; RC._pmail = new Map(); RC._pname = new Map();
    for(const e of emps){ if(e.email) RC._pmail.set(rcLc(e.email), e); const k = normKey(e.full_name || ''); if(k) RC._pname.set(k, e);
      const parts = String(e.full_name || '').trim().split(/\s+/); if(parts.length > 1) RC._pname.set(normKey(parts.slice(1).join(' ') + ' ' + parts[0]), e); } }
  if(!RC._qmail || RC._ppl !== RC.people){ RC._ppl = RC.people; RC._qmail = new Map(); RC._qname = new Map();
    for(const e of RC.people || []){ if(e.email) RC._qmail.set(rcLc(e.email), e); const k = normKey(e.full_name || ''); if(k) RC._qname.set(k, e);
      const parts = String(e.full_name || '').trim().split(/\s+/); if(parts.length > 1) RC._qname.set(normKey(parts.slice(1).join(' ') + ' ' + parts[0]), e); } }
  const e = RC._pmail.get(rcLc(m.email)) || RC._pname.get(normKey(m.full_name || '')) || RC._qmail.get(rcLc(m.email)) || RC._qname.get(normKey(m.full_name || ''));
  let h = 0; for(const c of String(m.email || m.full_name || '')) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return { id:e?.id || h + 1, full_name:m.full_name, photo_url:m.photo || e?.photo_url || null, position:m.position || e?.position || '' };   // Хэрэглэгчид хэсэгт оруулсан албан тушаал, зураг давуу
}
const rcMemberByName = n => RC.members.find(m => m.full_name === n);
// Хүлээн авагчийн сонголтыг (ээлж/алба/хүн) хадгалах утга болгоно
function rcTarget(kind, v){
  if(kind === 'roster'){ const [d, r] = v.split('|'); return { to_value:r, to_dept:d || null, to_label:(d ? d + ' · ' : '') + 'Roster ' + r }; }
  if(kind === 'dept') return { to_value:v, to_dept:null, to_label:v + ' алба' };
  return { to_value:v, to_dept:null, to_label:RC.members.find(m => m.email === v)?.full_name || v };
}
const rcSeg = (name, opts, cur, data = 'data-rckind') => `<div class="rc-seg" role="radiogroup">${opts.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}" ${v === cur ? 'checked' : ''} ${data}>${l}</label>`).join('')}</div>`;

function rcNew(){
  const me = RC.me;
  return `${rcHead('Handover', 'Ээлжээс бууж байгаа мэдээллээ дараагийн ээлжид үлдээнэ.')}${rcHoTabs()}
  <form class="panel panel-body rc-form" data-form="rc-new" autocomplete="off">
    <div class="field"><span class="lbl-s">Хэнд илгээх вэ</span>
      ${rcSeg('to_kind', [['person','Хүн рүү'],['roster','Ээлж рүү'],['dept','Алба руу']], RC.preTo?.kind || 'person')}
      <div id="rc-to" style="margin-top:8px">${rcToSelect(RC.preTo?.kind || 'person', RC.preTo?.value)}</div></div>
    <div class="grid2">
      <div class="field"><label for="rc-subj">Гарчиг</label><input class="inp" id="rc-subj" name="subject" required maxlength="300" value="Ээлж хүлээлцэх${me?.roster ? ' — Roster ' + esc(me.roster) : ''}"></div>
      <div class="field"><label for="rc-date">Ээлжийн огноо</label><input class="inp" id="rc-date" name="shift_date" type="date" required value="${todayStr()}" data-rcshift></div>
    </div>
    <div class="grid2"><div class="field"><label for="rc-due">Дуусгах хугацаа</label><input class="inp" id="rc-due" name="due_date" type="date" required min="${todayStr()}" value="${addDays(todayStr(), RC_DUE_DAYS)}" data-rcdue="auto"><small class="faint" id="rc-due-h">Ээлжийн огнооноос ${RC_DUE_DAYS} хоногийн дараа (автоматаар)</small></div>
      <div class="field"><span class="lbl-s">Хүлээлгэн өгөх ээлж</span><div class="rc-seg" role="radiogroup" aria-label="Хүлээлгэн өгөх ээлж">${RC_ROSTERS.map(r => `<label><input type="radio" name="from_roster_pick" value="${r}" ${rcLc(r) === rcLc(me?.roster) ? 'checked' : ''} data-rcsubjr>Roster ${r}</label>`).join('')}</div><small class="faint">Сонгосон ээлж гарчигт орно</small></div></div>
    <div class="field"><label for="rc-done">Гүйцэтгэсэн ажил</label><textarea class="inp" id="rc-done" name="done" placeholder="Энэ ээлжинд хийж дууссан ажлууд"></textarea></div>
    <div class="field"><span class="lbl-s">Үргэлжлүүлэх ажил — мөр бүр нэг ажил (T-001, T-002 …)</span>
      <div class="rc-irows" id="rc-irows">${[1, 2, 3].map(i => rcItemInput(i)).join('')}</div>
      <button type="button" class="rc-addrow" data-act="rc-irow-add">+ Мөр нэмэх</button></div>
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
function rcFileChips(){ return RC.files.map((f, i) => `<span class="rc-fchip">${/^image\//.test(f.type || '') ? `<img class="rc-fthumb" alt="" src="${f._u || (f._u = URL.createObjectURL(f))}">` : ''}<span title="${esc(f.name)}">${esc(f.name)} · ${rcSize(f.size)}</span><button type="button" data-act="rc-unfile" data-i="${i}" aria-label="${esc(f.name)} хасах">×</button></span>`).join(''); }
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
const rcItemInput = n => `<div class="rc-irow-w"><div class="rc-irow"><span class="rc-code">T-${String(n).padStart(3, '0')}</span><input class="inp" name="item" data-n="${n}" maxlength="500" placeholder="${n === 1 ? 'Жишээ: Сургалт захиалах' : 'Үргэлжлүүлэх ажил'}" aria-label="Ажил ${n}" data-rcitxt>
  <span class="rc-its open rc-irow-st" hidden aria-live="polite">Нээлттэй</span>
  <label class="btn rc-irow-f" title="Энэ мөрт зураг, файл нэмэх">${RCI.clip}<span>Зураг, файл</span><input type="file" multiple accept="${RC_ACCEPT}" data-rcnewit="${n}" hidden></label><button type="button" class="btn rc-irow-x" data-act="rc-irow-rm" title="Мөр устгах" aria-label="Мөр устгах">✕</button></div>
  <div class="rc-files rc-irow-c" id="rc-nif-${n}"></div></div>`;
// Шинэ handover-ын маягтад мөр бүрийн сонгосон файлууд
const rcNifChips = n => (RC.newIt[n] || []).map((f, i) => `<span class="rc-fchip"><span title="${esc(f.name)}">${esc(f.name)} · ${rcSize(f.size)}</span><button type="button" data-act="rc-nif-rm" data-n="${n}" data-i="${i}" aria-label="${esc(f.name)} хасах">×</button></span>`).join('');
const rcEdChips = () => RC.files.map((f, i) => `<span class="rc-fchip"><span title="${esc(f.name)}">${esc(f.name)} · ${rcSize(f.size)}</span><button type="button" data-act="rc-edf-rm" data-i="${i}" aria-label="${esc(f.name)} хасах">×</button></span>`).join('');
async function rcSend(f){
  const itemRows = [...f.querySelectorAll('input[name="item"]')].map(x => ({ n:Number(x.dataset.n), text:x.value.trim() })).filter(x => x.text);
  const itemTexts = itemRows.map(x => x.text);
  const orphan = Object.keys(RC.newIt).filter(n => RC.newIt[n]?.length && !itemRows.some(r => r.n === Number(n)));
  if(orphan.length) return toast(`T-${String(orphan[0]).padStart(3, '0')}: файл хавсаргасан мөрт ажлаа бичнэ үү`, 'bad');
  const kind = f.to_kind.value, v = f.to_value?.value || '';
  if(!v) return toast('Хүлээн авагчаа сонгоно уу', 'bad');
  const subject = f.subject.value.trim(); if(!subject) return toast('Гарчиг бичнэ үү', 'bad');
  const tg = rcTarget(kind, v), to_label = tg.to_label;
  const row = { to_kind:kind, ...tg, subject, shift_date:f.shift_date.value || todayStr(), due_date:f.due_date.value || null,
    done:f.done.value.trim() || null, pending:itemTexts.join('\n') || null, info:f.info.value.trim() || null };
  if(!row.done && !row.pending && !row.info && !RC.files.length) return toast('Ядаж нэг талбар бөглөнө үү', 'bad');
  const btn = $('#rc-send'); btn.disabled = true; btn.textContent = 'Илгээж байна…';
  const failed = []; let h;
  try{
    if(DEMO){ const me = RC.me || {}; h = { ...row, id:++RC.demoId, created_at:new Date().toISOString(), status:'open', from_email:rcEmail(), from_name:me.full_name || rcEmail(), from_dept:me.dept, from_roster:me.roster }; RC.hs.unshift(h); }
    else { const { data, error } = await sb.from('rc_handovers').insert(row).select().single(); if(error) throw error; h = data; RC.hs.unshift(h); }
    if(itemTexts.length){
      if(DEMO) itemTexts.forEach((t, i) => RC.items.push({ id:++RC.demoId, handover_id:h.id, seq:i + 1, text:t, status:'open', created_by:RC.me?.full_name }));
      else { const r = await sb.from('rc_handover_items').insert(itemTexts.map(t => ({ handover_id:h.id, text:t }))).select(); if(r.error) failed.push('Үргэлжлүүлэх ажлын мөрүүд: ' + r.error.message); else RC.items.push(...r.data); }
      // мөр бүрийн файл
      const saved = rcItemsOf(h.id), keep = RC.files;
      for(const [i, row] of itemRows.entries()){
        const fl = RC.newIt[row.n] || [], it = saved[i]; if(!fl.length || !it) continue;
        RC.files = fl;
        try{ failed.push(...await rcUploadAll('i' + it.id, 'rc_item_files', 'item_id', it.id, RC.ifiles, btn, { handover_id:h.id })); } finally { RC.files = keep; }
      }
    }
    failed.push(...await rcUploadAll(String(h.id), 'rc_attachments', 'handover_id', h.id, RC.atts, btn));
    // Хүнд шууд илгээсэн бол тухайн хүний имэйл рүү мэдэгдэл (алдаа гарсан ч handover хадгалагдсан хэвээр)
    if(!DEMO) try{ const r = await sb.rpc('rc_push_handover', { hid:h.id }); if(r.error) console.warn('push', r.error.message); } catch(e){ console.warn('push', e); }
    if(!DEMO && kind === 'person') try{ const r = await sb.rpc('rc_notify_handover', { hid:h.id }); if(r.error) console.warn('notify', r.error.message); else RC.mailed = r.data === 'sent'; } catch(e){ console.warn('notify', e); }
  } catch(e){ console.error(e); btn.disabled = false; btn.textContent = 'Илгээх'; return toast(errMsg(e), 'bad'); }
  RC.files = []; RC.newIt = {}; RC.view = 'out'; render(); window.scrollTo(0, 0);
  toast(`Handover илгээгдлээ → ${to_label}${RC.mailed ? ' · имэйл илгээгдлээ' : ''}`); RC.mailed = false;
  rcFailed(failed, 'Handover');
}
const rcFailed = (failed, what) => failed.length && openModal({ title:'Зарим файл байршсангүй', body:`<p style="margin:0 0 8px">${what} хадгалагдсан, гэхдээ дараах файлууд байршсангүй:</p><ul style="margin:0;padding-left:18px">${failed.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="note" style="margin-top:10px">Шаардлагатай бол дахин илгээнэ үү.</p><div class="m-foot"><button class="btn btn-primary" data-act="close">Ойлголоо</button></div>` });
// RC.files-ийг файлын санд байршуулж, бүртгэлийн хүснэгтэд (rc_attachments / rc_post_files) нэмнэ
async function rcUploadAll(prefix, table, fk, id, list, btn, extra = {}){
  const failed = [];
  for(const [i, file] of RC.files.entries()){
    if(btn) btn.textContent = `Файл байршуулж байна (${i + 1}/${RC.files.length})…`;
    try{
      const p = await rcPrep(file);
      const path = `${prefix}/${Date.now().toString(36)}-${i}-${Math.random().toString(36).slice(2, 8)}.${rcExt(p.name) || 'bin'}`;
      const row = { [fk]:id, ...extra, path, name:p.name, size:p.blob.size, mime:p.type };
      if(DEMO){ RC.urls[path] = { url:URL.createObjectURL(p.blob), exp:Infinity }; list.push({ ...row, id:++RC.demoId, created_at:new Date().toISOString() }); continue; }
      const up = await sb.storage.from(RC_BUCKET).upload(path, p.blob, { contentType:p.type, upsert:false });
      if(up.error) throw up.error;
      const a = await sb.from(table).insert(row).select().single();
      if(a.error) throw a.error; list.push(a.data);
    } catch(e){ console.error(e); failed.push(`${file.name}: ${e.message || e}`); }
  }
  return failed;
}

function rcFTabs(key, list){
  const n = f => rcHoFilter(list, f).length, cur = RC[key];
  const b = (f, l, cls) => `<button class="btn btn-sm ${cur === f ? 'btn-primary' : ''}" data-act="rc-hof" data-k="${key}" data-v="${f}"${cur === f && cls ? ` style="background:var(--${cls});border-color:var(--${cls})"` : ''}>${l} (${n(f)})</button>`;
  return `<div class="toolbar"><span style="display:flex;gap:6px;flex-wrap:wrap">${b('open', 'Open', 'bad')}${b('done', 'Completed', 'ok')}${b('all', 'Бүгд')}</span></div>`;
}
function rcIn(){
  const all = RC.hs.filter(h => rcIsRecipient(h));
  return `${rcHead('Handover', 'Танд, таны ээлж эсвэл албанд ирсэн ажил — хийгээд хаана')}${rcHoTabs()}${rcFTabs('inF', all)}
  ${rcListHtml(rcHoFilter(all, RC.inF), RC.inF === 'open' ? 'Танд нээлттэй handover алга.' : 'Handover алга.')}`;
}
function rcOut(){
  const all = RC.hs.filter(rcIsMine);
  return `${rcHead('Handover', 'Таны илгээсэн ажил — хүлээн авагч хаасан эсэх')}${rcHoTabs()}${rcFTabs('outF', all)}${rcListHtml(rcHoFilter(all, RC.outF), RC.outF === 'open' ? 'Нээлттэй handover алга.' : 'Handover алга.')}`;
}
// Түүх: handover, ажил, мэдээ нэг дор
function rcHistItems(){
  const f = RC.hf, q = rcLc(f.q), k = f.kind, out = [];
  const inRange = d => (!f.from || d >= f.from) && (!f.to || d <= f.to);
  const hit = arr => !q || arr.some(v => rcLc(v).includes(q));
  if(['all','ho','in','out','na','hopen','hdone'].includes(k)) for(const h of RC.hs){
    if((k === 'in' && !rcIsRecipient(h)) || (k === 'out' && !rcIsMine(h)) || (k === 'na' && rcAcksOf(h.id).length) || (k === 'hopen' && !rcIsOpen(h)) || (k === 'hdone' && rcIsOpen(h))) continue;
    const d = h.shift_date || ymd(new Date(h.created_at));
    if(inRange(d) && hit([h.subject, h.done, h.pending, h.info, h.from_name, h.from_dept, h.from_roster, h.to_label, ...rcAttsOf(h.id).map(a => a.name), ...rcAcksOf(h.id).map(a => a.name)]))
      out.push({ d, at:h.created_at, html:rcRow(h) });
  }
  if(['all','task','tdone'].includes(k)) for(const t of RC.tasks){
    if(k === 'tdone' && t.status !== 'done') continue;
    const d = ymd(new Date(t.created_at));
    if(inRange(d) && hit([t.title, t.details, t.from_name, t.to_label, t.done_by, ...rcTlogOf(t.id).map(l => (l.name || '') + ' ' + (l.note || ''))])) out.push({ d, at:t.created_at, html:rcTaskRow(t) });
  }
  if(['all','post'].includes(k)) for(const p of RC.posts){
    const d = ymd(new Date(p.created_at));
    if(inRange(d) && hit([p.title, p.body, p.author_name, p.aud_label, ...rcPfilesOf(p.id).map(x => x.name)])) out.push({ d, at:p.created_at, html:rcPostRow(p) });
  }
  return out.sort((a, b) => b.d.localeCompare(a.d) || b.at.localeCompare(a.at));
}
function rcHistHtml(items){
  if(!items.length) return '<div class="panel empty">Тохирох бүртгэл алга.</div>';
  let out = '', day = '';
  for(const x of items){ const d = fmtDate(x.d); if(d !== day){ day = d; out += `<div class="rc-day">${d}</div>`; } out += x.html; }
  return `<div class="rc-list">${out}</div>`;
}
function rcHist(){
  const f = RC.hf, items = rcHistItems(), o = (v, l) => `<option value="${v}" ${f.kind === v ? 'selected' : ''}>${l}</option>`;
  return `${rcHead('History', 'Өмнөх мэдээлэл, ажлын түүх — устгагдахгүй, хэн хэзээ юу хийснийг хадгална')}
  <div class="toolbar">
    <input class="inp search" type="search" placeholder="Хайх: ажил, нэр, файл…" value="${esc(f.q)}" data-rch="q" aria-label="Хайх">
    <select class="inp" data-rch="kind" aria-label="Төрөл">${o('all', 'Бүгд')}${o('ho', 'Handover')}${RC.me ? o('in', 'Handover — надад ирсэн') + o('out', 'Handover — миний илгээсэн') : ''}${o('hopen', 'Handover — Open')}${o('hdone', 'Handover — Completed')}${o('na', 'Handover — хүлээн аваагүй')}${RC.hasTasks ? o('task', 'Ажил') + o('tdone', 'Ажил — дууссан') : ''}${RC.hasBoard ? o('post', 'Мэдээлэл') : ''}</select>
    <input class="inp" type="date" value="${esc(f.from)}" data-rch="from" aria-label="Эхлэх огноо" style="flex:0 1 150px">
    <input class="inp" type="date" value="${esc(f.to)}" data-rch="to" aria-label="Дуусах огноо" style="flex:0 1 150px">
  </div>
  <p class="note" id="rc-cnt">${items.length} бүртгэл</p>
  <div id="rc-hlist">${rcHistHtml(items)}</div>`;
}

/* ---------- TASK ASSIGNMENT ---------- */
const rcTlogOf = id => RC.tlog.filter(l => l.task_id === id).sort((a, b) => a.at.localeCompare(b.at));
const rcIsLead = () => S.admin || ['lead','supervisor'].includes(RC.me?.role);
const RC_ROLE = { lead:'Ахлах', supervisor:'Хянагч' };
const rcTaskMine = t => rcLc(t.from_email) === rcEmail();
const rcTaskForMe = t => { const m = RC.me; if(!m) return false;
  return (t.to_kind === 'person' && rcLc(t.to_value) === rcLc(m.email)) || (t.to_kind === 'dept' && !!m.dept && rcLc(t.to_value) === rcLc(m.dept))
    || (t.to_kind === 'roster' && !!m.roster && rcLc(t.to_value) === rcLc(m.roster) && (!t.to_dept || rcLc(t.to_dept) === rcLc(m.dept))); };
const rcTaskCanAct = t => rcIsLead() || rcTaskMine(t) || rcTaskForMe(t);
const rcTaskOpen = t => ['new','doing','review'].includes(t.status);
const rcMyTasks = () => RC.tasks.filter(t => rcTaskForMe(t) && (t.status === 'new' || t.status === 'doing'));
function rcDueHtml(t){
  if(!t.due_date) return '';
  const d = daysUntil(t.due_date), late = rcTaskOpen(t) && d < 0;
  return ` · Хугацаа: <span class="${late ? 'rc-due-bad' : ''}">${fmtDate(t.due_date)}${rcTaskOpen(t) ? (d < 0 ? ` (${-d} хоног хэтэрсэн)` : d === 0 ? ' (өнөөдөр)' : '') : ''}</span>`;
}
function rcTaskRow(t){
  const forMe = rcTaskForMe(t) && rcTaskOpen(t);
  return `<button class="rc-row ${t.status === 'review' ? 'st-review' : rcTaskOpen(t) ? 'st-open' : t.status === 'done' ? 'st-done' : 'st-cancel'} ${(forMe && t.status === 'new') || (rcTaskMine(t) && t.status === 'review') ? 'unread' : ''}" data-act="rc-task" data-id="${t.id}">
    <span><span class="t">${esc(t.title)}</span><br><span class="m">Хариуцагч: <b>${esc(t.to_label || t.to_value)}</b> · Даалгасан: ${rcWho(t.from_name, t.from_dept, t.from_roster)}${rcDueHtml(t)}</span></span>
    <span class="r"><span class="chip chip-plain">Ажил</span>${t.priority === 'high' ? '<span class="chip chip-hi">Яаралтай</span>' : ''}<span class="chip ${RC_TCH[t.status]}">${RC_TST[t.status]}</span></span></button>`;
}
// Task Assignment: даалгавар + хугацаатай handover нэг дор. Нээлттэй — улаан, дууссан — ногоон.
function rcWorkItems(scope){
  const items = [];
  const inScope = (forMe, byMe) => scope === 'all' || (scope === 'me' && forMe) || (scope === 'by' && byMe) || (scope === 'mine' && (forMe || byMe));
  if(RC.hasTasks) for(const t of RC.tasks) if(inScope(rcTaskForMe(t), rcTaskMine(t)))
    items.push({ open:rcTaskOpen(t), review:t.status === 'review', due:t.due_date, at:t.created_at, hi:t.priority === 'high', by:rcTaskMine(t), html:rcTaskRow(t) });
  for(const h of RC.hs) if(inScope(rcIsRecipient(h), rcIsMine(h)))
    items.push({ open:rcIsOpen(h), review:rcIsReview(h), due:h.due_date, at:h.created_at, hi:false, by:rcIsMine(h), html:rcRow(h, true) });
  return items;
}
function rcTasks(){
  const f = RC.tf, all = rcWorkItems(f.scope);
  const list = all.filter(x => f.st === 'all' || (f.st === 'open' ? x.open : f.st === 'review' ? x.review : !x.open))
    .sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));  // шинэ нь эхэндээ, огнооны дарааллаар
  const nOpen = all.filter(x => x.open).length, nDone = all.length - nOpen;
  const tab = (k, v, l, cls) => `<button class="btn btn-sm ${f[k] === v ? 'btn-primary' : ''}" data-act="rc-tf" data-k="${k}" data-v="${v}"${f[k] === v && cls ? ` style="background:var(--${cls});border-color:var(--${cls})"` : ''}>${l}</button>`;
  const cnt = sc => rcWorkItems(sc).filter(x => x.open).length;
  return `${rcHead('Task Assignment', 'Таны хүлээлгэн өгсөн болон танд ирсэн ажил — Open улаан, хаах хүсэлт шар, Completed ногоон. Ажлыг даалгасан хүн хаана.', RC.me && RC.hasTasks ? '<button class="btn btn-primary" data-act="rc-task-new">+ Ажил даалгах</button>' : '')}
  <div class="toolbar" style="justify-content:space-between">
    <span class="rc-tabs">${RC.me ? tab('scope', 'mine', `Миний бүх ажил (${cnt('mine')})`) + tab('scope', 'me', `Надад ирсэн (${cnt('me')})`) + tab('scope', 'by', `Хүлээлгэн өгсөн (${cnt('by')})`) : ''}${rcIsLead() ? tab('scope', 'all', 'Бүгд') : ''}</span>
    <span class="rc-tabs">${tab('st', 'open', `Open (${nOpen})`, 'bad')}${tab('st', 'review', `Хаах хүсэлт (${all.filter(x => x.review).length})`, 'warn')}${tab('st', 'closed', `Completed (${nDone})`, 'ok')}${tab('st', 'all', 'Бүгд')}</span>
  </div>
  ${!RC.hasTasks ? '<p class="note">Даалгавар (Task) хэсгийг нээхийн тулд Supabase дээр shift_setup.sql-ийг дахин ажиллуулна уу. Одоогоор зөвхөн handover харагдаж байна.</p>' : ''}
  ${!list.length ? `<div class="panel empty">${f.st === 'open' ? 'Нээлттэй ажил алга.' : 'Ажил алга.'}</div>`
    : f.scope === 'mine' ? `<div class="rc-2col">${[['Надад ирсэн ажил', list.filter(x => !x.by)], ['Хүлээлгэн өгсөн ажил', list.filter(x => x.by)]].map(([t, l]) =>
        `<section><h3 class="rc-sec">${t} <span class="faint">(${l.length})</span></h3>${l.length ? `<div class="rc-list">${l.map(x => x.html).join('')}</div>` : '<div class="panel empty" style="padding:14px">Ажил алга.</div>'}</section>`).join('')}</div>`
    : `<div class="rc-list">${list.map(x => x.html).join('')}</div>`}`;
}
function rcTaskForm(pre = {}){
  const kind = pre.to_kind || 'person';
  return `<form data-form="rc-task" class="rc-form"><input type="hidden" name="handover_id" value="${pre.handover_id || ''}">
    ${pre.handover_id ? `<p class="note">Handover-оос: <b>${esc(RC.hs.find(h => h.id === pre.handover_id)?.subject || '')}</b></p>` : ''}
    <div class="field"><span class="lbl-s">Хариуцагч</span>${rcSeg('to_kind', [['person','Хүн'],['roster','Ээлж'],['dept','Алба']], kind, 'data-rckind data-withme')}
      <div id="rc-to" style="margin-top:6px">${rcToSelect(kind, pre.to_value || '', true)}</div></div>
    <div class="field"><label for="rt-title">Ажил</label><input class="inp" id="rt-title" name="title" required maxlength="300" value="${esc(pre.title || '')}"></div>
    <div class="field"><label for="rt-det">Дэлгэрэнгүй</label><textarea class="inp" id="rt-det" name="details" rows="4">${esc(pre.details || '')}</textarea></div>
    <div class="grid2"><div class="field"><label for="rt-due">Дуусгах хугацаа</label><input class="inp" id="rt-due" name="due_date" type="date" min="${todayStr()}"></div>
      <div class="field" style="justify-content:flex-end"><label class="check" style="min-height:38px"><input type="checkbox" name="high"> Яаралтай</label></div></div>
    <div class="m-foot"><button type="button" class="btn" data-act="close">Болих</button><button class="btn btn-primary" type="submit" id="rt-save">Даалгах</button></div></form>`;
}
function rcTaskBody(t){
  const logs = rcTlogOf(t.id), h = t.handover_id ? RC.hs.find(x => x.id === t.handover_id) : null;
  const boss = rcIsLead() || rcTaskMine(t), doer = rcTaskForMe(t), st = t.status;
  const btn = (s2, l, cls = 'btn-primary', style = '') => `<button class="btn ${cls}" ${style ? `style="${style}"` : ''} data-act="rc-tstat" data-id="${t.id}" data-s="${s2}">${l}</button>`;
  const G = 'background:var(--ok);border-color:var(--ok)';
  const actions = [
    doer && st === 'new' ? btn('doing', 'Эхлүүлэх') : '',
    doer && (st === 'new' || st === 'doing') ? btn('review', 'Ажил дууссан — хаах хүсэлт', 'btn-primary', G) : '',
    boss && rcTaskOpen(t) ? btn('done', st === 'review' ? 'Батлаад хаах (Completed)' : 'Хаах (Completed)', 'btn-primary', G) : '',
    boss && st === 'review' ? btn('doing', 'Буцаах (Open)', 'btn-danger') : '',
    boss && !rcTaskOpen(t) ? btn('doing', 'Дахин нээх', 'btn') : '',
    boss && rcTaskOpen(t) ? btn('cancelled', 'Цуцлах', 'btn-danger') : '',
    btn('', 'Тэмдэглэл нэмэх', 'btn')].filter(Boolean).join('');
  return `<div class="rc-det">
    <div class="rc-meta"><span>Хариуцагч: <b>${esc(t.to_label || t.to_value)}</b></span><span>Даалгасан: <b>${rcWho(t.from_name, t.from_dept, t.from_roster)}</b></span><span>${rcTime(t.created_at)}</span>${t.due_date ? `<span>${rcDueHtml(t).replace(/^ · /, '')}</span>` : ''}</div>
    <div class="chips-row"><span class="chip ${RC_TCH[t.status]}">${RC_TST[t.status]}</span>${t.priority === 'high' ? '<span class="chip chip-hi">Яаралтай</span>' : ''}${t.done_by ? `<span class="chip chip-plain">Гүйцэтгэсэн: ${esc(t.done_by)}</span>` : ''}</div>
    ${t.details ? `<div class="rc-sec"><h3>Дэлгэрэнгүй</h3><p>${linkify(t.details)}</p></div>` : ''}
    ${h ? `<div class="rc-sec"><h3>Холбоотой handover</h3><button class="btn btn-sm" data-act="rc-open" data-id="${h.id}">${esc(h.subject)} · ${fmtDate(h.shift_date)}</button></div>` : ''}
    <div class="rc-sec"><h3>Явц</h3><div class="rc-tlog"><div><span class="faint">${rcTime(t.created_at)}</span> · ${esc(t.from_name)} даалгасан</div>${logs.map(l => `<div><span class="faint">${rcTime(l.at)}</span> · <b>${esc(l.name || l.email)}</b>${l.status ? ` → ${RC_TST[l.status]}` : ''}${l.note ? `: ${esc(l.note)}` : ''}</div>`).join('')}</div></div>
    ${rcTaskCanAct(t) ? `<div class="rc-ack-box" style="background:var(--surface-2)"><div class="field"><label for="rt-note">Тэмдэглэл (заавал биш)</label><input class="inp" id="rt-note" maxlength="500" placeholder="Жишээ: Сэлбэг ирэхийг хүлээж байна"></div>
      ${doer && st === 'review' ? '<p class="note" style="margin:0">Хаах хүсэлт илгээсэн — ажил даалгасан хүний шийдвэрийг хүлээж байна.</p>' : ''}<div class="rc-tabs">${actions}</div></div>` : ''}
  </div>`;
}
function rcShowTask(id){ const t = RC.tasks.find(x => x.id === id); if(t) openModal({ title:t.title, body:rcTaskBody(t), wide:true }); }
async function rcTaskSave(f){
  const kind = f.to_kind.value, v = f.to_value?.value || '';
  if(!v) return toast('Хариуцагчаа сонгоно уу', 'bad');
  const title = f.title.value.trim(); if(!title) return toast('Ажлын нэр бичнэ үү', 'bad');
  const row = { to_kind:kind, ...rcTarget(kind, v), title, details:f.details.value.trim() || null, due_date:f.due_date.value || null,
    priority:f.high.checked ? 'high' : 'normal', handover_id:Number(f.handover_id.value) || null };
  const btn = $('#rt-save'); btn.disabled = true;
  const t = await run(async () => {
    if(DEMO){ const me = RC.me || {}; const x = { ...row, id:++RC.demoId, created_at:new Date().toISOString(), status:'new', from_email:rcEmail(), from_name:me.full_name, from_dept:me.dept, from_roster:me.roster }; RC.tasks.unshift(x); return x; }
    const { data, error } = await sb.from('rc_tasks').insert(row).select().single(); if(error) throw error; RC.tasks.unshift(data); return data;
  }, `Ажил даалгагдлаа → ${row.to_label}`);
  if(!t){ btn.disabled = false; return; }
  closeModal(); RC.view = 'tasks'; RC.tf = { scope:'mine', st:'open' }; render(); window.scrollTo(0, 0);
}

/* ---------- INFORMATION BOARD ---------- */
const rcPfilesOf = id => RC.pfiles.filter(x => x.post_id === id);
const rcSeenKey = () => 'rc_seen_posts_' + rcEmail();
const rcSeenAt = () => { try{ return localStorage.getItem(rcSeenKey()) || ''; } catch{ return ''; } };
const rcUnreadPosts = () => { const s = rcSeenAt(); return RC.posts.filter(p => !p.archived && p.created_at > s && rcLc(p.author_email) !== rcEmail()); };
function rcAttGrid(list){
  return `<div class="rc-att">${list.map(a => { const k = rcKind(a.mime || ''), p = esc(a.path);
    if(k === 'vid') return `<div class="vid"><video controls preload="metadata" playsinline data-rc-src="${p}"></video><span class="fn" title="${esc(a.name)}">${esc(a.name)} · ${rcSize(a.size)}</span></div>`;
    return `<a href="#" target="_blank" rel="noopener" data-rc-href="${p}" data-name="${esc(a.name)}">${k === 'img' ? `<img alt="${esc(a.name)}" data-rc-src="${p}" loading="lazy">` : `<span class="fi">${RCI.file}</span>`}<span class="fn" title="${esc(a.name)}">${esc(a.name)}</span><span class="faint">${rcSize(a.size)}</span></a>`; }).join('')}</div>`;
}
function rcPostRow(p){
  return `<button class="rc-row" data-act="rc-nav" data-v="board"><span><span class="t">${esc(p.title)}</span><br><span class="m">${rcWho(p.author_name, p.author_dept, p.author_roster)} → <b>${esc(p.aud_label || 'Бүх хэрэглэгч')}</b> · ${rcTime(p.created_at)}</span></span>
    <span class="r"><span class="chip chip-plain">Мэдээлэл</span>${rcPfilesOf(p.id).length ? `<span class="chip chip-plain">${RCI.clip} ${rcPfilesOf(p.id).length}</span>` : ''}${p.archived ? '<span class="chip chip-none">Архив</span>' : ''}</span></button>`;
}
const RC_REACTS = [['like','👍','Таалагдлаа'],['love','❤️','Хайртай'],['haha','😆','Инээдтэй'],['wow','😮','Гайхалтай'],['sad','😢','Гунигтай'],['angry','😡','Уурласан']];
const RC_RK = Object.fromEntries(RC_REACTS.map(r => [r[0], r]));
const rcReactsOf = id => RC.reacts.filter(r => r.post_id === id);
const rcCmtsOf = id => RC.cmts.filter(c => c.post_id === id).sort((a, b) => a.created_at.localeCompare(b.created_at));
const rcFirst = n => String(n || '').trim().split(/\s+/)[0] || '';
function rcAgo(iso){
  const m = Math.floor((Date.now() - new Date(iso)) / 60000);
  if(m < 1) return 'Дөнгөж сая'; if(m < 60) return m + ' мин'; if(m < 1440) return Math.floor(m / 60) + ' цаг';
  if(m < 7 * 1440) return Math.floor(m / 1440) + ' өдөр'; return rcTime(iso);
}
const rcPersonProf = (email, name) => rcProf(RC.members.find(m => rcLc(m.email) === rcLc(email)) || { email, full_name:name });
const RC_GLOBE = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>';
const RC_GROUP = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 4a3.5 3.5 0 0 1 0 7M18 20a7 7 0 0 0-3-5.7"/></svg>';
// Facebook маягийн зургийн цомог: 1, 2, 3 (нэг том + хоёр), 4+ (2×2, «+N»)
function rcGallery(list, pid){
  const n = list.length, show = list.slice(0, n > 4 ? 4 : n);
  const cell = (a, i) => { const p = esc(a.path), more = i === 3 && n > 4 ? `<span class="fb-more">+${n - 4}</span>` : '';
    if(rcKind(a.mime || '') === 'vid') return `<div class="fb-cell"><video controls preload="metadata" playsinline data-rc-src="${p}"></video>${more}</div>`;
    return `<button type="button" class="fb-cell" data-act="rc-lb" data-pid="${pid}" data-i="${i}" aria-label="Зураг томоор харах"><img alt="${esc(a.name)}" data-rc-src="${p}" loading="lazy">${more}</button>`; };
  return `<div class="fb-gal g${Math.min(n, 4)}">${show.map(cell).join('')}</div>`;
}
// @Нэр дурдсаныг тодруулна (зөвхөн хадгалсан mentions-д байгаа хүмүүс)
function rcMentionHtml(text, mentions){
  let h = linkify(text || '');
  const names = (mentions || []).map(e => RC.members.find(m => rcLc(m.email) === rcLc(e))).filter(Boolean).sort((a, b) => (b.full_name || '').length - (a.full_name || '').length);
  for(const m of names){ const at = esc('@' + m.full_name); h = h.split(at).join(`<button type="button" class="fb-at" data-act="rc-fauthor" data-e="${esc(rcLc(m.email))}">@${esc(m.full_name)}</button>`); }
  return h;
}
const RC_REACT_EN = { like:'Like', love:'Love', haha:'Haha', wow:'Wow', sad:'Sad', angry:'Angry' };
const rcCReactsOf = id => (RC.creacts || []).filter(r => r.comment_id === id);
function rcSocial(p){
  if(!RC.social) return '';
  const rs = rcReactsOf(p.id), cs = rcCmtsOf(p.id), me = rcEmail(), my = rs.find(r => rcLc(r.email) === me);
  const cnt = {}; for(const r of rs) cnt[r.kind] = (cnt[r.kind] || 0) + 1;
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => `<span class="fb-ri">${RC_RK[k]?.[1] || '👍'}</span>`).join('');
  const names = rs.map(r => `${RC_RK[r.kind]?.[1] || ''} ${r.name || r.email}`).join('\n');
  const others = my ? rs.length - 1 : rs.length;
  const label = !rs.length ? '' : my ? (others ? `Та болон ${others} хүн` : 'Та') : String(rs.length);
  const open = RC.cOpen[p.id], shown = open || cs.length <= 2 ? cs : cs.slice(-2);
  const cmt = c => { const pr = rcPersonProf(c.author_email, c.author_name), mine = rcLc(c.author_email) === me;
    const cr = rcCReactsOf(c.id), cmy = cr.find(r => rcLc(r.email) === me), cK = cmy && RC_RK[cmy.kind];
    const ccnt = {}; for(const r of cr) ccnt[r.kind] = (ccnt[r.kind] || 0) + 1;
    const ctop = Object.entries(ccnt).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => RC_RK[k]?.[1] || '👍').join('');
    return `<div class="fb-c">${avatar(pr, 'sm')}<div class="fb-cw"><div class="fb-cb${c.body ? '' : ' noimgtxt'}"><b>${esc(c.author_name || c.author_email)}</b>${c.body ? `<span>${rcMentionHtml(c.body, c.mentions)}</span>` : ''}
        ${cr.length ? `<span class="fb-cbadge" title="${esc(cr.map(r => (RC_RK[r.kind]?.[1] || '') + ' ' + (r.name || r.email)).join('\n'))}">${ctop}${cr.length > 1 ? `<small>${cr.length}</small>` : ''}</span>` : ''}</div>
      ${c.image_path ? `<button type="button" class="fb-cimg" data-act="rc-lbc" data-path="${esc(c.image_path)}" aria-label="Зураг томоор харах"><img alt="Сэтгэгдлийн зураг" data-rc-src="${esc(c.image_path)}" loading="lazy"></button>` : ''}
      <div class="fb-cm"><span title="${rcTime(c.created_at)}">${rcAgo(c.created_at)}</span>
        ${RC.me && !RC.noCReact ? `<span class="fb-crw"><button type="button" class="fb-clike${cmy ? ' on k-' + cmy.kind : ''}" data-act="rc-creact" data-id="${c.id}" data-k="${cmy ? '' : 'like'}">${cK ? RC_REACT_EN[cmy.kind] : 'Like'}</button><span class="fb-pick" role="group" aria-label="Reactions">${RC_REACTS.map(r => `<button type="button" data-act="rc-creact" data-id="${c.id}" data-k="${r[0]}" title="${RC_REACT_EN[r[0]]}" aria-label="${RC_REACT_EN[r[0]]}">${r[1]}</button>`).join('')}</span></span>` : ''}
        ${RC.me ? `<button type="button" data-act="rc-reply" data-id="${p.id}" data-e="${esc(rcLc(c.author_email))}">Reply</button>` : ''}
        ${mine || S.admin ? `<button type="button" data-act="rc-cdel" data-id="${c.id}">Delete</button>` : ''}</div></div></div>`; };
  const myK = my && RC_RK[my.kind];
  return `<div class="fb-soc" data-soc="${p.id}">
    ${rs.length || cs.length ? `<div class="fb-stats">${rs.length ? `<span class="fb-rs" title="${esc(names)}">${top}<span>${label}</span></span>` : '<span></span>'}${cs.length ? `<button type="button" class="fb-ccount" data-act="rc-copen" data-id="${p.id}">${cs.length} сэтгэгдэл</button>` : ''}</div>` : ''}
    ${RC.me ? `<div class="fb-acts"><div class="fb-rw"><button type="button" class="fb-act${my ? ' on k-' + my.kind : ''}" data-act="rc-react" data-id="${p.id}" data-k="${my ? '' : 'like'}">${myK ? `<span class="e">${myK[1]}</span>` : RC_FB_LIKE}${myK ? myK[2] : 'Таалагдлаа'}</button>
        <div class="fb-pick" role="group" aria-label="Reaction сонгох">${RC_REACTS.map(r => `<button type="button" data-act="rc-react" data-id="${p.id}" data-k="${r[0]}" title="${r[2]}" aria-label="${r[2]}">${r[1]}</button>`).join('')}</div></div>
      <button type="button" class="fb-act" data-act="rc-cfocus" data-id="${p.id}">${RC_FB_CMT}Сэтгэгдэл</button></div>` : ''}
    ${cs.length || RC.me ? `<div class="fb-cs">${!open && cs.length > 2 ? `<button type="button" class="fb-cmore" data-act="rc-copen" data-id="${p.id}">Өмнөх ${cs.length - 2} сэтгэгдлийг харах</button>` : ''}${shown.map(cmt).join('')}
      ${RC.me && RC.cimg?.[p.id] ? `<div class="fb-cprev"><img alt="" src="${RC.cimg[p.id]._u || (RC.cimg[p.id]._u = URL.createObjectURL(RC.cimg[p.id]))}"><button type="button" data-act="rc-cimg-rm" data-id="${p.id}" aria-label="Зургийг хасах">✕</button></div>` : ''}
      ${RC.me ? `<form class="fb-cf" data-form="rc-cmt" data-id="${p.id}">${avatar(rcProf(RC.me), 'sm')}<textarea class="inp" name="body" rows="1" maxlength="2000" placeholder="Сэтгэгдэл бичих… (@ — хүн дурдах)" aria-label="Сэтгэгдэл" data-rccmt="${p.id}" data-mention>${esc(RC.cdraft[p.id] || '')}</textarea><button type="button" class="fb-emo-b" data-act="rc-emoji" aria-label="Emoji нэмэх" title="Emoji">😊</button><label class="fb-emo-b fb-cam" title="Зураг нэмэх" aria-label="Зураг нэмэх"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg><input type="file" accept="image/*" hidden data-rccimg="${p.id}"></label><button type="submit" class="fb-send" aria-label="Илгээх"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 20l18-8L3 4v6l12 2-12 2z"/></svg></button></form>` : ''}</div>` : ''}
  </div>`;
}
function rcSocRerender(id){
  const p = RC.posts.find(x => x.id === id), el = document.querySelector(`[data-soc="${id}"]`); if(!p || !el) return;
  el.outerHTML = rcSocial(p); rcFillUrls('.main');
}
// Урт текстийг Facebook шиг «… Цааш үзэх»-ээр хураана
function rcSeeMore(id, text, big){
  const long = text.length > 320 || text.split('\n').length > 6, open = RC.more?.[id];
  const cut = long && !open ? text.split('\n').slice(0, 5).join('\n').slice(0, 280).replace(/\s+\S*$/, '') : text;
  const ment = RC.posts.find(x => x.id === id)?.mentions;
  return `<div class="fb-text${big ? ' big' : ''}">${ment?.length ? rcMentionHtml(cut, ment) : linkify(cut)}${long && !open ? `… <button type="button" class="fb-seemore" data-act="rc-more" data-id="${id}">Цааш үзэх</button>` : ''}</div>`;
}
function rcPostCard(p, seen){
  const files = rcPfilesOf(p.id), media = files.filter(f => ['img','vid'].includes(rcKind(f.mime || ''))), docs = files.filter(f => !media.includes(f));
  const isNew = p.created_at > seen && rcLc(p.author_email) !== rcEmail(), mine = rcLc(p.author_email) === rcEmail(), pr = rcPersonProf(p.author_email, p.author_name);
  const legacy = !(p.body && p.body.trim().startsWith(p.title.trim()));   // хуучин мэдээ: гарчиг + агуулга тусдаа
  const text = p.body || '', big = !media.length && !docs.length && text.length <= 90 && !legacy;
  const menu = mine || rcIsLead() || S.admin ? `<details class="fb-menu"><summary aria-label="Үйлдэл">⋯</summary><div>
      ${rcIsLead() ? `<button type="button" data-act="rc-pflag" data-id="${p.id}" data-f="pinned">📌 ${p.pinned ? 'Тогтоохоо болих' : 'Дээр нь тогтоох'}</button>` : ''}
      ${mine || rcIsLead() ? `<button type="button" data-act="rc-pflag" data-id="${p.id}" data-f="archived">🗂 ${p.archived ? 'Архиваас сэргээх' : 'Архивлах'}</button>` : ''}
      ${mine || S.admin ? `<button type="button" class="bad" data-act="rc-pdel" data-id="${p.id}">🗑 Устгах</button>` : ''}</div></details>` : '';
  return `<article class="fb-post${p.pinned ? ' pinned' : ''}" data-post="${p.id}">
    <header class="fb-h">${avatar(pr, 'md')}<div class="fb-who"><b>${esc(p.author_name || p.author_email)}</b>${isNew ? '<span class="chip chip-bad">Шинэ</span>' : ''}${p.pinned ? '<span class="chip chip-warn">📌 Тогтоосон</span>' : ''}
      <span class="fb-sub"><span title="${rcTime(p.created_at)}">${rcAgo(p.created_at)}</span> · ${p.aud_kind === 'all' ? RC_GLOBE : RC_GROUP} ${esc(p.aud_label || 'Бүх хэрэглэгч')}${p.archived ? ' · Архив' : ''}</span></div>${menu}</header>
    ${legacy ? `<div class="fb-title">${esc(p.title)}</div>` : ''}
    ${text ? rcSeeMore(p.id, text, big) : ''}
    ${media.length ? rcGallery(media, p.id) : ''}
    ${docs.length ? `<div class="fb-docs">${rcAttGrid(docs)}</div>` : ''}
    ${rcSocial(p)}
  </article>`;
}
const RC_FB_LIKE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H3V10zM7 10l4-8a3 3 0 0 1 3 3v4h5.5a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.1 21H7"/></svg>';
const RC_FB_CMT = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c5 0 9 3.6 9 8s-4 8-9 8c-1.2 0-2.3-.2-3.3-.5L4 20l1.3-3.7C3.9 14.9 3 13 3 11c0-4.4 4-8 9-8z"/></svg>';
const RC_FB_PHOTO = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3" fill="#45bd62"/><circle cx="8" cy="9.5" r="2" fill="#fff"/><path d="M4 18l5-5 3 3 4-4 4 6z" fill="#fff"/></svg>';
function rcBoard(){
  if(!RC.hasBoard) return `${rcHead('Newsfeed')}<div class="panel panel-body"><p class="note">Supabase дээр шинэ shift_setup.sql-ийг дахин ажиллуулсны дараа нээгдэнэ.</p></div>`;
  const seen = RC._seenView ?? rcSeenAt();
  const fa = RC.fAuthor, fam = fa && RC.members.find(m => rcLc(m.email) === fa);
  const list = RC.posts.filter(p => (RC.bArch ? p.archived : !p.archived) && (!fa || rcLc(p.author_email) === fa)).sort((a, b) => (b.pinned - a.pinned) || b.created_at.localeCompare(a.created_at));
  const nArch = RC.posts.filter(p => p.archived).length;
  const comp = RC.me && !RC.bArch ? `<div class="fb-comp"><div class="fb-comp-top">${avatar(rcProf(RC.me), 'md')}<button type="button" class="fb-comp-in" data-act="rc-post-new">${esc(rcFirst(RC.me.full_name))}, юу мэдээлэх вэ?</button><button type="button" class="fb-comp-ph" data-act="rc-post-new" data-pick="1" aria-label="Зураг нэмэх">${RC_FB_PHOTO}</button></div>
    <div class="fb-comp-act"><button type="button" data-act="rc-post-new" data-pick="1">${RC_FB_PHOTO} Зураг / видео</button><button type="button" data-act="rc-post-new"><span style="font-size:20px">✍️</span> Мэдээ бичих</button></div></div>` : '';
  return `<div class="fb-cq"><div class="fb-shell"><div class="fb-wrap">
  <div class="fb-top"><h1>${RC.bArch ? 'Архив' : 'Newsfeed'}</h1>
    ${RC.bArch ? `<button type="button" class="fb-chip" data-act="rc-barch" data-v="0">← Newsfeed</button>` : nArch ? `<button type="button" class="fb-chip" data-act="rc-barch" data-v="1">Архив (${nArch})</button>` : ''}
    <button type="button" class="fb-round" data-act="rc-refresh" aria-label="Шинэчлэх" title="Шинэчлэх"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6"/></svg></button></div>
  ${!fa && !RC.bArch ? rcCountdown(true) + rcBannerStrip() : ''}
  ${fa ? `<div class="fb-filter">${avatar(rcPersonProf(fa, fam?.full_name), 'sm')}<span><b>${esc(fam?.full_name || fa)}</b>-ийн мэдээ</span><button type="button" class="fb-chip" data-act="rc-fauthor" data-e="">✕ Бүгдийг харах</button></div>` : comp}
  <div class="fb-feed">${list.length ? list.map(p => rcPostCard(p, seen)).join('') : `<div class="fb-post fb-empty">${fa ? 'Энэ хүн одоогоор мэдээ нийтлээгүй байна.' : RC.bArch ? 'Архивласан мэдээ алга.' : 'Одоогоор мэдээ алга. Анхны мэдээгээ нийтлээрэй!'}</div>`}</div></div>${rcFeedRight()}</div></div>`;
}
// ===== Шинэ он хүртэл тоолуур (12/1 – 1/1): өдөр, цаг, минут, секунд хасагдаад явна =====
function rcNyTarget(){ const d = new Date(); return d.getMonth() === 11 ? new Date(d.getFullYear() + 1, 0, 1) : null; }
function rcCountdown(slim){
  const d = new Date(), m = d.getMonth();
  if(!(m === 11 || (m === 0 && d.getDate() === 1))) return '';
  const yr = m === 11 ? d.getFullYear() + 1 : d.getFullYear();
  return `<div class="ny-cd${slim ? ' slim' : ''}" data-nycd>
    <div class="ny-cd-h">🎄 <b>${yr}</b> он гарахад</div>
    <div class="ny-cd-row">${[['d','хоног'],['h','цаг'],['m','минут'],['s','секунд']].map(([k, l]) => `<div class="ny-cd-c"><b data-cd="${k}">--</b><small>${l}</small></div>`).join('')}</div>
    <div class="ny-cd-done" hidden>🎉 Шинэ оны мэнд хүргэе!</div>
  </div>`;
}
function rcCountdownTick(){
  const els = document.querySelectorAll('[data-nycd]'); if(!els.length) return;
  const t = rcNyTarget(), left = t ? t - Date.now() : 0;
  els.forEach(el => {
    if(left <= 0){ el.querySelector('.ny-cd-row').hidden = true; el.querySelector('.ny-cd-h').hidden = true; el.querySelector('.ny-cd-done').hidden = false; el.classList.add('done'); return; }
    const sec = Math.floor(left / 1000), v = { d:Math.floor(sec / 86400), h:Math.floor(sec % 86400 / 3600), m:Math.floor(sec % 3600 / 60), s:sec % 60 };
    for(const k in v){ const b = el.querySelector(`[data-cd="${k}"]`), txt = k === 'd' ? String(v[k]) : String(v[k]).padStart(2, '0'); if(b && b.textContent !== txt){ b.textContent = txt; if(k !== 's'){ b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip'); } } }
  });
}
setInterval(rcCountdownTick, 1000);

// ===== Баннер: баруун баганад 2 босоо баннер (тус бүр олон слайдтай, 6 сек тутам солигдоно) =====
const RC_BTHEME = { navy:'radial-gradient(120% 80% at 80% 0%,#1f4f86 0%,#0f2238 55%,#0a1626 100%)', red:'linear-gradient(160deg,#c8102e 0%,#8d0b20 100%)', green:'linear-gradient(160deg,#0f7b5f 0%,#0a4d3c 100%)', gold:'linear-gradient(160deg,#f0b429 0%,#b7791f 100%)', purple:'linear-gradient(160deg,#6b3fa0 0%,#3d2066 100%)' };
const RC_BTHEME_N = { navy:'Хар хөх', red:'Улаан', green:'Ногоон', gold:'Алтан шар', purple:'Ягаан' };
function rcBannersLive(){
  const t = ymd(new Date());
  return (RC.banners || []).filter(b => b.active && (!b.starts || b.starts <= t) && (!b.ends || b.ends >= t));
}
// «Өнөөдрийн онцлох хүн»: гацуурын мөчир дээрээс алтан туузаар унжсан бөмбөлөг тоглоом дотор зураг — савлаж, эргэнэ
const RC_BRANCH = '<svg class="sp-br" viewBox="0 0 300 70" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs><linearGradient id="spNeedle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8f5b"/><stop offset="1" stop-color="#145c39"/></linearGradient></defs>'
  + '<path d="M-10 18 Q150 40 310 14" stroke="#5b3a1e" stroke-width="5" fill="none"/>'
  + Array.from({ length:26 }, (_, k) => { const x = -6 + k * 12.5, y = 18 + Math.sin(k / 25 * Math.PI) * 14; return `<path d="M${x} ${y} l-9 ${14 + (k % 3) * 3} M${x} ${y} l9 ${13 + (k % 2) * 4} M${x} ${y} l-3 ${17 + (k % 4) * 2} M${x} ${y} l4 -12 M${x} ${y} l-6 -10" stroke="${k % 2 ? '#2f8f5b' : '#1d6b43'}" stroke-width="3.2" stroke-linecap="round"/>`; }).join('')
  + '<g><circle cx="58" cy="38" r="5" fill="#d62839"/><circle cx="66" cy="42" r="4.5" fill="#e8394d"/><circle cx="61" cy="46" r="4" fill="#b81d30"/><circle cx="236" cy="34" r="5" fill="#d62839"/><circle cx="244" cy="38" r="4.5" fill="#e8394d"/></g>'
  + '<g fill="#fff" opacity=".9"><ellipse cx="40" cy="22" rx="14" ry="4"/><ellipse cx="120" cy="29" rx="18" ry="4.5"/><ellipse cx="200" cy="27" rx="16" ry="4"/><ellipse cx="270" cy="17" rx="12" ry="3.5"/></g></svg>';
const RC_BOW = '<svg class="sp-bow" width="60" height="35" viewBox="0 0 80 46" aria-hidden="true"><path d="M40 22 C26 4 6 4 8 18 C10 30 28 28 40 22 Z" fill="#f0c24b" stroke="#a87412" stroke-width="2"/><path d="M40 22 C54 4 74 4 72 18 C70 30 52 28 40 22 Z" fill="#f0c24b" stroke="#a87412" stroke-width="2"/><path d="M38 24 L28 44 L34 42 L38 46 L40 26 Z M42 24 L52 44 L46 42 L42 46 L40 26 Z" fill="#c99a1c"/><circle cx="40" cy="22" r="6" fill="#f7d774" stroke="#a87412" stroke-width="1.5"/></svg>';
// «Цасанхүү» — Premium-ийн өөрийн дүр: улаан малгай, ороолттой цасан бөмбөг, бөмбөлгийн ард шагайж гар даллана
const RC_MASCOT = '<svg class="sp-mas" viewBox="0 0 120 130" aria-hidden="true">'
  + '<ellipse cx="60" cy="124" rx="40" ry="5" fill="rgba(0,0,0,.25)"/>'
  + '<g class="sp-mas-arm"><path d="M96 78 Q112 62 110 44" stroke="#6b4a2b" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M110 44 l-6 -6 M110 44 l7 -4 M109 46 l2 -9" stroke="#6b4a2b" stroke-width="3" stroke-linecap="round"/></g>'
  + '<circle cx="60" cy="84" r="38" fill="#fdfdff"/><circle cx="60" cy="84" r="38" fill="url(#masShade)"/>'
  + '<defs><radialGradient id="masShade" cx=".35" cy=".3" r=".8"><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#b9c8e6" stop-opacity=".9"/></radialGradient></defs>'
  + '<path d="M26 62 Q60 78 94 62 L96 72 Q60 90 24 72 Z" fill="#d62839"/><path d="M78 70 L84 96 L74 96 L70 74 Z" fill="#b81d30"/><path d="M74 92 h12 M74 88 h11" stroke="#fff" stroke-width="2"/>'
  + '<g class="sp-mas-eyes"><ellipse cx="47" cy="52" rx="5" ry="6.5" fill="#1d2330"/><ellipse cx="73" cy="52" rx="5" ry="6.5" fill="#1d2330"/><circle cx="49" cy="49.5" r="1.8" fill="#fff"/><circle cx="75" cy="49.5" r="1.8" fill="#fff"/></g>'
  + '<ellipse cx="38" cy="62" rx="6" ry="3.5" fill="#ff9aa8" opacity=".8"/><ellipse cx="82" cy="62" rx="6" ry="3.5" fill="#ff9aa8" opacity=".8"/>'
  + '<path d="M60 56 l9 3 -9 3 z" fill="#f28c28"/><path d="M52 66 Q60 72 68 66" stroke="#1d2330" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
  + '<circle cx="60" cy="96" r="2.6" fill="#1d2330"/><circle cx="60" cy="106" r="2.6" fill="#1d2330"/>'
  + '<path d="M22 44 Q24 8 60 6 Q96 8 98 44 Z" fill="#d62839"/><path d="M34 40 Q36 18 50 12" stroke="#ef4b5d" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>'
  + '<rect x="18" y="38" width="84" height="12" rx="6" fill="#fff"/><path d="M28 44 h64" stroke="#e5e9f2" stroke-width="2" stroke-dasharray="3 4"/>'
  + '<path d="M54 30 l6 -6 6 6 -6 6z M54 22 l6 -6 6 6" fill="#fff"/>'
  + '<circle cx="60" cy="6" r="7" fill="#fff"/></svg>';
function rcSpotSlide(b, i){
  const link = b.link_post || b.link_url;
  const sparks = Array.from({ length:9 }, (_, k) => `<i class="sp-tw" style="left:${[8, 86, 16, 80, 6, 90, 22, 74, 50][k]}%;top:${[30, 26, 58, 54, 76, 72, 44, 40, 86][k]}%;--d:${(k * .37).toFixed(2)}s;--s:${[1, .7, .8, 1.1, .6, .9, .7, .8, .6][k]}"></i>`).join('');
  return `<div class="mb-slide sp${i === 0 ? ' on' : ''}">
    <div class="sp-bokeh" aria-hidden="true"></div>${sparks}
    ${RC_BRANCH}
    <div class="sp-hang"><div class="sp-swing">${RC_BOW}<i class="sp-str"></i>
      <div class="sp-glow"></div>
      <div class="sp-orn"><div class="sp-face sp-front"><span class="sp-cap"></span>${b.image_data ? `<img alt="${esc(b.title || 'Онцлох хүн')}" src="${esc(b.image_data)}">` : b.image_path ? `<img alt="${esc(b.title || 'Онцлох хүн')}" data-rc-src="${esc(b.image_path)}">` : '<span class="sp-ph">⭐</span>'}<i class="sp-gloss"></i></div>
        <div class="sp-face sp-back"><span class="sp-cap"></span><b>◆</b><small>premium</small></div></div></div>${RC_MASCOT}</div>
    <div class="sp-txt"><div class="sp-tag">✦ ${esc(b.tag || 'Өнөөдрийн онцлох хүн')} ✦</div>${b.title ? `<div class="sp-name">${esc(b.title)}</div>` : ''}</div>
    ${b.sub ? `<div class="sp-tick" aria-label="${esc(b.sub)}"><div class="sp-tick-in" aria-hidden="true">${Array.from({ length:4 }, () => `<span>${esc(b.sub)}</span><i>✦</i>`).join('')}</div></div>` : ''}
    ${link ? `<button type="button" class="mb-hit" data-act="rc-banner-go" data-id="${b.id}" aria-label="${esc(b.title || 'Онцлох хүн')} — дэлгэрэнгүй"></button>` : ''}
  </div>`;
}
function rcBannerSlide(b, i){
  if(b.kind === 'spot') return rcSpotSlide(b, i);
  const img = b.image_path || b.image_data, link = b.link_post || b.link_url;
  const text = b.title || b.sub || b.tag;
  return `<div class="mb-slide${i === 0 ? ' on' : ''}${img ? ' img' : ''}" style="${img ? '' : `background:${RC_BTHEME[b.theme] || RC_BTHEME.navy}`}">
    ${b.image_data ? `<img alt="${esc(b.title || 'Баннер')}" src="${esc(b.image_data)}">` : img ? `<img alt="${esc(b.title || 'Баннер')}" data-rc-src="${esc(img)}">` : ''}
    ${img && !text ? '' : `<div class="mb-in">${b.tag ? `<span class="mb-tag">${esc(b.tag)}</span>` : ''}${!img && b.emoji ? `<div class="mb-art">${esc(b.emoji)}</div>` : '<div style="flex:1"></div>'}
      ${b.title ? `<div class="mb-t">${esc(b.title).replace(/\n/g, '<br>')}</div>` : ''}${b.sub ? `<div class="mb-s">${esc(b.sub).replace(/\n/g, '<br>')}</div>` : ''}
      ${link ? `<span class="mb-btn">Дэлгэрэнгүй →</span>` : ''}</div>`}
    ${link ? `<button type="button" class="mb-hit" data-act="rc-banner-go" data-id="${b.id}" aria-label="${esc(b.title || 'Баннер')} — дэлгэрэнгүй"></button>` : ''}
  </div>`;
}
function rcBannerCard(list, slot){
  if(!list.length) return '';
  return `<div class="mb-card" data-mbslot="${slot}">${list.map(rcBannerSlide).join('')}<div class="mb-logo">◆ premium</div>
    ${list.length > 1 ? `<div class="mb-dots">${list.map((_, i) => `<button type="button" class="${i === 0 ? 'on' : ''}" data-act="rc-banner-dot" data-i="${i}" aria-label="${i + 1}-р слайд"></button>`).join('')}</div>` : ''}</div>`;
}
function rcBannerSlots(){
  if(!RC.hasBanners) return '';
  const live = rcBannersLive(), s1 = live.filter(b => b.slot === 1), s2 = live.filter(b => b.slot === 2);
  const admin = S.admin ? `<button type="button" class="fb-chip mb-admin" data-act="rc-banners">⚙ Баннер удирдах</button>` : '';
  if(!s1.length && !s2.length) return admin ? `<div class="mb">${admin}</div>` : '';
  return `<div class="mb">${rcBannerCard(s1, 1)}${rcBannerCard(s2, 2)}${admin}</div>`;
}
// Нарийн дэлгэц, утсан дээр: баннерууд Facebook-ийн «story» шиг хэвтээ эгнээ
function rcBannerStrip(){
  if(!RC.hasBanners) return '';
  const live = rcBannersLive(); if(!live.length) return '';
  return `<div class="mb-strip">${live.map(b => `<div class="mb-card mb-mini">${rcBannerSlide(b, 0)}</div>`).join('')}</div>`;
}
function rcBannerTick(){
  if(document.hidden) return;
  document.querySelectorAll('.fb-right .mb-card[data-mbslot]').forEach(c => {
    if(c.matches(':hover')) return;
    const sl = c.querySelectorAll('.mb-slide'); if(sl.length < 2) return;
    const i = [...sl].findIndex(x => x.classList.contains('on')); rcBannerShow(c, (i + 1) % sl.length);
  });
}
function rcBannerShow(c, n){
  c.querySelectorAll('.mb-slide').forEach((x, j) => x.classList.toggle('on', j === n));
  c.querySelectorAll('.mb-dots button').forEach((x, j) => x.classList.toggle('on', j === n));
}
setInterval(rcBannerTick, 6000);
function rcBannerList(){
  const list = [...(RC.banners || [])].sort((a, b) => a.slot - b.slot || a.sort - b.sort || a.id - b.id), live = new Set(rcBannersLive().map(b => b.id));
  return `<p class="note">Баруун талд 2 босоо баннер байрлана. Нэг байранд хэд хэдэн баннер нэмбэл 6 секунд тутам ээлжилж солигдоно. Зураг 3:4 (жишээ нь 900×1200) харьцаатай байвал хамгийн гоё.</p>
    <div class="mb-list">${list.length ? list.map(b => `<div class="mb-row"><div class="mb-thumb" style="${b.image_path || b.image_data ? '' : `background:${RC_BTHEME[b.theme] || RC_BTHEME.navy}`}">${b.image_data ? `<img alt="" src="${esc(b.image_data)}">` : b.image_path ? `<img alt="" data-rc-src="${esc(b.image_path)}">` : esc(b.emoji || '')}</div>
      <div class="mb-rowt"><b>${esc(b.title || b.tag || '(гарчиггүй)')}</b><small>${b.slot}-р байр · ${live.has(b.id) ? '<span style="color:#0f7b5f">● Харагдаж байна</span>' : '<span style="color:#8a8d91">○ Харагдахгүй</span>'}${b.ends ? ` · ${b.ends} хүртэл` : ''}</small></div>
      <button type="button" class="btn btn-sm" data-act="rc-banner-edit" data-id="${b.id}">Засах</button><button type="button" class="btn btn-sm btn-danger" data-act="rc-banner-del" data-id="${b.id}">Устгах</button></div>`).join('') : '<p class="empty">Баннер алга.</p>'}</div>
    <button type="button" class="btn btn-primary" data-act="rc-banner-edit" data-id="">+ Шинэ баннер</button>`;
}
function rcBannerForm(b){
  b = b || { slot:1, theme:'navy', active:true, sort:0 };
  const posts = RC.posts.filter(p => !p.archived).slice(0, 40);
  return `<form data-form="rc-banner" class="rc-form" data-id="${b.id || ''}">
    <div class="mb-row2"><label class="field"><span class="lbl-s">Байршил</span><select class="inp" name="slot"><option value="1"${b.slot === 1 ? ' selected' : ''}>1-р баннер (дээд)</option><option value="2"${b.slot === 2 ? ' selected' : ''}>2-р баннер (доод)</option></select></label>
      <label class="field"><span class="lbl-s">Дараалал</span><input class="inp" type="number" name="sort" value="${b.sort || 0}" min="0" max="99"></label></div>
    <label class="field"><span class="lbl-s">Төрөл</span><select class="inp" name="kind"><option value="std"${b.kind !== 'spot' ? ' selected' : ''}>Энгийн баннер (зураг эсвэл өнгө)</option><option value="spot"${b.kind === 'spot' ? ' selected' : ''}>🎄 Өнөөдрийн онцлох хүн (бөмбөлөг тоглоом дотор зураг)</option></select></label>
    <label class="field"><span class="lbl-s">Зураг (онцлох хүний хувьд — нүүр зураг; энгийн баннерт — бүтэн зураг)</span><input class="inp" type="file" name="img" accept="image/*"></label>
    ${b.image_path || b.image_data ? `<label class="check"><input type="checkbox" name="rmimg"> Одоогийн зургийг хасах</label>` : ''}
    <div class="mb-row2"><label class="field"><span class="lbl-s">Өнгө (зураггүй үед)</span><select class="inp" name="theme">${Object.entries(RC_BTHEME_N).map(([k, n]) => `<option value="${k}"${b.theme === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="field"><span class="lbl-s">Дүрс (emoji)</span><input class="inp" name="emoji" maxlength="8" value="${esc(b.emoji || '')}" placeholder="🎆 ⚠️ 🏆"></label></div>
    <label class="field"><span class="lbl-s">Шошго</span><input class="inp" name="tag" maxlength="30" value="${esc(b.tag || '')}" placeholder="ЗАРЛАЛ, ХАБ АНХААРУУЛГА…"></label>
    <label class="field"><span class="lbl-s">Гарчиг</span><textarea class="inp" name="title" rows="2" maxlength="120" placeholder="ШИНЭ ЖИЛИЙН БАЯРЫН ХУРАЛ">${esc(b.title || '')}</textarea></label>
    <label class="field"><span class="lbl-s">Тайлбар</span><textarea class="inp" name="sub" rows="2" maxlength="200" placeholder="12 сарын 30 · 18:00, Төв оффис">${esc(b.sub || '')}</textarea></label>
    <label class="field"><span class="lbl-s">Дарахад нээгдэх мэдээ</span><select class="inp" name="link_post"><option value="">— Байхгүй —</option>${posts.map(p => `<option value="${p.id}"${b.link_post === p.id ? ' selected' : ''}>${esc(p.title.slice(0, 70))}</option>`).join('')}</select></label>
    <label class="field"><span class="lbl-s">…эсвэл вэб холбоос (https://)</span><input class="inp" name="link_url" type="url" maxlength="500" value="${esc(b.link_url || '')}" placeholder="https://"></label>
    <div class="mb-row2"><label class="field"><span class="lbl-s">Эхлэх огноо</span><input class="inp" type="date" name="starts" value="${b.starts || ''}"></label><label class="field"><span class="lbl-s">Дуусах огноо</span><input class="inp" type="date" name="ends" value="${b.ends || ''}"></label></div>
    <label class="check"><input type="checkbox" name="active"${b.active ? ' checked' : ''}> Идэвхтэй (харагдана)</label>
    <div class="mb-acts"><button type="button" class="btn" data-act="rc-banners">← Буцах</button><button class="btn btn-primary" type="submit" id="bn-save">Хадгалах</button></div></form>`;
}
async function rcBannerSave(f){
  const id = Number(f.dataset.id) || null, old = id && RC.banners.find(b => b.id === id);
  const url = f.link_url.value.trim();
  if(url && !/^https:\/\//i.test(url)) return toast('Холбоос https:// -ээр эхлэх ёстой', 'bad');
  const row = { kind:f.kind.value, slot:Number(f.slot.value), sort:Number(f.sort.value) || 0, theme:f.theme.value, emoji:f.emoji.value.trim() || null, tag:f.tag.value.trim() || null,
    title:f.title.value.trim() || null, sub:f.sub.value.trim() || null, link_post:Number(f.link_post.value) || null, link_url:url || null,
    starts:f.starts.value || null, ends:f.ends.value || null, active:f.active.checked };
  const file = f.img.files[0];
  if(row.kind === 'spot' && !row.tag) row.tag = 'Өнөөдрийн онцлох хүн';
  if(!file && !((old?.image_path || old?.image_data) && !f.rmimg?.checked) && !row.title && !row.tag) return toast('Зураг эсвэл гарчиг оруулна уу', 'bad');
  const btn = $('#bn-save'); btn.disabled = true; btn.textContent = 'Хадгалж байна…';
  try{
    let path = old?.image_path || null;
    if(f.rmimg?.checked) path = null;
    if(file){
      const pr = await rcPrep(file);
      path = `banner/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${rcExt(pr.name) || 'jpg'}`;
      if(DEMO) RC.urls[path] = { url:URL.createObjectURL(pr.blob), exp:Infinity };
      else { const up = await sb.storage.from(RC_BUCKET).upload(path, pr.blob, { contentType:pr.type, upsert:false }); if(up.error) throw up.error; }
    }
    row.image_path = path;
    if(file || f.rmimg?.checked) row.image_data = null;
    if(DEMO){ if(old) Object.assign(old, row); else RC.banners.push({ ...row, id:++RC.demoId }); }
    else {
      const r = old ? await sb.from('rc_banners').update(row).eq('id', id).select().single() : await sb.from('rc_banners').insert(row).select().single();
      if(r.error) throw r.error;
      if(old) Object.assign(old, r.data); else RC.banners.push(r.data);
      if(old?.image_path && old.image_path !== path) sb.storage.from(RC_BUCKET).remove([old.image_path]).catch(() => {});
    }
  } catch(e){ console.error(e); btn.disabled = false; btn.textContent = 'Хадгалах'; return toast(errMsg(e), 'bad'); }
  toast('Баннер хадгалагдлаа'); ACT['rc-banners'](); render();
}
// Баруун багана: хамт олон (Facebook-ийн «Contacts» шиг) — дарвал тухайн хүний мэдээ
function rcFeedRight(){
  const ms = RC.members.filter(m => m.active !== false).sort((a, b) => (a.full_name || '').localeCompare(b.full_name || ''));
  const cnt = {}; for(const p of RC.posts) if(!p.archived){ const e = rcLc(p.author_email); cnt[e] = (cnt[e] || 0) + 1; }
  const active = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([e, n]) => ({ m:RC.members.find(x => rcLc(x.email) === e), e, n })).filter(x => x.m);
  const row = m => `<button type="button" class="fb-ct${rcLc(m.email) === RC.fAuthor ? ' on' : ''}" data-act="rc-fauthor" data-e="${esc(rcLc(m.email))}" data-q="${esc(((m.full_name || '') + ' ' + (m.dept || '') + ' ' + (m.position || '')).toLowerCase())}">${avatar(rcProf(m), 'sm')}<span><b>${esc(m.full_name || m.email)}</b><small>${esc(m.position || [m.dept, m.roster && 'Roster ' + m.roster].filter(Boolean).join(' · '))}</small></span></button>`;
  return `<aside class="fb-right" aria-label="Хамт олон">
    ${rcCountdown()}
    ${rcBannerSlots()}
    ${active.length ? `<div class="fb-side-h">🔥 Идэвхтэй нийтлэгчид</div>${active.map(x => `<button type="button" class="fb-ct" data-act="rc-fauthor" data-e="${esc(x.e)}">${avatar(rcProf(x.m), 'sm')}<span><b>${esc(x.m.full_name)}</b><small>${x.n} мэдээ</small></span></button>`).join('')}<hr class="fb-hr">` : ''}
    <div class="fb-side-h">Хамт олон <span>${ms.length}</span></div>
    <input class="fb-search" type="search" placeholder="🔍 Хүн хайх…" aria-label="Хүн хайх" data-fbq>
    <div class="fb-cts">${ms.map(row).join('')}</div>
  </aside>`;
}
function rcPostForm(){
  const me = RC.me || {};
  return `<form data-form="rc-post" class="rc-form fb-new">
    <div class="fb-h">${avatar(rcProf(me), 'md')}<div class="fb-who"><b>${esc(me.full_name || '')}</b>
      <div class="fb-audw">${rcSeg('aud_kind', [['all','🌐 Бүх хэрэглэгч'],['dept','Алба'],['roster','Ээлж']], 'all', 'data-rcaud')}<div id="rc-aud" style="margin-top:6px"></div></div></div></div>
    <textarea class="inp fb-ta" name="body" rows="5" maxlength="5000" placeholder="${esc(rcFirst(me.full_name))}, юу мэдээлэх вэ? (@ — хүн дурдах)" aria-label="Мэдээ" autofocus data-mention></textarea>
    <div class="rc-files fb-thumbs" id="rc-files"></div>
    <div class="fb-addbar"><span>Нийтлэлдээ нэмэх</span><button type="button" class="fb-addb" data-act="rc-emoji" title="Emoji" aria-label="Emoji нэмэх" style="border:0;background:none">😊</button><label class="fb-addb" title="Зураг / видео"><span style="color:#45bd62">🖼</span><input type="file" multiple accept="image/*,video/mp4,video/quicktime,video/webm,video/3gpp" data-rcfiles id="rp-pick" hidden></label><label class="fb-addb" title="Зураг авах"><span>📷</span><input type="file" accept="image/*" capture="environment" data-rcfiles hidden></label><label class="fb-addb" title="Файл (PDF, Word, Excel…)"><span>📎</span><input type="file" multiple accept="${RC_ACCEPT}" data-rcfiles hidden></label></div>
    ${rcIsLead() ? '<label class="check"><input type="checkbox" name="pinned"> Дээр нь тогтоох</label>' : ''}
    <button class="btn btn-primary fb-postbtn" type="submit" id="rp-save">Нийтлэх</button></form>`;
}
async function rcPostSave(f){
  const kind = f.aud_kind.value, v = f.to_value?.value || '';
  if(kind !== 'all' && !v) return toast('Алба эсвэл ээлжээ сонгоно уу', 'bad');
  const text = f.body.value.trim();
  if(!text && !RC.files.length) return toast('Мэдээ бичих эсвэл зураг нэмнэ үү', 'bad');
  const title = (text.split('\n').find(l => l.trim()) || (RC.files.length ? '📷 Зураг' : '')).trim().slice(0, 300);
  const tg = kind === 'all' ? { to_value:null, to_dept:null, to_label:'Бүх хэрэглэгч' } : rcTarget(kind, v);
  const row = { aud_kind:kind, aud_value:tg.to_value, aud_dept:tg.to_dept, aud_label:tg.to_label, title, body:text || null, pinned:!!f.pinned?.checked };
  const ment = rcMentionsIn(text); if(ment.length) row.mentions = ment;
  const btn = $('#rp-save'); btn.disabled = true; btn.textContent = 'Нийтэлж байна…';
  let p, failed = [];
  try{
    if(DEMO){ const me = RC.me || {}; p = { ...row, id:++RC.demoId, created_at:new Date().toISOString(), archived:false, author_email:rcEmail(), author_name:me.full_name, author_dept:me.dept, author_roster:me.roster }; }
    else { const { data, error } = await sb.from('rc_posts').insert(row).select().single(); if(error) throw error; p = data; if(RC.seenPost != null && p.id > RC.seenPost) RC.seenPost = p.id; }
    RC.posts.unshift(p);
    failed = await rcUploadAll('p' + p.id, 'rc_post_files', 'post_id', p.id, RC.pfiles, btn);
    if(!DEMO) sb.rpc('rc_push_post', { pid:p.id }).then(r => r.error && console.warn('push', r.error.message), e => console.warn('push', e));
  } catch(e){ console.error(e); btn.disabled = false; btn.textContent = 'Нийтлэх'; return toast(errMsg(e), 'bad'); }
  RC.files = []; closeModal(); RC.view = 'board'; RC.bArch = false; render(); window.scrollTo(0, 0); toast('Мэдээ нийтлэгдлээ');
  rcFailed(failed, 'Мэдээ');
}
async function rcCmtSave(f){
  const id = Number(f.dataset.id), t = f.body.value.trim(), img = RC.cimg?.[id]; if((!t && !img) || !RC.me) return;
  const btn = f.querySelector('.fb-send'); btn.disabled = true;
  try{
    let c;
    const ment = rcMentionsIn(t); let image_path = null;
    if(img){
      const pr = await rcPrep(img);
      image_path = `pc${id}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${(pr.name.split('.').pop() || 'jpg').toLowerCase()}`;
      if(DEMO) RC.urls[image_path] = { url:URL.createObjectURL(pr.blob), exp:Infinity };
      else { const up = await sb.storage.from(RC_BUCKET).upload(image_path, pr.blob, { contentType:pr.type, upsert:false }); if(up.error) throw up.error; }
    }
    const crow = { post_id:id, body:t }; if(ment.length) crow.mentions = ment; if(image_path) crow.image_path = image_path;
    if(DEMO) c = { ...crow, id:++RC.demoId, mentions:ment, author_email:rcEmail(), author_name:RC.me.full_name, created_at:new Date().toISOString() };
    else { const { data, error } = await sb.from('rc_post_comments').insert(crow).select().single(); if(error) throw error; c = data;
      if(RC.seenCmt != null && c.id > RC.seenCmt) RC.seenCmt = c.id;
      sb.rpc('rc_push_comment', { cid:c.id }).then(r => r.error && console.warn('push', r.error.message), e => console.warn('push', e)); }
    RC.cmts.push(c); delete RC.cdraft[id]; if(RC.cimg) delete RC.cimg[id]; RC.cOpen[id] = true; rcSocRerender(id);
    document.querySelector(`[data-rccmt="${id}"]`)?.focus();
  } catch(e){ console.error(e); btn.disabled = false; toast(errMsg(e), 'bad'); }
}
// Зураг томоор харах
function rcLightbox(pid, i){
  const list = rcPfilesOf(pid).filter(f => rcKind(f.mime || '') === 'img'); if(!list.length) return;
  const n = list.length; i = (i + n) % n; const a = list[i];
  const body = `<div class="fb-lb"><img alt="${esc(a.name)}" data-rc-src="${esc(a.path)}">${n > 1 ? `<button type="button" class="fb-lbn prev" data-act="rc-lb" data-pid="${pid}" data-i="${i - 1}" data-x="1" aria-label="Өмнөх">‹</button><button type="button" class="fb-lbn next" data-act="rc-lb" data-pid="${pid}" data-i="${i + 1}" data-x="1" aria-label="Дараах">›</button><span class="fb-lbc">${i + 1} / ${n}</span>` : ''}</div>`;
  const mb = $('#modal-root .m-body');
  if(mb && mb.querySelector('.fb-lb')) mb.innerHTML = body; else openModal({ title:'Зураг', wide:true, body });
  rcFillUrls();
}

// Дэлгэц зурагдсаны дараа: хавсралтын холбоос, мэдээ уншсан тэмдэг
// Имэйлийн холбоос: ?ho=<id> → ээлж солилтын хэсгийг нээж, тухайн handover-ийг харуулна
function rcDeepLink(){
  try{ const q0 = new URLSearchParams(location.search), pid = Number(q0.get('post'));
    if(pid){ q0.delete('post'); history.replaceState(history.state, '', location.pathname + (q0.toString() ? '?' + q0 : '') + location.hash);
      if(RC.me || S.admin){ S.module = 'shift'; try{ sessionStorage.setItem('pc_module', 'shift'); } catch{} RC.view = 'board'; RC.deepPost = pid; } } } catch{}
  try{ const q = new URLSearchParams(location.search), id = Number(q.get('ho'));
    if(!id) return; q.delete('ho'); history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    if(!RC.me && !S.admin) return; S.module = 'shift'; try{ sessionStorage.setItem('pc_module', 'shift'); } catch{} RC.deepHo = id; } catch{}
}
function rcAfter(){
  document.body.classList.toggle('in-rc', S.module === 'shift');
  { const tc = document.querySelector('meta[name="theme-color"]'); if(tc){ if(!tc.dataset.def) tc.dataset.def = tc.content; tc.content = S.module === 'shift' && innerWidth <= 760 ? '#0f2238' : tc.dataset.def; } }
  if(S.module !== 'shift') return;
  if(RC.view === 'home') requestAnimationFrame(rcMapDraw);
  if(RC.deepHo && RC.loadedAt){ const id = RC.deepHo; RC.deepHo = null; if(RC.hs.some(h => h.id === id)) setTimeout(() => ACT['rc-open']({ dataset:{ id:String(id) } }), 0); else toast('Энэ handover олдсонгүй эсвэл танд харагдахгүй байна', 'bad'); }
  if(RC.view === 'board' && RC.hasBoard){
    rcFillUrls('.main'); rcCountdownTick();
    if(RC.deepPost && RC.loadedAt){ const id = RC.deepPost; RC.deepPost = null; setTimeout(() => ACT['rc-goto-post']({ dataset:{ id:String(id) } }), 50); }
    if(RC.cFocus){ const t = document.querySelector(`[data-rccmt="${RC.cFocus}"]`); if(t){ t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }
    if(RC._seenView == null){ RC._seenView = rcSeenAt(); try{ localStorage.setItem(rcSeenKey(), new Date().toISOString()); } catch{} }
  } else RC._seenView = null;
}

/* ---------- дэлгэрэнгүй ---------- */
const RCD = {
  cal:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
  user:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0 1 16 0v1"/></svg>',
  done:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6v4H9z"/><path d="M8 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><path d="M9 14l2 2 4-4"/></svg>',
  list:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
  info:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
  ok:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-6"/></svg>',
  pulse:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>',
  pen:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  re:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/></svg>'
};
const rcCanEditHo = h => !!h && rcSt(h) !== 'completed' && (rcIsMine(h) || S.admin);
function rcItemsHtml(h, canEdit){
  const canDel = rcCanEditHo(h);
  const all = rcItemsOf(h.id), f = RC.itF, list = all.filter(x => f === 'all' || x.status === f);
  const nO = all.filter(x => x.status === 'open').length, nD = all.filter(x => x.status === 'doing').length, nC = all.filter(x => x.status === 'closed').length;
  const tab = (v, l) => `<button type="button" class="rc-ft ${f === v ? 'on' : ''}" data-act="rc-itf" data-v="${v}" data-h="${h.id}">${l}</button>`;
  return `<div class="rc-sh">${RCD.list}<b>Үргэлжлүүлэх ажил</b><span class="rc-fts">${tab('all', `Бүгд (${all.length})`)}${tab('open', `<i class="rc-dot open"></i>Нээлттэй (${nO})`)}${tab('doing', `<i class="rc-dot doing"></i>Хийгдэж байна (${nD})`)}${tab('closed', `<i class="rc-dot closed"></i>Хаагдсан (${nC})`)}</span></div>
    <div class="rc-itbl" role="table">
      <div class="rc-itr rc-ith" role="row"><span></span><span>ID</span><span>Үргэлжлүүлэх ажил</span><span>Төлөв</span><span></span></div>
      ${list.map(it => `<div class="rc-itr ${it.status}" role="row">
        <span><input type="checkbox" ${it.status === 'closed' ? 'checked' : ''} ${canEdit ? '' : 'disabled'} data-rcit="${it.id}" aria-label="${rcCode(it)} хаагдсан"></span>
        <span><span class="rc-code">${rcCode(it)}</span></span>
        <span class="rc-itx">${esc(it.text)}${it.updated_by ? `<small>${esc(it.updated_by)} · ${rcTime(it.updated_at)}</small>` : ''}${rcItemFilesHtml(it.id)}</span>
        <span>${canEdit ? `<select class="rc-its ${it.status}" data-rcits="${it.id}" aria-label="${rcCode(it)} төлөв">${['open','doing','closed'].map(v => `<option value="${v}" ${it.status === v ? 'selected' : ''}>${RC_ITS[v]}</option>`).join('')}</select>` : `<span class="rc-its ${it.status}">${RC_ITS[it.status]}</span>`}</span>
        <span class="rc-itb">${canEdit && !RC.noIfiles ? `<label class="rc-ib" title="Зураг, файл нэмэх" aria-label="${rcCode(it)}: зураг, файл нэмэх">${RCI.clip}<input type="file" multiple accept="${RC_ACCEPT}" data-rcitfile="${it.id}" hidden></label>` : ''}${canEdit ? `<button type="button" class="rc-ib" data-act="rc-it-edit" data-id="${it.id}" aria-label="${rcCode(it)} засах">${RCD.pen}</button>` : ''}${canDel ? `<button type="button" class="rc-ib rc-ib-del" data-act="rc-it-del" data-id="${it.id}" title="Мөр устгах" aria-label="${rcCode(it)} устгах">🗑</button>` : ''}</span></div>`).join('') || `<div class="rc-itr"><span></span><span></span><span class="muted">${all.length ? 'Тохирох мөр алга.' : 'Мөр алга.'}</span><span></span><span></span></div>`}
    </div>
    ${canEdit ? `<button type="button" class="rc-addrow" data-act="rc-it-add" data-h="${h.id}">+ Мөр нэмэх</button>` : ''}`;
}
function rcDetailBody(h){
  const atts = rcAttsOf(h.id), acks = rcAcksOf(h.id), canAck = rcIsRecipient(h) && !rcAcked(h) && rcSt(h) === 'open', logs = rcHlogOf(h.id);
  const boss = rcIsMine(h) || rcIsLead(), st = rcSt(h);
  const canRequest = st === 'open' && rcIsRecipient(h), canClose = st !== 'completed' && boss, canReturn = st === 'review' && boss, canReopen = st === 'completed' && boss;
  const waiting = st === 'review' && rcIsRecipient(h) && !boss;
  const canEdit = st !== 'completed' && (boss || rcIsRecipient(h)) && !RC.noItems;
  const hasItems = rcItemsOf(h.id).length > 0;
  const bullets = v => `<ul class="rc-bul">${String(v).split(/\n+/).map(x => x.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean).map(x => `<li>${linkify(x)}</li>`).join('')}</ul>`;
  const needNote = canReturn || canReopen || canRequest;
  return `<div class="rc-det rc-det2">
    <div class="rc-subj">${esc(h.subject)}${rcCanEditHo(h) ? `<button type="button" class="btn btn-sm rc-edit-b" data-act="rc-hedit" data-id="${h.id}">✎ Засах</button>` : ''}</div>
    ${h.confidential ? `<div class="rc-note-box rc-conf-box">${I.lock} <b>Нууцлалтай handover</b> — Superintendent хоорондын тул албаны бусад хүмүүст харагдахгүй. Зөвхөн илгээгч, хүлээн авагч, хянагч (Munkhsukh, Bayarbaatar) харна.</div>` : ''}
    <div class="rc-mrow">${h.due_date ? `<span class="rc-mchip ${rcOverdue(h) ? 'bad' : ''}">${RCD.cal} Хугацаа: <b>${fmtDate(h.due_date)}</b>${rcOverdue(h) ? ' · хэтэрсэн' : ''}</span>` : ''}
      ${rcIsReview(h) ? '<span class="rc-st warn">● Хаах хүсэлт</span>' : rcIsOpen(h) ? '<span class="rc-st bad">● Open</span>' : `<span class="rc-st ok">${RCD.ok} Completed</span>`}
      ${!rcIsOpen(h) && h.closed_by ? `<span class="rc-mi2">${RCD.user} Хаасан: <b>${esc(h.closed_by)}</b> · ${rcTime(h.closed_at)}</span>` : ''}</div>
    <div class="rc-mrow">
      <span class="rc-mi2">${RCD.user} Илгээсэн: <b>${esc(h.from_name || '')}</b> <span class="faint">${esc([h.from_dept, h.from_roster ? 'Roster ' + h.from_roster : ''].filter(Boolean).join(' · '))}</span></span>
      <span class="rc-mi2">${RCD.user} Хэнд: <b>${esc(h.to_label || h.to_value)}</b></span>
      <span class="rc-mi2">${RCD.cal} Ээлж: <b>${fmtDate(h.shift_date)}</b></span><span class="rc-mi2 faint">${rcTime(h.created_at)}</span></div>
    ${h.done ? `<div class="rc-sh">${RCD.done}<b>Гүйцэтгэсэн ажил</b></div><div class="rc-sb">${linkify(h.done).replace(/\n/g, '<br>')}</div>` : ''}
    ${hasItems || canEdit ? rcItemsHtml(h, canEdit) : h.pending ? `<div class="rc-sh">${RCD.list}<b>Үргэлжлүүлэх ажил</b></div><div class="rc-sb">${bullets(h.pending)}</div>` : ''}
    ${h.info ? `<div class="rc-rem"><div class="rc-rem-h">${RCD.info}<b>Тэмдэглэл / Reminder (Мэдээлэл)</b></div>${bullets(h.info)}</div>` : ''}
    ${atts.length ? `<div class="rc-sh">${RCI.clip}<b>Хавсралт (${atts.length})</b></div>${rcAttGrid(atts)}` : ''}
    ${RC.hasTasks && RC.me && h.pending ? `<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn-sm" data-act="rc-ho-task" data-id="${h.id}">${RCI.task} Ажлаас даалгавар үүсгэх</button>${RC.tasks.filter(t => t.handover_id === h.id).map(t => `<button class="btn btn-sm" data-act="rc-task" data-id="${t.id}">${esc(t.title)} · ${RC_TST[t.status]}</button>`).join('')}</div>` : ''}
    <div class="rc-sh2">${RCD.ok}<b>Хүлээн авалтын баталгаа</b></div>
    <div class="rc-ack">${acks.length ? acks.map(a => `<div class="rc-ack-i"><span class="chip chip-ok">${RCD.user} ${esc(a.name || a.email)}</span><span class="faint">${rcTime(a.acked_at)}</span>${a.note ? `<span>${esc(a.note)}</span>` : ''}</div>`).join('') : '<p class="note" style="margin:0">Одоогоор хэн ч баталгаажуулаагүй.</p>'}</div>
    ${logs.length ? `<div class="rc-sh2">${RCD.pulse}<b>Явц</b></div><div class="rc-tlog">${logs.map(l => `<div><span class="faint">${rcTime(l.at)}</span> · <b>${esc(l.name || l.email)}</b> ${l.action === 'request' ? '→ <span style="color:#b45309;font-weight:600">Хаах хүсэлт</span>' : l.action === 'close' ? '→ <span style="color:var(--ok);font-weight:600">Completed</span>' : l.action === 'reopen' ? '→ <span style="color:var(--bad);font-weight:600">Open</span> (буцаасан)' : ''}${l.note ? (l.action === 'item' ? '' : ': ') + esc(l.note) : ''}${RC.cfiles.some(f => f.log_id === l.id) ? `<div style="margin-top:6px">${rcAttGrid(RC.cfiles.filter(f => f.log_id === l.id))}</div>` : ''}</div>`).join('')}</div>` : ''}
    ${(canRequest || canClose) && rcItemsLeft(h.id).length ? `<div class="rc-note-box bad"><b>${rcItemsLeft(h.id).length} мөр хаагдаагүй байна.</b> Нээлттэй эсвэл Хийгдэж байгаа мөр үлдсэн үед хаах боломжгүй — бүх мөрийг «Хаагдсан» болгоно уу.</div>` : ''}
    ${waiting ? '<div class="rc-note-box warn">Хаах хүсэлт илгээсэн — ажил даалгасан хүн шалгаж хаана.</div>' : ''}
    ${needNote ? `<div class="rc-note-box ${canRequest ? 'ok' : 'bad'}"><div class="rc-sh2" style="margin:0 0 6px">${canRequest ? RCD.done : RCD.re}<b>${canRequest ? 'Хийсэн ажлын тэмдэглэл' : canReopen ? 'Дахин нээх шалтгаан' : 'Буцаах шалтгаан / тэмдэглэл'}</b></div>
      <input class="inp" id="rc-close-note" maxlength="500" placeholder="${canRequest ? 'Жишээ: Хашлагыг сольж, зургийг хавсаргав (заавал биш)' : 'Жишээ: Хашлагын нэг хэсэг дутуу байна'}">
      ${canRequest ? `<div class="rc-pick" style="margin-top:8px"><label class="btn btn-sm" style="cursor:pointer">${RCI.clip}<span>Файл сонгох</span><input type="file" multiple accept="${RC_ACCEPT}" data-rcfiles hidden></label><label class="btn btn-sm" style="cursor:pointer">${RCI.cam}<span>Зураг авах</span><input type="file" accept="image/*" capture="environment" data-rcfiles hidden></label></div><div class="rc-files" id="rc-files" style="margin-top:6px">${rcFileChips()}</div>` : ''}</div>` : ''}
    <div class="rc-bar">
      <span>${rcIsMine(h) || S.admin ? `<button class="btn rc-del" data-act="rc-hdel" data-id="${h.id}" title="Handover-ыг бүрмөсөн устгах">🗑 Устгах</button>` : ''}${canReopen ? `<button class="btn rc-bad-o" data-act="rc-hclose" data-a="reopen" data-id="${h.id}">${RCD.re} Дахин нээх (Open)</button>` : ''}${canReturn ? `<button class="btn rc-bad-o" data-act="rc-hclose" data-a="reopen" data-id="${h.id}">${RCD.re} Буцаах (Open)</button>` : ''}${canAck ? `<button class="btn" data-act="rc-ack" data-id="${h.id}">Хүлээн авлаа</button>` : ''}</span>
      <span style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="close">✓ Хаах</button>${canRequest ? `<button class="btn btn-primary" data-act="rc-hclose" data-a="request" data-id="${h.id}" ${rcItemsLeft(h.id).length ? 'aria-disabled="true" style="opacity:.5"' : ''}>✓ Хаах хүсэлт илгээх</button>` : ''}${canClose ? `<button class="btn btn-primary" data-act="rc-hclose" data-a="close" data-id="${h.id}" ${rcItemsLeft(h.id).length ? 'aria-disabled="true" style="opacity:.5"' : ''}>✓ ${st === 'review' ? 'Батлаад хаах (Complete)' : 'Хаах (Complete)'}</button>` : ''}</span>
    </div>
  </div>`;
}
function rcShow(id){
  const h = RC.hs.find(x => x.id === id); if(!h) return;
  RC.files = [];
  RC.itF = 'all';
  openModal({ title:'Handover', body:rcDetailBody(h), wide:true });
  rcFillUrls();
}
async function rcFillUrls(root = '#modal-root'){
  const els = $$(`${root} [data-rc-src], ${root} [data-rc-href]`); if(!els.length) return;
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
  ${l.length ? l.map(m => `<tr ${m.active ? '' : 'class="old"'}><td>${esc(m.full_name)}</td><td>${esc(m.email)}</td><td>${esc(m.dept || '—')}</td><td>${m.roster ? 'Roster ' + esc(m.roster) : '—'}</td><td>${RC_ROLE[m.role] ? `<span class="chip chip-acc">${RC_ROLE[m.role]}</span>` : 'Ажилтан'}</td><td>${m.training_access ? 'Тийм' : '—'}</td><td>${m.active ? '<span class="chip chip-ok">Идэвхтэй</span>' : '<span class="chip chip-none">Идэвхгүй</span>'}</td><td class="num"><button class="btn btn-sm" data-act="rc-mem-edit" data-email="${esc(m.email)}">Засах</button></td></tr>`).join('') : '<tr><td colspan="8" class="empty">Хэрэглэгч нэмээгүй байна.</td></tr>'}
  </tbody></table></div>`;
}
function rcDeptList(){ return [...new Set([...(S.depts || []).map(d => d.name), ...RC.members.map(m => m.dept)].filter(Boolean))].sort(); }
function rcMemForm(m){
  const isNew = !m; m = m || { active:true, role:'member' };
  return `<form data-form="rc-mem" class="rc-form"><input type="hidden" name="is_new" value="${isNew ? 1 : ''}">
    <div class="field"><label for="rm-email">Имэйл (нэвтрэх)</label><input class="inp" id="rm-email" name="email" type="email" required value="${esc(m.email || '')}" ${isNew ? '' : 'readonly'}></div>
    <div class="field"><label for="rm-name">Овог нэр</label><input class="inp" id="rm-name" name="full_name" required value="${esc(m.full_name || '')}"></div>
    <div class="grid2"><div class="field"><label for="rm-dept">Алба</label><input class="inp" id="rm-dept" name="dept" list="rm-depts" value="${esc(m.dept || '')}" placeholder="BP, CP, MT…"><datalist id="rm-depts">${rcDeptList().map(d => `<option value="${esc(d)}">`).join('')}</datalist></div>
      <div class="field"><label for="rm-roster">Ээлж (Roster)</label><select class="inp" id="rm-roster" name="roster"><option value="">— Ээлжгүй —</option>${[...new Set([...RC_ROSTERS, '7/7', ...(m.roster && !RC_ROSTERS.includes(m.roster) ? [m.roster] : [])])].map(r => `<option value="${esc(r)}" ${r === m.roster ? 'selected' : ''}>Roster ${esc(r)}${r === '7/7' ? ' (өдрийн ээлж)' : ''}</option>`).join('')}</select></div></div>
    ${RC.memExtra ? `<div class="grid2"><div class="field"><label for="rm-pos">Албан тушаал</label><input class="inp" id="rm-pos" name="position" value="${esc(m.position || '')}" placeholder="${esc(rcProf({ email:m.email, full_name:m.full_name }).position || 'Сургалтын бүртгэлээс авна')}"><small class="faint">Хоосон бол сургалтын ажилтны бүртгэлээс авна</small></div>
      <div class="field"><span class="lbl-s">Зураг</span><div style="display:flex;gap:10px;align-items:center"><span id="rm-ph-prev">${avatar({ id:1, full_name:m.full_name || '?', photo_url:m.photo || rcProf({ email:m.email, full_name:m.full_name }).photo_url }, 'lg')}</span>
        <label class="btn btn-sm" style="cursor:pointer">Зураг сонгох<input type="file" accept="image/*" data-rcmphoto hidden></label>${m.photo ? '<button type="button" class="btn btn-sm" data-act="rc-mph-clear">Арилгах</button>' : ''}</div><input type="hidden" name="photo" value="${esc(m.photo || '')}"></div></div>` : ''}
    <div class="field"><label for="rm-role">Эрх</label><select class="inp" id="rm-role" name="role"><option value="member" ${!RC_ROLE[m.role] ? 'selected' : ''}>Ажилтан — өөрт болон албандаа хамаарахыг харна</option><option value="lead" ${m.role === 'lead' ? 'selected' : ''}>Ахлах — бүх албаны handover (нууцлалтайгаас бусад)</option><option value="supervisor" ${m.role === 'supervisor' ? 'selected' : ''}>Хянагч — бүх албаны бүх handover, нууцлалтайг ч</option></select></div>
    <label class="check"><input type="checkbox" name="training_access" ${m.training_access ? 'checked' : ''}> Сургалтын хэсгийг бас харах</label>
    ${RC.memExtra ? `<label class="check"><input type="checkbox" name="all_depts" ${m.all_depts ? 'checked' : ''}> Сургалтын бүх албыг харах (зөвхөн харна, засахгүй)</label>` : ''}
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
function rcItemsView(){
  const f = RC.ivF, rows = rcItemRows(f.scope), st = rcItemStats(f.scope);
  const list = rows.filter(x => f.st === 'all' || (f.st === 'todo' ? x.it.status !== 'closed' : f.st === 'late' ? x.late : x.it.status === f.st))
    .sort((a, b) => (b.late - a.late) || ({ open:0, doing:1, closed:2 }[a.it.status] - { open:0, doing:1, closed:2 }[b.it.status]) || String(a.h.due_date || '9999').localeCompare(String(b.h.due_date || '9999')) || a.h.id - b.h.id || a.it.seq - b.it.seq);
  const tab = (k, v, l) => `<button class="rc-ft ${f[k] === v ? 'on' : ''}" data-act="rc-ivf" data-k="${k}" data-v="${v}">${l}</button>`;
  const sum = (n, l, c, v) => `<button class="rc-n ${f.st === v ? 'hot' : ''}" style="--bg-c:${c[0]};--fg-c:${c[1]}" data-act="rc-ivf" data-k="st" data-v="${v}"><b>${n}</b><span>${l}</span></button>`;
  return `${rcHead('Үргэлжлүүлэх ажил', 'Бүх handover-ын T-мөрүүд нэг дор — төлөв, хугацаа, хэн рүү')}
  <div class="rc-tabs" style="margin-bottom:-4px">${RC.me ? tab('scope', 'me', 'Надад ирсэн') + tab('scope', 'by', 'Хүлээлгэн өгсөн') : ''}${tab('scope', 'all', 'Бүгд')}</div>
  <div class="rc-sum">${sum(st.open, 'Нээлттэй', ['#fdecec', '#b91c1c'], 'open')}${sum(st.doing, 'Хийгдэж байна', ['#fff4dc', '#a15c00'], 'doing')}${sum(st.closed, 'Хаагдсан', ['#e8f7ee', '#15803d'], 'closed')}${sum(st.late, 'Хугацаа хэтэрсэн', ['#7f1d1d', '#fff'], 'late')}</div>
  <div class="rc-tabs">${tab('st', 'todo', `Хийх ёстой (${st.todo})`)}${tab('st', 'all', `Бүгд (${st.total})`)}</div>
  ${list.length ? `<div class="rc-itbl rc-iv" role="table">
    <div class="rc-itr rc-ith" role="row"><span>ID</span><span>Ажил</span><span>Handover</span><span>Хугацаа</span><span>Төлөв</span></div>
    ${list.map(({ it, h, late }) => { const can = rcSt(h) !== 'completed' && (rcIsMine(h) || rcIsRecipient(h) || rcIsLead());
      return `<div class="rc-itr ${it.status} ${late ? 'late' : ''}" role="row">
        <span><span class="rc-code">${rcCode(it)}</span></span>
        <span class="rc-itx">${esc(it.text)}${rcIfilesOf(it.id).length ? ` <span class="faint">${RCI.clip}${rcIfilesOf(it.id).length}</span>` : ''}${it.updated_by ? `<small>${esc(it.updated_by)} · ${rcTime(it.updated_at)}</small>` : ''}</span>
        <span class="rc-ivh"><button class="btn-link" data-act="rc-open" data-id="${h.id}">${esc(h.subject)}</button><small>${esc(h.from_name || '')} → ${esc(h.to_label || h.to_value)}</small></span>
        <span>${h.due_date ? `<span class="${late ? 'rc-due-bad' : ''}">${fmtDate(h.due_date)}${late ? `<small style="display:block">${-daysUntil(h.due_date)} хоног хэтэрсэн</small>` : ''}</span>` : '—'}</span>
        <span>${can ? `<select class="rc-its ${it.status}" data-rcits="${it.id}" aria-label="${rcCode(it)} төлөв">${['open','doing','closed'].map(v => `<option value="${v}" ${it.status === v ? 'selected' : ''}>${RC_ITS[v]}</option>`).join('')}</select>` : `<span class="rc-its ${it.status}">${RC_ITS[it.status]}</span>`}</span></div>`; }).join('')}
  </div>` : `<div class="panel empty">${f.st === 'todo' ? 'Хийх ёстой мөр алга.' : 'Мөр алга.'}</div>`}`;
}
// Нүүр хуудас дахь сануулга
function rcItemAlert(){
  const me = rcItemStats('me'), by = rcItemStats('by');
  if(!me.todo && !by.late) return '';
  const parts = [];
  if(me.todo) parts.push(`Танд <b>${me.open}</b> нээлттэй${me.doing ? `, <b>${me.doing}</b> хийгдэж буй` : ''} ажил үлдсэн байна${me.late ? ` — <b>${me.late}</b> нь хугацаа хэтэрсэн` : ''}.`);
  if(by.late) parts.push(`Таны хүлээлгэн өгсөн <b>${by.late}</b> ажил хугацаа хэтэрсэн.`);
  return `<div class="rc-alert ${me.late || by.late ? 'bad' : 'warn'}" role="status">${RCD.info}<span>${parts.join(' ')}</span><button class="btn btn-sm" data-act="rc-ivgo" data-scope="${me.todo ? 'me' : 'by'}" data-st="${me.late || by.late ? 'late' : 'todo'}">Харах</button></div>`;
}
// ---------- Алба (хянагч): алба сонгоод тухайн албаны бүх handover-ыг, нууцлалтайг ч харна ----------
const RC_DEPTS_HIDE = ['hr']; // «Алба» цэсэнд харуулахгүй алба
const rcOverseer = () => S.admin || RC.me?.role === 'supervisor';
function rcHoDepts(h){
  const out = new Set(); const add = d => { d = String(d || '').trim(); if(d) out.add(d); };
  add(h.from_dept);
  if(h.to_kind === 'dept') add(h.to_value);
  if(h.to_kind === 'roster') add(h.to_dept || h.from_dept);
  if(h.to_kind === 'person') add(RC.members.find(m => rcLc(m.email) === rcLc(h.to_value))?.dept);
  return [...out].map(rcLc);
}
function rcDepts(){
  if(!rcOverseer()) { RC.view = 'home'; return rcHome(); }
  const f = RC.df || (RC.df = { dept:'', st:'open', conf:false });
  const names = new Map();
  for(const d of [...RC.members.filter(m => m.active).map(m => m.dept), ...RC.hs.map(h => h.from_dept)]) if(d && String(d).trim()) names.set(rcLc(d), names.get(rcLc(d)) || String(d).trim());
  for(const k of RC_DEPTS_HIDE) names.delete(k);
  const ds = [...names].sort((a, b) => a[1].localeCompare(b[1]));
  const of = k => RC.hs.filter(h => rcHoDepts(h).includes(k));
  const stat = l => ({ open:l.filter(h => rcSt(h) === 'open').length, review:l.filter(rcIsReview).length, done:l.filter(h => rcSt(h) === 'completed').length, conf:l.filter(h => h.confidential).length, late:l.filter(rcOverdue).length });
  if(f.dept && !names.has(f.dept)) f.dept = '';
  const cards = ds.map(([k, n]) => { const l = of(k), c = stat(l), ppl = RC.members.filter(m => m.active && rcLc(m.dept) === k).length;
    return `<button class="rc-dcard ${f.dept === k ? 'on' : ''}" data-act="rc-df" data-k="dept" data-v="${esc(k)}" aria-pressed="${f.dept === k}">
      <span class="n">${esc(n)}</span><span class="p">${ppl} хүн · ${l.length} handover</span>
      <span class="s"><span><b class="o">${c.open}</b>Open</span><span><b class="r">${c.review}</b>Хүсэлт</span><span><b class="d">${c.done}</b>Хаагдсан</span></span>
      ${c.conf || c.late ? `<span class="x">${c.conf ? `${I.lock} ${c.conf} нууц` : ''}${c.late ? `<em>${c.late} хугацаа хэтэрсэн</em>` : ''}</span>` : ''}</button>`; }).join('');
  let body = '<div class="panel empty">Дээрээс алба сонгоно уу.</div>';
  if(f.dept){
    const all = of(f.dept), c = stat(all);
    let l = all.filter(h => f.st === 'all' ? true : f.st === 'open' ? rcSt(h) === 'open' : f.st === 'review' ? rcIsReview(h) : rcSt(h) === 'completed');
    if(f.conf) l = l.filter(h => h.confidential);
    l.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    const col = { open:'bad', review:'warn', done:'ok' }, tab = (v, t) => `<button class="btn btn-sm ${f.st === v ? 'btn-primary' : ''}" data-act="rc-df" data-k="st" data-v="${v}"${f.st === v && col[v] ? ` style="background:var(--${col[v]});border-color:var(--${col[v]})"` : ''}>${t}</button>`;
    body = `<div class="rc-dhead"><h2>${esc(names.get(f.dept))} алба</h2>
      <span class="rc-tabs">${tab('open', `Open (${c.open})`)}${tab('review', `Хаах хүсэлт (${c.review})`)}${tab('done', `Completed (${c.done})`)}${tab('all', `Бүгд (${all.length})`)}
      <button class="btn btn-sm ${f.conf ? 'btn-primary' : ''}" data-act="rc-df" data-k="conf" data-v="${f.conf ? '' : '1'}" aria-pressed="${f.conf}">${I.lock} Зөвхөн нууцлалтай (${c.conf})</button></span></div>
      ${rcListHtml(l, 'Энэ шүүлтүүрээр handover алга.')}`;
  }
  return `${rcHead('Алба', 'Алба сонгоод тухайн албаны бүх handover-ыг харна — Superintendent хоорондын нууцлалтай handover ч орно.')}
    <div class="rc-dgrid">${cards || '<div class="panel empty">Алба бүртгэгдээгүй байна.</div>'}</div>${body}`;
}
const RC_VIEWS = { home:rcHome, depts:rcDepts, items:rcItemsView, new:rcNew, in:rcIn, out:rcOut, tasks:rcTasks, board:rcBoard, hist:rcHist, members:rcMembers };
const RC_ACT = {
  'rc-pp-chg': a => { const w = a.closest('.rc-ppw'); if(!w) return; w.classList.remove('picked'); const q = w.querySelector('[data-rcpp]'); (q || w.querySelector('input:checked'))?.focus(); },
  'rc-nav': async a => { const v = a.dataset.v; if(a.dataset.f){ if(v === 'in') RC.inF = a.dataset.f; if(v === 'out') RC.outF = a.dataset.f; } if(RC.view === 'new' && v !== 'new' && RC.files.length && !await askConfirm('Сонгосон файлууд хадгалагдахгүй. Энэ хуудаснаас гарах уу?', 'Гарах')) return; if(!(v === 'new' && RC.view === 'new')){ RC.files = []; RC.newIt = {}; } RC.view = v; render(); window.scrollTo(0, 0); },
  'rc-refresh': async a => { a.disabled = true; await rcRefresh(); toast('Шинэчлэгдлээ'); },
  'rc-open': a => rcShow(Number(a.dataset.id)),
  'rc-task': a => rcShowTask(Number(a.dataset.id)),
  'rc-df': a => { const f = RC.df || (RC.df = { dept:'', st:'open', conf:false }); const k = a.dataset.k, v = a.dataset.v; if(k === 'conf') f.conf = !!v; else if(k === 'dept') f.dept = f.dept === v ? '' : v; else f[k] = v; render(); },
  'rc-notif': async () => { const st = rcNotifState();
    if(rcIOS() && !rcStandalone()) return toast('iPhone дээр: Safari → Share → «Add to Home Screen» дарж апп болгоод, тэр апп-аас мэдэгдлээ асаана уу');
    if(st.can && st.p === 'default'){ const r = await Notification.requestPermission(); try{ localStorage.removeItem('rc_mute'); } catch{} if(r === 'granted') rcPushSubscribe(); rcChime(); setTimeout(() => rcSpeak(`${RC.me?.full_name || 'Test'} handover`), 1300); toast(r === 'granted' ? 'Мэдэгдэл асаалаа — handover ирэхэд дуугарч, илгээгчийн нэрийг хэлж, дэлгэцэнд гарна' : 'Хөтөч мэдэгдэл зөвшөөрөөгүй — зөвхөн дуу, сайт дээрх мэдэгдэл ажиллана'); }
    else if(st.mute){ try{ localStorage.removeItem('rc_mute'); } catch{} rcChime(); setTimeout(() => rcSpeak(`${RC.me?.full_name || 'Test'} handover`), 1300); toast('Дуут мэдэгдэл асаалаа'); }
    else { try{ localStorage.setItem('rc_mute', '1'); } catch{} toast('Дуут мэдэгдэл унтраалаа'); }
    render(); },
  'rc-mph-clear': a => { const f = a.closest('form'); f.photo.value = ''; $('#rm-ph-prev').innerHTML = avatar({ id:1, full_name:f.full_name.value || '?' }, 'lg'); a.remove(); },
  'rc-pdel': async a => { const id = Number(a.dataset.id), p = RC.posts.find(x => x.id === id); if(!p) return;
    if(!await askConfirm(`«${p.title || 'Мэдээ'}» мэдээг файлтай нь бүрмөсөн устгах уу? Буцаах боломжгүй.`, 'Устгах')) return;
    const ok = await run(async () => {
      if(!DEMO){
        const paths = RC.pfiles.filter(x => x.post_id === id).map(x => x.path).filter(Boolean);
        if(paths.length){ const r = await sb.storage.from('shift-files').remove(paths); if(r.error) console.warn('files', r.error.message); }
        const { error } = await sb.rpc('rc_delete_post', { pid:id }); if(error) throw error;
      }
      RC.pfiles = RC.pfiles.filter(x => x.post_id !== id); RC.reacts = RC.reacts.filter(x => x.post_id !== id); RC.cmts = RC.cmts.filter(x => x.post_id !== id); RC.posts = RC.posts.filter(x => x.id !== id); return true; }, 'Мэдээ устгагдлаа');
    if(ok){ closeModal(); render(); } },
  'rc-hdel': async a => { const id = Number(a.dataset.id), h = RC.hs.find(x => x.id === id); if(!h) return;
    if(!(rcIsMine(h) || S.admin)) return toast('Зөвхөн илгээгч эсвэл админ устгана', 'bad');
    if(!await askConfirm(`«${h.subject}» handover-ыг мөр, хавсралт, явцтай нь бүрмөсөн устгах уу? Буцаах боломжгүй.`, 'Устгах')) return;
    const ok = await run(async () => {
      if(!DEMO){
        const paths = [...rcAttsOf(id).map(x => x.path), ...RC.cfiles.filter(x => x.handover_id === id).map(x => x.path), ...RC.ifiles.filter(x => x.handover_id === id).map(x => x.path)].filter(Boolean);
        if(paths.length){ const r = await sb.storage.from('shift-files').remove(paths); if(r.error) console.warn('files', r.error.message); }
        const { error } = await sb.rpc('rc_delete_handover', { hid:id }); if(error) throw error;
      }
      for(const k of ['atts','acks','hlog','cfiles','items','ifiles']) RC[k] = RC[k].filter(x => x.handover_id !== id);
      RC.hs = RC.hs.filter(x => x.id !== id); RC.tasks.forEach(t => { if(t.handover_id === id) t.handover_id = null; });
      return true; }, 'Handover устгагдлаа');
    if(ok){ closeModal(); render(); } },
  'rc-menu': () => { const me = RC.me, st = rcNotifState(), it = (v, ic, l, n) => `<button class="rc-mi" data-act="rc-menu-go" data-v="${v}">${ic}<span>${l}</span>${n ? `<i>${n}</i>` : ''}</button>`;
    openModal({ title:'Цэс', body:`<div class="rc-menu">
      ${me ? `<div class="rc-mme">${avatar(rcProf(me), 'lg')}<span><b>${esc(me.full_name)}</b><small>${esc(rcProf(me).position || '')}${me.dept ? ' · ' + esc(me.dept) : ''}${me.roster ? ' · Roster ' + esc(me.roster) : ''}</small><small>${esc(S.user?.email || '')}</small></span></div>` : ''}
      <div class="rc-mgrid">
        ${RC.items.length || !RC.noItems ? it('items', RCI.items || RCD.list, 'Үргэлжлүүлэх ажил', rcItemStats('me').todo) : ''}
        ${RC.hasBoard ? it('board', RCI.board, 'Newsfeed', rcUnreadPosts().length) : ''}
        ${it('hist', RCI.hist, 'History')}
        ${rcOverseer() ? it('depts', RCI.depts, 'Алба') : ''}
        ${S.admin ? it('members', RCI.members, 'Хэрэглэгчид') : ''}
      </div>
      <div class="rc-mlist">
        ${me && !DEMO ? `<button class="rc-ml" data-act="rc-notif">${RCI.bell}<span>${st.label}</span></button>` : ''}
        ${!DEMO ? `<button class="rc-ml" data-act="pw-change">${I.lock}<span>Нууц үг солих</span></button>` : ''}
        <button class="rc-ml" data-act="hub-home"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg><span>Үндсэн нүүр (Сургалт, LIF)</span></button>
        ${!DEMO ? `<button class="rc-ml bad" data-act="logout"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg><span>Гарах</span></button>` : ''}
      </div></div>` }); },
  'rc-menu-go': a => { closeModal(); ACT['rc-nav']({ dataset:{ v:a.dataset.v } }); },
  'rc-tf': a => { RC.tf[a.dataset.k] = a.dataset.v; render(); },
  'rc-barch': a => { RC.bArch = a.dataset.v === '1'; render(); },
  'rc-task-new': () => { if(!RC.me) return; openModal({ title:'Ажил даалгах', body:rcTaskForm() }); },
  'rc-ho-task': a => { const h = RC.hs.find(x => x.id === Number(a.dataset.id)); if(!h) return;
    const first = String(h.pending || '').split(/\n/).map(x => x.trim()).find(Boolean) || h.subject;
    openModal({ title:'Ажил даалгах', body:rcTaskForm({ handover_id:h.id, title:first.slice(0, 200), details:h.pending, to_kind:'person', to_value:rcEmail() }) }); },
  'rc-tstat': async a => {
    const id = Number(a.dataset.id), st = a.dataset.s || null, note = $('#rt-note')?.value.trim() || null;
    if(!st && !note) return toast('Тэмдэглэлээ бичнэ үү', 'bad');
    if(st === 'cancelled' && !await askConfirm('Энэ ажлыг цуцлах уу? Түүх хадгалагдана.', 'Цуцлах')) return;
    { const t0 = RC.tasks.find(x => x.id === id); if(st === 'doing' && t0?.status === 'review' && !note) return toast('Буцаах шалтгаанаа бичнэ үү', 'bad'); }
    a.disabled = true;
    const ok = await run(async () => {
      if(DEMO){ const me = RC.me || {}; RC.tlog.push({ id:++RC.demoId, task_id:id, at:new Date().toISOString(), email:rcEmail(), name:me.full_name, status:st, note });
        if(st){ const t = RC.tasks.find(x => x.id === id); t.status = st; t.done_by = st === 'done' ? me.full_name : null; } return true; }
      const { data, error } = await sb.from('rc_task_log').insert({ task_id:id, status:st, note }).select().single(); if(error) throw error; RC.tlog.push(data);
      const t = await sb.from('rc_tasks').select('*').eq('id', id).single(); if(t.error) throw t.error;
      const i = RC.tasks.findIndex(x => x.id === id); if(i >= 0) RC.tasks[i] = t.data; return true;
    }, st ? `Төлөв: ${RC_TST[st]}` : 'Тэмдэглэл нэмэгдлээ');
    if(!ok){ a.disabled = false; return; }
    const t = RC.tasks.find(x => x.id === id); $('#modal-root .m-body').innerHTML = rcTaskBody(t); render();
  },
  'rc-post-new': a => { if(!RC.me) return; RC.files = []; openModal({ title:'Мэдээ нийтлэх', body:rcPostForm() }); if(a?.dataset?.pick) setTimeout(() => $('#rp-pick')?.click(), 50); },
  'rc-react': async a => {
    const id = Number(a.dataset.id), k = a.dataset.k; a.closest('.fb-rw')?.classList.remove('open'); if(!RC.me) return;
    const me = rcEmail(), prev = RC.reacts.find(r => r.post_id === id && rcLc(r.email) === me);
    RC.reacts = RC.reacts.filter(r => r !== prev);
    if(k) RC.reacts.push({ post_id:id, email:me, name:RC.me.full_name, kind:k, created_at:new Date().toISOString() });
    rcSocRerender(id); if(DEMO) return;
    try{
      const r = k ? await sb.from('rc_post_reacts').upsert({ post_id:id, email:me, kind:k }, { onConflict:'post_id,email' })
                  : await sb.from('rc_post_reacts').delete().eq('post_id', id).eq('email', me);
      if(r.error) throw r.error;
    } catch(e){ console.error(e); RC.reacts = RC.reacts.filter(r => !(r.post_id === id && rcLc(r.email) === me)); if(prev) RC.reacts.push(prev); rcSocRerender(id); toast(errMsg(e), 'bad'); }
  },
  'rc-creact': async a => {
    const id = Number(a.dataset.id), k = a.dataset.k; a.closest('.fb-crw')?.classList.remove('open'); if(!RC.me) return;
    const me = rcEmail(), c = RC.cmts.find(x => x.id === id), prev = RC.creacts.find(r => r.comment_id === id && rcLc(r.email) === me);
    RC.creacts = RC.creacts.filter(r => r !== prev);
    if(k) RC.creacts.push({ comment_id:id, email:me, name:RC.me.full_name, kind:k });
    if(c) rcSocRerender(c.post_id); if(DEMO) return;
    try{
      const r = k ? await sb.from('rc_cmt_reacts').upsert({ comment_id:id, email:me, kind:k }, { onConflict:'comment_id,email' })
                  : await sb.from('rc_cmt_reacts').delete().eq('comment_id', id).eq('email', me);
      if(r.error) throw r.error;
    } catch(e){ console.error(e); RC.creacts = RC.creacts.filter(r => !(r.comment_id === id && rcLc(r.email) === me)); if(prev) RC.creacts.push(prev); if(c) rcSocRerender(c.post_id); toast(errMsg(e), 'bad'); }
  },
  'rc-reply': a => { const t = document.querySelector(`[data-rccmt="${a.dataset.id}"]`), m = RC.members.find(x => rcLc(x.email) === a.dataset.e);
    if(!t) return; if(m && rcLc(m.email) !== rcEmail() && !t.value.includes('@' + m.full_name)) t.value = `@${m.full_name} ` + t.value.replace(/^\s+/, '');
    RC.cdraft[a.dataset.id] = t.value; t.focus(); t.setSelectionRange(t.value.length, t.value.length); },
  'rc-emoji': a => rcEmojiOpen(a),
  'rc-cimg-rm': a => { if(RC.cimg) delete RC.cimg[a.dataset.id]; rcSocRerender(Number(a.dataset.id)); },
  'rc-lbc': a => { openModal({ title:'Зураг', wide:true, body:`<div class="fb-lb"><img alt="Сэтгэгдлийн зураг" data-rc-src="${esc(a.dataset.path)}"></div>` }); rcFillUrls(); },
  'rc-emo-pick': a => { const t = RC.emoT; rcEmojiClose(); if(!t) return; rcInsertAt(t, a.dataset.e); },
  'rc-at-pick': a => rcMentionPick(Number(a.dataset.i)),
  'rc-cfocus': a => { const t = document.querySelector(`[data-rccmt="${a.dataset.id}"]`); if(t){ t.focus(); t.scrollIntoView({ block:'center', behavior:'smooth' }); } },
  'rc-copen': a => { const id = Number(a.dataset.id); RC.cOpen[id] = true; rcSocRerender(id); },
  'rc-cdel': async a => { const id = Number(a.dataset.id), c = RC.cmts.find(x => x.id === id); if(!c) return;
    if(!await askConfirm('Delete this comment?', 'Delete')) return;
    const ok = await run(async () => { if(!DEMO){ const { error } = await sb.from('rc_post_comments').delete().eq('id', id); if(error) throw error; if(c.image_path) sb.storage.from(RC_BUCKET).remove([c.image_path]).catch(() => {}); } RC.cmts = RC.cmts.filter(x => x.id !== id); return true; });
    if(ok) rcSocRerender(c.post_id); },
  'rc-fauthor': a => { RC.fAuthor = a.dataset.e || null; RC.bArch = false; render(); window.scrollTo({ top:0 }); },
  'rc-goto-post': a => { RC.fAuthor = null; RC.bArch = false; render(); const el = document.querySelector(`[data-post="${a.dataset.id}"]`); if(el){ el.scrollIntoView({ behavior:'smooth', block:'start' }); el.classList.add('fb-flash'); setTimeout(() => el.classList.remove('fb-flash'), 1600); } },
  'rc-banners': () => { if(!S.admin) return; const b = $('#modal-root .m-body'); if(b && $('#modal-root form[data-form="rc-banner"], #modal-root .mb-list')) { b.innerHTML = rcBannerList(); } else openModal({ title:'Баннер удирдах', body:rcBannerList() }); rcFillUrls(); },
  'rc-banner-edit': a => { if(!S.admin) return; const b = RC.banners.find(x => x.id === Number(a.dataset.id)); $('#modal-root .m-body').innerHTML = rcBannerForm(b); },
  'rc-banner-del': async a => { const id = Number(a.dataset.id), b = RC.banners.find(x => x.id === id); if(!b || !await askConfirm('Энэ баннерыг устгах уу?', 'Устгах')) return;
    const ok = await run(async () => { if(!DEMO){ const { error } = await sb.from('rc_banners').delete().eq('id', id); if(error) throw error; if(b.image_path) sb.storage.from(RC_BUCKET).remove([b.image_path]).catch(() => {}); } RC.banners = RC.banners.filter(x => x.id !== id); return true; }, 'Баннер устгагдлаа');
    if(ok){ ACT['rc-banners'](); render(); } },
  'rc-banner-dot': a => { const c = a.closest('.mb-card'); if(c) rcBannerShow(c, Number(a.dataset.i)); },
  'rc-banner-go': a => { const b = RC.banners.find(x => x.id === Number(a.dataset.id)); if(!b) return;
    if(b.link_post) ACT['rc-goto-post']({ dataset:{ id:String(b.link_post) } }); else if(/^https:\/\//i.test(b.link_url || '')) window.open(b.link_url, '_blank', 'noopener'); },
  'rc-more': a => { (RC.more ||= {})[a.dataset.id] = true; const p = RC.posts.find(x => x.id === Number(a.dataset.id)); const el = a.closest('.fb-text'); if(p && el) el.outerHTML = rcSeeMore(p.id, p.body || '', false); },
  'rc-lb': a => rcLightbox(Number(a.dataset.pid), Number(a.dataset.i)),
  'rc-pflag': async a => {
    const id = Number(a.dataset.id), fl = a.dataset.f, p = RC.posts.find(x => x.id === id); if(!p) return;
    if(fl === 'archived' && !p.archived && !await askConfirm('Энэ мэдээг архивлах уу? Архив хэсэгт хадгалагдана.', 'Архивлах')) return;
    a.disabled = true;
    const ok = await run(async () => {
      if(DEMO){ p[fl] = !p[fl]; return true; }
      const { data, error } = await sb.from('rc_posts').update({ [fl]:!p[fl] }).eq('id', id).select().single(); if(error) throw error;
      Object.assign(p, data); return true;
    }, 'Хадгалагдлаа');
    if(ok) render(); else a.disabled = false;
  },
  'rc-inall': a => { RC.inAll = a.dataset.v === '1'; render(); },
  'rc-go': a => { RC.view = 'tasks'; RC.tf = { scope:RC.me ? a.dataset.scope : 'all', st:a.dataset.st }; render(); window.scrollTo(0, 0); },
  'rc-quick': a => { const to = a.dataset.to;
    if(a.dataset.k === 'task') return openModal({ title:'Ажил даалгах', body:rcTaskForm({ to_kind:'person', to_value:to }) });
    RC.preTo = { kind:'person', value:to }; RC.files = []; RC.view = 'new'; render(); RC.preTo = null; window.scrollTo(0, 0); },
  'rc-irow-add': () => { const box = $('#rc-irows'); if(!box) return; const n = box.children.length + 1; box.insertAdjacentHTML('beforeend', rcItemInput(n)); box.lastElementChild.querySelector('input').focus(); },
  'rc-itf': a => { RC.itF = a.dataset.v; const h = RC.hs.find(x => x.id === Number(a.dataset.h)); $('#modal-root .m-body').innerHTML = rcDetailBody(h); rcFillUrls(); },
  'rc-it-del': async a => { const it = RC.items.find(x => x.id === Number(a.dataset.id)); if(!it) return;
    if(!await askConfirm(`${rcCode(it)} «${it.text}» мөрийг устгах уу?`, 'Устгах')) return;
    const ok = await run(async () => {
      if(!DEMO){
        const paths = RC.ifiles.filter(x => x.item_id === it.id).map(x => x.path).filter(Boolean);
        if(paths.length){ const r = await sb.storage.from(RC_BUCKET).remove(paths); if(r.error) console.warn('files', r.error.message); }
        const { error } = await sb.rpc('rc_delete_item', { iid:it.id }); if(error) throw error;
      }
      RC.ifiles = RC.ifiles.filter(x => x.item_id !== it.id); RC.items = RC.items.filter(x => x.id !== it.id);
      return true; }, 'Мөр устгагдлаа');
    if(ok){ if(!DEMO) await rcRefresh(true); ACT['rc-open']({ dataset:{ id:String(it.handover_id) } }); render(); } },
  'rc-hedit': a => { const h = RC.hs.find(x => x.id === Number(a.dataset.id)); if(!h) return; RC.files = [];
    openModal({ title:'Handover засах', body:`<form data-form="rc-hedit" data-id="${h.id}" style="display:flex;flex-direction:column;gap:12px">
      <div class="field"><label for="he-subj">Гарчиг</label><input class="inp" id="he-subj" name="subject" maxlength="300" required value="${esc(h.subject)}"></div>
      <div class="grid2"><div class="field"><label for="he-date">Ээлжийн огноо</label><input class="inp" id="he-date" name="shift_date" type="date" required value="${esc(h.shift_date || '')}"></div>
        <div class="field"><label for="he-due">Дуусгах хугацаа</label><input class="inp" id="he-due" name="due_date" type="date" value="${esc(h.due_date || '')}"></div></div>
      <div class="field"><label for="he-done">Гүйцэтгэсэн ажил</label><textarea class="inp" id="he-done" name="done" rows="4">${esc(h.done || '')}</textarea></div>
      <div class="field"><label for="he-info">Анхаарах чухал мэдээлэл</label><textarea class="inp" id="he-info" name="info" rows="3">${esc(h.info || '')}</textarea></div>
      <div class="field"><span class="lbl-s">Хавсралт нэмэх</span><div><label class="btn btn-sm" style="cursor:pointer">${RCI.clip} Файл сонгох<input type="file" multiple accept="${RC_ACCEPT}" data-rcedfile hidden></label></div><div class="rc-files" id="rc-ed-files"></div></div>
      <p class="note" style="margin:0">Үргэлжлүүлэх ажлын мөрийг handover дотроос «+ Мөр нэмэх»-ээр нэмж, ✎-ээр засаж, 🗑-ээр устгана.</p>
      <div class="m-foot"><button type="button" class="btn" data-act="rc-hedit-back" data-id="${h.id}">Болих</button><button class="btn btn-primary" type="submit" id="rc-ed-save">Хадгалах</button></div></form>` }); },
  'rc-hedit-back': a => { RC.files = []; ACT['rc-open']({ dataset:{ id:a.dataset.id } }); },
  'rc-edf-rm': a => { RC.files.splice(Number(a.dataset.i), 1); $('#rc-ed-files').innerHTML = rcEdChips(); },
  'rc-irow-rm': a => { const w = a.closest('.rc-irow-w'), box = $('#rc-irows'); if(!w || !box) return;
    const inp0 = w.querySelector('input[name="item"]');
    if(box.children.length <= 1){ inp0.value = ''; delete RC.newIt[inp0.dataset.n]; w.querySelector('.rc-irow-c').innerHTML = ''; w.querySelector('.rc-irow-st').hidden = true; return; }
    delete RC.newIt[inp0.dataset.n]; w.remove();
    const old = RC.newIt; RC.newIt = {};
    [...box.children].forEach((row, i) => { const n = i + 1, inp = row.querySelector('input[name="item"]'), o = inp.dataset.n;
      if(old[o]) RC.newIt[n] = old[o];
      row.querySelector('.rc-code').textContent = 'T-' + String(n).padStart(3, '0'); inp.dataset.n = n;
      row.querySelector('[data-rcnewit]').dataset.rcnewit = n; const c = row.querySelector('.rc-irow-c'); c.id = 'rc-nif-' + n; c.innerHTML = rcNifChips(n); }); },
  'rc-it-add': a => { const hid = a.dataset.h;
    a.outerHTML = `<div class="rc-irow"><span class="rc-code">T-${String(Math.max(0, ...rcItemsOf(Number(hid)).map(x => x.seq)) + 1).padStart(3, '0')}</span><input class="inp" id="rc-it-new" maxlength="500" placeholder="Шинэ ажил" aria-label="Шинэ мөр"><button type="button" class="btn btn-primary" data-act="rc-it-save" data-h="${hid}">Нэмэх</button></div>`;
    $('#rc-it-new').focus(); },
  'rc-it-save': async a => { const text = $('#rc-it-new')?.value.trim(); if(!text) return toast('Ажлаа бичнэ үү', 'bad'); a.disabled = true; await rcItemSave(Number(a.dataset.h), null, { text }); },
  'rc-it-edit': a => { const it = RC.items.find(x => x.id === Number(a.dataset.id)); if(!it) return;
    const cell = a.closest('.rc-itr').querySelector('.rc-itx');
    cell.innerHTML = `<span style="display:flex;gap:6px"><input class="inp" id="rc-it-ed" maxlength="500" value="${esc(it.text)}" aria-label="${rcCode(it)} засах"><button type="button" class="btn btn-primary btn-sm" data-act="rc-it-upd" data-id="${it.id}">Хадгалах</button></span>`;
    $('#rc-it-ed').focus(); },
  'rc-it-upd': async a => { const it = RC.items.find(x => x.id === Number(a.dataset.id)); const text = $('#rc-it-ed')?.value.trim();
    if(!it || !text) return; if(text === it.text){ const h = RC.hs.find(x => x.id === it.handover_id); $('#modal-root .m-body').innerHTML = rcDetailBody(h); return; }
    a.disabled = true; await rcItemSave(it.handover_id, it.id, { text }); },
  'rc-ivf': a => { RC.ivF[a.dataset.k] = a.dataset.v; render(); },
  'rc-ivgo': a => { RC.view = 'items'; RC.ivF = { scope:a.dataset.scope, st:a.dataset.st }; render(); window.scrollTo(0, 0); },
  'rc-hof': a => { RC[a.dataset.k] = a.dataset.v; render(); },
  'rc-hclose': async a => {
    const id = Number(a.dataset.id), act = a.dataset.a, note = $('#rc-close-note')?.value.trim() || null;
    if(act === 'reopen' && !note) return toast('Буцаах / дахин нээх шалтгаанаа бичнэ үү', 'bad');
    if(act !== 'reopen'){ const left = rcItemsLeft(id); if(left.length) return toast(`${left.length} мөр хаагдаагүй байна (${left.map(rcCode).join(', ')}) — бүх мөрийг «Хаагдсан» болгосны дараа хаана`, 'bad'); }
    if(act === 'close' && !await askConfirm('Ажлыг хааж, Completed болгох уу?', 'Хаах')) return;
    if(act === 'request' && !await askConfirm('Ажил дууссан гэж хаах хүсэлт илгээх үү? Ажил даалгасан хүн шалгаж хаана.', 'Илгээх')) return;
    a.disabled = true;
    const ok = await run(async () => {
      const h = RC.hs.find(x => x.id === id);
      let failed = [];
      if(DEMO){ const me = RC.me || {}; const lid = ++RC.demoId; RC.hlog.push({ id:lid, handover_id:id, at:new Date().toISOString(), email:rcEmail(), name:me.full_name, action:act, note });
        if(act === 'request') failed = await rcUploadAll('c' + lid, 'rc_close_files', 'log_id', lid, RC.cfiles, a, { handover_id:id });
        Object.assign(h, act === 'close' ? { status:'completed', closed_at:new Date().toISOString(), closed_by:me.full_name, close_note:note } : act === 'request' ? { status:'review' } : { status:'open', closed_at:null, closed_by:null, close_note:null }); RC.files = []; rcFailed(failed, 'Хаалт'); return true; }
      const { data, error } = await sb.from('rc_handover_log').insert({ handover_id:id, action:act, note }).select().single(); if(error) throw error; RC.hlog.push(data);
      if(act === 'request' && RC.files.length) failed = await rcUploadAll('c' + data.id, 'rc_close_files', 'log_id', data.id, RC.cfiles, a, { handover_id:id });
      RC.files = [];
      const r = await sb.from('rc_handovers').select('*').eq('id', id).single(); if(r.error) throw r.error; Object.assign(h, r.data);
      rcFailed(failed, 'Хаалт'); return true;
    }, act === 'close' ? 'Хаагдлаа — Completed' : act === 'request' ? 'Хаах хүсэлт илгээгдлээ' : 'Буцаагдлаа — Open');
    if(!ok){ a.disabled = false; return; }
    $('#modal-root .m-body').innerHTML = rcDetailBody(RC.hs.find(x => x.id === id)); rcFillUrls(); render();
  },
  'rc-nif-rm': a => { const n = a.dataset.n; RC.newIt[n]?.splice(Number(a.dataset.i), 1); $('#rc-nif-' + n).innerHTML = rcNifChips(n); },
  'rc-unfile': a => { RC.files.splice(Number(a.dataset.i), 1); $('#rc-files').innerHTML = rcFileChips(); },
  'rc-ack': async a => {
    const id = Number(a.dataset.id), note = null; a.disabled = true;
    const r = await run(async () => {
      if(DEMO){ const me = RC.me || {}; RC.acks.push({ id:++RC.demoId, handover_id:id, email:rcEmail(), name:me.full_name, note, acked_at:new Date().toISOString() }); return true; }
      const { data, error } = await sb.from('rc_acks').insert({ handover_id:id, note }).select().single(); if(error) throw error; RC.acks.push(data); return true;
    }, 'Хүлээн авснаа тэмдэглэлээ');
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
  'rc-hedit': async f => { const id = Number(f.dataset.id), h = RC.hs.find(x => x.id === id); if(!h) return;
    const v = { subject:f.subject.value.trim(), shift_date:f.shift_date.value || h.shift_date, due_date:f.due_date.value || null, done:f.done.value.trim() || null, info:f.info.value.trim() || null };
    if(!v.subject) return toast('Гарчиг бичнэ үү', 'bad');
    const btn = $('#rc-ed-save'); btn.disabled = true; btn.textContent = 'Хадгалж байна…';
    try{
      if(DEMO) Object.assign(h, v);
      else { const { data, error } = await sb.rpc('rc_edit_handover', { hid:id, p_subject:v.subject, p_shift:v.shift_date, p_due:v.due_date, p_done:v.done, p_info:v.info }); if(error) throw error; Object.assign(h, data); }
      let failed = [];
      if(RC.files.length) failed = await rcUploadAll(String(id), 'rc_attachments', 'handover_id', id, RC.atts, btn);
      RC.files = [];
      if(failed.length) toast('Зарим файл байршаагүй: ' + failed.join('; '), 'bad'); else toast('Handover шинэчлэгдлээ');
      if(!DEMO) await rcRefresh(true);
      ACT['rc-open']({ dataset:{ id:String(id) } }); render();
    } catch(e){ toast(e.message || String(e), 'bad'); btn.disabled = false; btn.textContent = 'Хадгалах'; } },
  'rc-new': f => rcSend(f),
  'rc-task': f => rcTaskSave(f),
  'rc-post': f => rcPostSave(f),
  'rc-cmt': f => rcCmtSave(f),
  'rc-banner': f => rcBannerSave(f),
  'rc-mem': async f => {
    if(!S.admin) return;
    const email = f.email.value.trim().toLowerCase();
    if(f.is_new.value && RC.members.some(m => m.email === email)) return toast('Энэ имэйл бүртгэлтэй байна', 'bad');
    const row = { email, full_name:f.full_name.value.trim(), dept:f.dept.value.trim() || null, roster:f.roster.value.trim().replace(/^roster\s*/i, '') || null,
      role:f.role.value, training_access:f.training_access.checked, active:f.active.checked, ...(f.is_new.value ? { added_by:rcEmail() } : {}),
      ...(RC.memExtra && f.position ? { position:f.position.value.trim() || null, photo:f.photo.value || null } : {}),
      ...(RC.memExtra && f.all_depts && 'all_depts' in (RC.members[0] || { all_depts:1 }) ? { all_depts:f.all_depts.checked } : {}) };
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

// Мөр нэмэх / засах (төлөв, текст)
async function rcItemSave(hid, id, patch){
  const ok = await run(async () => {
    if(DEMO){ if(id){ const it = RC.items.find(x => x.id === id); Object.assign(it, patch, { updated_by:RC.me?.full_name, updated_at:new Date().toISOString() }); }
      else { const seq = Math.max(0, ...rcItemsOf(hid).map(x => x.seq)) + 1; RC.items.push({ id:++RC.demoId, handover_id:hid, seq, status:'open', created_by:RC.me?.full_name, ...patch }); } return true; }
    const r = id ? await sb.from('rc_handover_items').update(patch).eq('id', id).select().single() : await sb.from('rc_handover_items').insert({ handover_id:hid, ...patch }).select().single();
    if(r.error) throw r.error;
    const i = RC.items.findIndex(x => x.id === r.data.id); if(i >= 0) RC.items[i] = r.data; else RC.items.push(r.data);
    const l = await sb.from('rc_handover_log').select('*').eq('handover_id', hid); if(!l.error) RC.hlog = [...RC.hlog.filter(x => x.handover_id !== hid), ...l.data];
    return true;
  }, id ? (patch.status ? RC_ITS[patch.status] : 'Засварлагдлаа') : 'Мөр нэмэгдлээ');
  const h = RC.hs.find(x => x.id === hid); if(h && $('#modal-root .m-body')) { $('#modal-root .m-body').innerHTML = rcDetailBody(h); rcFillUrls(); }
  if(S.module === 'shift' && (RC.view === 'items' || RC.view === 'home') && !$('#modal-root .m-body')) render();
  return ok;
}

// Мөрт зураг, файл нэмэх (хаах хүсэлтийн хавсралтыг хөндөхгүй)
async function rcItemUpload(iid, list){
  const it = RC.items.find(x => x.id === iid); if(!it) return;
  const keep = RC.files; RC.files = [];
  rcAddFiles(list); const chosen = RC.files;
  if(!chosen.length){ RC.files = keep; return; }
  RC.itUp = iid; const body = () => { const h = RC.hs.find(x => x.id === it.handover_id); if(h && $('#modal-root .m-body')){ $('#modal-root .m-body').innerHTML = rcDetailBody(h); rcFillUrls(); } };
  body();
  let failed = [];
  try{ failed = await rcUploadAll('i' + iid, 'rc_item_files', 'item_id', iid, RC.ifiles, null, { handover_id:it.handover_id }); }
  finally { RC.files = keep; RC.itUp = null; }
  if(!DEMO){ const l = await sb.from('rc_handover_log').select('*').eq('handover_id', it.handover_id); if(!l.error) RC.hlog = [...RC.hlog.filter(x => x.handover_id !== it.handover_id), ...l.data]; }
  else RC.hlog.push({ id:++RC.demoId, handover_id:it.handover_id, at:new Date().toISOString(), name:RC.me?.full_name, action:'item', note:`${rcCode(it)} файл нэмэв` });
  body();
  if(failed.length) rcFailed(failed, 'Мөр'); else toast(`${rcCode(it)}: ${chosen.length} файл нэмэгдлээ`);
}

/* ---------- оролт ---------- */
document.addEventListener('change', ev => {
  const t = ev.target;
  if('rcfiles' in t.dataset && t.files?.length){ rcAddFiles([...t.files]); t.value = ''; }
  if('rckind' in t.dataset){ const box = $('#rc-to'); if(box) box.innerHTML = rcToSelect(t.value, null, 'withme' in t.dataset); }
  if('rcsubjr' in t.dataset){ const sj = $('#rc-subj'); if(sj){ const base = sj.value.replace(/\s*—\s*Roster\s+\S+\s*$/i, '').trim() || 'Ээлж хүлээлцэх'; sj.value = base + ' — Roster ' + t.value; } }
  if('rcshift' in t.dataset && t.value){ const due = $('#rc-due'); if(due && due.dataset.rcdue === 'auto'){ const v = addDays(t.value, RC_DUE_DAYS); due.value = v < todayStr() ? todayStr() : v; } }
  if('rcdue' in t.dataset){ t.dataset.rcdue = 'manual'; const hh = $('#rc-due-h'); if(hh) hh.textContent = 'Гараар өөрчилсөн'; }
  if(t.name === 'to_value' && t.closest('.rc-ppw')){ const w = t.closest('.rc-ppw'); w.classList.add('picked'); const q = w.querySelector('[data-rcpp]'); if(q && q.value){ q.value = ''; w.querySelectorAll('.rc-pp-i').forEach(l => { l.hidden = false; }); } }
  if('rcmphoto' in t.dataset && t.files?.[0]){ const fl = t.files[0], f = t.closest('form');
    (async () => { try{ const bmp = await createImageBitmap(fl), sz = 240, side = Math.min(bmp.width, bmp.height), sx = (bmp.width - side) / 2, sy = Math.max(0, (bmp.height - side) * .2);
      const c = document.createElement('canvas'); c.width = c.height = sz; c.getContext('2d').drawImage(bmp, sx, sy, side, side, 0, 0, sz, sz);
      const url = c.toDataURL('image/jpeg', .85); f.photo.value = url; $('#rm-ph-prev').innerHTML = avatar({ id:1, full_name:'', photo_url:url }, 'lg'); }
      catch(e){ toast('Зургийг уншиж чадсангүй', 'bad'); } })(); }
  if('rcedfile' in t.dataset && t.files?.length){ RC.files.push(...t.files); t.value = ''; $('#rc-ed-files').innerHTML = rcEdChips(); }
  if('rcrdept' in t.dataset){ const box = t.parentElement; box.querySelectorAll('.rc-rp input').forEach(r => { r.value = t.value + '|' + r.dataset.r;
      const n = rcRosterN(t.value, r.dataset.r), mine = rcLc(RC.me?.roster) === rcLc(r.dataset.r) && rcLc(RC.me?.dept) === rcLc(t.value);
      r.parentElement.querySelector('[data-rcrn]').textContent = n + ' хүн' + (mine ? ' · миний ээлж' : ''); }); }
  if('rcaud' in t.dataset){ const box = $('#rc-aud'); if(box) box.innerHTML = t.value === 'all' ? '' : rcToSelect(t.value); }
  if(t.dataset.rch && ['kind','from','to'].includes(t.dataset.rch)) rcHistUpd(t);
  if(t.dataset.rcnewit && t.files?.length){ const n = t.dataset.rcnewit, keep = RC.files; RC.files = [...(RC.newIt[n] || [])];
    rcAddFiles([...t.files]); RC.newIt[n] = RC.files; RC.files = keep; const box = $('#rc-files'); if(box) box.innerHTML = rcFileChips();
    $('#rc-nif-' + n).innerHTML = rcNifChips(n); t.value = ''; }
  if(t.dataset.rcitfile && t.files?.length){ rcItemUpload(Number(t.dataset.rcitfile), [...t.files]); t.value = ''; }
  if(t.dataset.rcit){ const it = RC.items.find(x => x.id === Number(t.dataset.rcit)); if(it) rcItemSave(it.handover_id, it.id, { status:t.checked ? 'closed' : 'open' }); }
  if(t.dataset.rcits){ const it = RC.items.find(x => x.id === Number(t.dataset.rcits)); if(it && t.value !== it.status) rcItemSave(it.handover_id, it.id, { status:t.value }); }
});
document.addEventListener('input', ev => { if(ev.target.dataset?.rch === 'q') rcHistUpd(ev.target);
  if(ev.target.dataset && 'fbq' in ev.target.dataset){ const q = ev.target.value.trim().toLowerCase(); document.querySelectorAll('.fb-cts .fb-ct').forEach(b => { b.hidden = !!q && !b.dataset.q.includes(q); }); }
  if(ev.target.dataset && 'rccmt' in ev.target.dataset){ const t = ev.target; RC.cdraft[t.dataset.rccmt] = t.value; t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 160) + 'px'; }
  if(ev.target.dataset && 'rcitxt' in ev.target.dataset){ const st = ev.target.parentElement.querySelector('.rc-irow-st'); if(st) st.hidden = !ev.target.value.trim(); }
  if(ev.target.dataset && 'rcpp' in ev.target.dataset){ const q = rcLc(ev.target.value); ev.target.parentElement.querySelectorAll('.rc-pp-i').forEach(l => { l.hidden = !!q && !l.dataset.q.includes(q); }); } });
function rcHistUpd(t){ RC.hf[t.dataset.rch] = t.value; const l = rcHistItems(); const b = $('#rc-hlist'); if(b) b.innerHTML = rcHistHtml(l); const c = $('#rc-cnt'); if(c) c.textContent = `${l.length} бүртгэл`; }

// Сэтгэгдэл: Enter — илгээх, Shift+Enter — шинэ мөр; анхаарал хаана байгааг хадгална
document.addEventListener('keydown', ev => { const t = ev.target; if(t.dataset && 'rccmt' in t.dataset && ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing){ ev.preventDefault(); t.form?.requestSubmit(); } });
document.addEventListener('focusin', ev => { if(ev.target.dataset && 'rccmt' in ev.target.dataset) RC.cFocus = ev.target.dataset.rccmt; });
document.addEventListener('focusout', ev => { if(ev.target.dataset && 'rccmt' in ev.target.dataset) setTimeout(() => { if(!document.activeElement?.dataset || !('rccmt' in document.activeElement.dataset)) RC.cFocus = null; }, 0); });
// Утсан дээр «Таалагдлаа» товчийг удаан дарвал reaction сонгох цонх гарна
document.addEventListener('pointerdown', ev => { const b = ev.target.closest?.('.fb-rw > .fb-act, .fb-crw > .fb-clike'); if(!b || ev.pointerType === 'mouse') return;
  clearTimeout(RC._lp); RC._lp = setTimeout(() => { b.parentElement.classList.add('open'); RC._lpDone = true; navigator.vibrate?.(15); }, 420); });
['pointerup','pointercancel','pointermove'].forEach(e => document.addEventListener(e, ev => { if(e !== 'pointermove' || Math.abs(ev.movementX) + Math.abs(ev.movementY) > 6) clearTimeout(RC._lp); }));
document.addEventListener('click', ev => {
  if(RC._lpDone && ev.target.closest?.('.fb-rw > .fb-act, .fb-crw > .fb-clike')){ RC._lpDone = false; ev.preventDefault(); ev.stopImmediatePropagation(); return; }
  if(!ev.target.closest?.('.fb-rw, .fb-crw')) document.querySelectorAll('.fb-rw.open, .fb-crw.open').forEach(w => w.classList.remove('open'));
  if(!ev.target.closest?.('.fb-menu')) document.querySelectorAll('.fb-menu[open]').forEach(d => d.removeAttribute('open'));
}, true);
document.addEventListener('contextmenu', ev => { if(ev.target.closest?.('.fb-rw, .fb-crw')) ev.preventDefault(); });


// ===== Emoji сонгогч =====
const RC_EMOJI = '😀 😁 😂 🤣 😊 😍 🥰 😘 😎 🤩 🥳 😇 🙂 😉 😋 😜 🤔 🤗 😮 😢 😭 😡 😴 🙏 👍 👏 🙌 💪 🤝 👌 ✌️ 🔥 ❤️ 💯 ✨ 🎉 🎊 🎄 🎁 ☕ 🍰 🌟 ⭐ ⛄ ❄️ 🦺 👷 🚧 ✅ ❗ 📌 📷'.split(' ');
function rcInsertAt(t, txt){
  const a = t.selectionStart ?? t.value.length, b = t.selectionEnd ?? a;
  t.value = t.value.slice(0, a) + txt + t.value.slice(b); const p = a + txt.length;
  t.focus(); t.setSelectionRange(p, p); t.dispatchEvent(new Event('input', { bubbles:true }));
}
function rcFloat(el, anchor, below){
  document.body.appendChild(el); const r = anchor.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
  let x = Math.min(Math.max(8, r.right - w), innerWidth - w - 8), y = below ? r.bottom + 6 : r.top - h - 6; if(y < 8) y = r.bottom + 6; if(y + h > innerHeight - 8) y = Math.max(8, r.top - h - 6);
  el.style.left = x + 'px'; el.style.top = y + 'px';
}
function rcEmojiOpen(btn){
  rcEmojiClose(); const t = btn.closest('form')?.querySelector('textarea'); if(!t) return; RC.emoT = t;
  const el = document.createElement('div'); el.className = 'fb-emo'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Emoji');
  el.innerHTML = RC_EMOJI.map(e => `<button type="button" data-act="rc-emo-pick" data-e="${e}" aria-label="${e}">${e}</button>`).join('');
  rcFloat(el, btn, false); RC.emoEl = el;
}
function rcEmojiClose(){ RC.emoEl?.remove(); RC.emoEl = null; }
// ===== @ дурдах =====
function rcMentionsIn(text){
  const t = String(text || '');
  return [...new Set(RC.members.filter(m => m.active !== false && m.full_name && t.includes('@' + m.full_name)).map(m => rcLc(m.email)))].filter(e => e !== rcEmail()).slice(0, 20);
}
function rcMentionScan(t){
  const pos = t.selectionStart, before = t.value.slice(0, pos), m = before.match(/(^|[\s(])@([^\s@]{0,30})$/);
  if(!m){ rcMentionClose(); return; }
  const q = m[2].toLowerCase(), list = RC.members.filter(x => x.active !== false && x.full_name && rcLc(x.email) !== rcEmail() && (!q || x.full_name.toLowerCase().split(/\s+/).some(w => w.startsWith(q)) || x.full_name.toLowerCase().includes(q))).slice(0, 6);
  if(!list.length){ rcMentionClose(); return; }
  RC.at = { t, start:pos - m[2].length - 1, end:pos, list, i:0 };
  rcMentionDraw();
}
function rcMentionDraw(){
  const a = RC.at; if(!a) return;
  if(!RC.atEl){ RC.atEl = document.createElement('div'); RC.atEl.className = 'fb-atbox'; RC.atEl.setAttribute('role', 'listbox'); }
  RC.atEl.innerHTML = a.list.map((m, i) => `<button type="button" role="option" aria-selected="${i === a.i}" class="${i === a.i ? 'on' : ''}" data-act="rc-at-pick" data-i="${i}">${avatar(rcProf(m), 'sm')}<span><b>${esc(m.full_name)}</b><small>${esc(m.position || [m.dept, m.roster && 'Roster ' + m.roster].filter(Boolean).join(' · '))}</small></span></button>`).join('');
  rcFloat(RC.atEl, a.t, true);
}
function rcMentionClose(){ RC.atEl?.remove(); RC.atEl = null; RC.at = null; }
function rcMentionPick(i){
  const a = RC.at; if(!a) return; const m = a.list[i]; if(!m) return; const t = a.t;
  const ins = '@' + m.full_name + ' ';
  t.value = t.value.slice(0, a.start) + ins + t.value.slice(a.end); const p = a.start + ins.length;
  rcMentionClose(); t.focus(); t.setSelectionRange(p, p); t.dispatchEvent(new Event('input', { bubbles:true }));
}
document.addEventListener('input', ev => { const t = ev.target; if(t.matches?.('textarea[data-mention]')) rcMentionScan(t); });
document.addEventListener('change', ev => { const t = ev.target; if(!t.dataset || !('rccimg' in t.dataset)) return;
  const f = t.files?.[0], id = Number(t.dataset.rccimg); if(!f) return;
  if(!/^image\//.test(f.type)) return toast('Зөвхөн зураг оруулна уу', 'bad');
  if(f.size > 25 * 1048576) return toast('Зураг 25 MB-аас их байна', 'bad');
  const ta = document.querySelector(`[data-rccmt="${id}"]`); if(ta) RC.cdraft[id] = ta.value;
  (RC.cimg ||= {})[id] = f; rcSocRerender(id); RC.cFocus = String(id); document.querySelector(`[data-rccmt="${id}"]`)?.focus(); });
document.addEventListener('keydown', ev => {
  const a = RC.at; if(!a || ev.target !== a.t) return;
  if(ev.key === 'ArrowDown' || ev.key === 'ArrowUp'){ ev.preventDefault(); ev.stopImmediatePropagation(); a.i = (a.i + (ev.key === 'ArrowDown' ? 1 : -1) + a.list.length) % a.list.length; rcMentionDraw(); }
  else if(ev.key === 'Enter' || ev.key === 'Tab'){ ev.preventDefault(); ev.stopImmediatePropagation(); rcMentionPick(a.i); }
  else if(ev.key === 'Escape'){ ev.preventDefault(); ev.stopImmediatePropagation(); rcMentionClose(); }
}, true);
document.addEventListener('click', ev => {
  if(RC.emoEl && !ev.target.closest?.('.fb-emo, [data-act="rc-emoji"]')) rcEmojiClose();
  if(RC.atEl && !ev.target.closest?.('.fb-atbox') && ev.target !== RC.at?.t) rcMentionClose();
}, true);
addEventListener('scroll', () => { rcEmojiClose(); if(RC.at) rcMentionDraw(); }, { passive:true });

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
    { id:3, created_at:d(7), shift_date:todayStr(), from_email:'temuulen@premiumconcrete.mn', from_name:'Г.Тэмүүлэн', from_dept:'BP', from_roster:'A', to_kind:'roster', to_value:'B', to_dept:'BP', to_label:'BP · Roster B', status:'open', due_date:addDays(todayStr(), -1), subject:'Ээлж хүлээлцэх — Roster A', done:'Ажлын талбайн үзлэг дууссан.\nСилос №2-ын түвшин шалгасан.', pending:'Хамгаалалтын хашлагын сайжруулалтыг үргэлжлүүлэх.', info:'Засварын талбайд түр тусгаарлалт хийсэн. Түлхүүр хяналтын самбарт.' },
    { id:2, created_at:d(6, 0), shift_date:todayStr(), from_email:'enkhjin@premiumconcrete.mn', from_name:'О.Энхжин', from_dept:'MT', from_roster:'A', to_kind:'dept', to_value:'BP', to_dept:null, to_label:'BP алба', status:'open', due_date:addDays(todayStr(), 2), subject:'Насос №3 засвар', done:'Битүүмжлэл сольсон.', pending:'Туршилтын ажиллагааг 2 цаг хянах.', info:'Даралт 4 бар-аас хэтрэхгүй байх.' },
    { id:1, created_at:d(19, 1), shift_date:addDays(todayStr(), -1), from_email:'demo@premiumconcrete.mn', from_name:'Б.Бат', from_dept:'BP', from_roster:'B', to_kind:'roster', to_value:'C', to_dept:'BP', to_label:'BP · Roster C', status:'review', due_date:todayStr(), closed_by:'Д.Сараа', closed_at:new Date().toISOString(), close_note:'Бараа хүлээн авлаа', subject:'Ээлж хүлээлцэх — Roster B', done:'Агуулахын тооллого дууссан.', pending:'Бараа хүлээн авалт — 2 машин.', info:'Хаалга №2 гацдаг.' }
  ];
  RC.atts = [{ id:11, handover_id:3, path:'3/demo.pdf', name:'uzleg_hudas.pdf', size:320000, mime:'application/pdf', created_at:d(7) }];
  RC.urls['3/demo.pdf'] = { url:URL.createObjectURL(new Blob(['Демо файл'], { type:'text/plain' })), exp:Infinity };
  RC.tasks = [
    { id:31, created_at:d(8), from_email:'bold@premiumconcrete.mn', from_name:'Н.Болд', from_dept:'BP', from_roster:null, to_kind:'person', to_value:'demo@premiumconcrete.mn', to_label:'Б.Бат', title:'Хамгаалалтын хашлагыг шалгаж, зургийг хавсаргах', details:'Засварын талбайн хашлага бүрэн эсэхийг шалгана.', due_date:todayStr(), priority:'high', status:'new', handover_id:3 },
    { id:32, created_at:d(9, 2), from_email:'demo@premiumconcrete.mn', from_name:'Б.Бат', from_dept:'BP', from_roster:'B', to_kind:'roster', to_value:'C', to_dept:'BP', to_label:'BP · Roster C', title:'Агуулахын хаалга №2-ыг засуулах хүсэлт өгөх', details:null, due_date:addDays(todayStr(), 3), priority:'normal', status:'doing', handover_id:null },
    { id:33, created_at:d(10, 4), from_email:'bold@premiumconcrete.mn', from_name:'Н.Болд', from_dept:'BP', from_roster:null, to_kind:'dept', to_value:'BP', to_label:'BP алба', title:'Сарын ХАБ-ын хурлын тэмдэглэл бөглөх', details:null, due_date:addDays(todayStr(), -1), priority:'normal', status:'done', done_by:'Г.Тэмүүлэн', handover_id:null }];
  RC.tlog = [{ id:41, task_id:32, at:d(12, 1), email:'saraa@premiumconcrete.mn', name:'Д.Сараа', status:'doing', note:'Засварын багт мэдэгдсэн' },
    { id:42, task_id:33, at:d(15, 3), email:'temuulen@premiumconcrete.mn', name:'Г.Тэмүүлэн', status:'done', note:null }];
  RC.posts = [
    { id:51, created_at:d(9, 1), author_email:'bold@premiumconcrete.mn', author_name:'Н.Болд', author_dept:'BP', aud_kind:'all', aud_label:'Бүх хэрэглэгч', title:'Засварын талбайд нэвтрэх журам шинэчлэгдлээ', body:'Даваа гарагаас эхлэн засварын талбайд нэвтрэхдээ тусгаарлалтын хуудсаа ээлжийн ахлагчаар баталгаажуулна.\nХавсралтыг уншина уу.', pinned:true, archived:false },
    { id:52, created_at:d(14, 2), author_email:'saraa@premiumconcrete.mn', author_name:'Д.Сараа', author_dept:'BP', author_roster:'C', aud_kind:'dept', aud_value:'BP', aud_label:'BP алба', title:'Өвлийн хувцас олголт', body:'Roster B, C — Баасан гарагт агуулахаас авна.', pinned:false, archived:false }];
  RC.reacts = [{ post_id:51, email:'saraa@premiumconcrete.mn', name:'Д.Сараа', kind:'like', created_at:d(10) }, { post_id:51, email:'temuulen@premiumconcrete.mn', name:'Г.Тэмүүлэн', kind:'love', created_at:d(11) }, { post_id:52, email:'bold@premiumconcrete.mn', name:'Н.Болд', kind:'haha', created_at:d(15) }];
  RC.cmts = [{ id:81, post_id:51, author_email:'saraa@premiumconcrete.mn', author_name:'Д.Сараа', body:'Ойлголоо, баярлалаа!', created_at:d(10, 1) }, { id:82, post_id:51, author_email:'temuulen@premiumconcrete.mn', author_name:'Г.Тэмүүлэн', body:'Хуудсыг хаанаас авах вэ?', created_at:d(11, 1) }, { id:83, post_id:51, author_email:'bold@premiumconcrete.mn', author_name:'Н.Болд', body:'Ээлжийн ахлагчаас авна.', created_at:d(12, 1) }];
  RC.social = true;
  RC.pfiles = [{ id:61, post_id:51, path:'p51/journal.pdf', name:'nevtreh_juram_v2.pdf', size:540000, mime:'application/pdf', created_at:d(9, 1) }];
  RC.urls['p51/journal.pdf'] = { url:URL.createObjectURL(new Blob(['Демо журам'], { type:'text/plain' })), exp:Infinity };
  RC.items = [{ id:71, handover_id:3, seq:1, text:'Сургалт захиалах', status:'open' }, { id:72, handover_id:3, seq:2, text:'Ажлын байр үзлэг хийх', status:'closed', updated_by:'Б.Бат', updated_at:d(8) }, { id:73, handover_id:3, seq:3, text:'Химийн бодис бүртгүүлэх', status:'open' }];
  RC.acks = [{ id:21, handover_id:1, email:'saraa@premiumconcrete.mn', name:'Д.Сараа', note:'Ойлголоо', acked_at:d(19, 1) }];
}
