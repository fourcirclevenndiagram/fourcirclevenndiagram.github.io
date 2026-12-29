// Shared navigation for JJMarblocity's standalone works.
(() => {
  'use strict';
  const work = document.currentScript?.dataset.work;
  if (!work || window.top !== window.self || document.getElementById('jj-lab-nav')) return;
  const key = name => 'jjlab:v2:' + name;
  function read(name, fallback, session = false) {
    try { return JSON.parse((session ? sessionStorage : localStorage).getItem(key(name))) ?? fallback; }
    catch { return fallback; }
  }
  function save(name, value, session = false) {
    try { (session ? sessionStorage : localStorage).setItem(key(name), JSON.stringify(value)); return true; }
    catch { return false; }
  }
  const ids = name => {
    const a = read(name, []);
    return Array.isArray(a) ? a.filter(x => typeof x === 'string') : [];
  };
  function listURL(s) {
    if (!s) return '';
    try {
      const u = new URL(s, location.origin);
      if (u.origin === location.origin && /^\/(?:(?:index|all|series|favorites|games|aquarium|learning|chess|temp|legacy|plans|piano)\.html)?$/.test(u.pathname)) return u.pathname + u.search;
    } catch {}
    return '';
  }
  const referrer = listURL(document.referrer);
  const pending = read('launch', null, true);
  const local = document.referrer.startsWith(location.origin + '/');
  const entry = local && pending?.id === work && listURL(pending.from) ? pending : null;
  const from = listURL(entry?.from) || referrer || '/';
  function goBack() {
    if (entry) save('restore', entry, true);
    const nav = window.navigation;
    const prior = nav?.entries?.().find(e => e.index === nav.currentEntry?.index - 1);
    if (history.length > 1 && (prior ? listURL(prior.url) === from : referrer && referrer === from)) history.back();
    else location.replace(from);
  }
  const host = document.createElement('div');
  host.id = 'jj-lab-nav';
  host.lang = 'ko';
  const root = host.attachShadow({mode:'open'});
  const icons = {
    lab:'<path d="M9 3h6m-5 0v6l-6 9a2 2 0 0 0 1.7 3h12.6a2 2 0 0 0 1.7-3l-6-9V3M7.5 13.5q2-1.1 4.5 0t4.5 0"/><path stroke="#7ff5f3" d="M19 5h3m-1.5-1.5v3M9.7 17.5h.1m4.2-.5h.1"/>',
    back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    home:'<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-5v-7h-4v7H5a2 2 0 0 1-2-2z"/>',
    random:'<g transform="rotate(-12 12 12)"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path stroke-width="3" d="M8 8h.01M12 12h.01M16 16h.01"/></g>',
    heart:'<path d="M20 5.6a5.6 5.6 0 0 0-8 .25 5.6 5.6 0 0 0-8-.25C-1.4 11 6 16.3 12 21c6-4.7 13.4-10 8-15.4Z"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>'
  };
  const icon = id => '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg>';
  root.innerHTML = `
    <style>
      :host{all:initial!important;display:block!important;position:fixed!important;inset:0 auto auto 0!important;
        margin:0!important;padding:0!important;width:0!important;height:0!important;overflow:visible!important;
        border:0!important;background:none!important;pointer-events:none!important;z-index:2147483647!important;
        opacity:1!important;transform:none!important;visibility:visible!important;direction:ltr!important}
      :host::backdrop{background:transparent;pointer-events:none}
      *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
      [hidden]{display:none!important}
      #dock{position:absolute;font:600 14px/1.3 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;
        color:#faf8ff;letter-spacing:-.02em;text-align:left;user-select:none;-webkit-user-select:none;
        -webkit-touch-callout:none;pointer-events:none;color-scheme:dark;isolation:isolate}
      #insets{position:absolute;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}
      button{display:flex;align-items:center;justify-content:center;margin:0;padding:0;border:0;
        background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;pointer-events:auto;touch-action:manipulation}
      button:focus-visible{outline:3px solid #b9faff;outline-offset:1px}
      button svg{flex:none;pointer-events:none}
      #toggle{width:46px;height:46px;touch-action:none;border-radius:16px;background:linear-gradient(145deg,#9164ff,#5b28c8);
        box-shadow:inset 0 1px 0 #ffffff50,0 3px 12px #0e061e60,0 0 0 1px #251c493b;
        border:1px solid #e4d4ff9c;color:white;opacity:.94;cursor:grab;transition:opacity .22s,background .16s}
      #toggle svg{width:26px;height:26px}
      #toggle.dim{opacity:.42}
      #toggle:focus-visible,#toggle:active,#toggle[aria-expanded=true]{opacity:1}
      #toggle:active{cursor:grabbing}
      #toggle[aria-expanded=true]{background:#31244e}
      #panel{position:absolute;width:196px;padding:7px;border-radius:19px;pointer-events:auto;
        border:1px solid #ffffff26;background:linear-gradient(145deg,#261f39,#151420 72%);
        box-shadow:0 10px 30px #08031155,0 2px 7px #08031155;overflow:auto;overscroll-behavior:contain;touch-action:pan-y}
      header{display:flex;align-items:center;gap:7px;margin:2px 6px 4px;padding:6px 4px 10px;border-bottom:1px solid #ffffff19;
        font-size:13px;color:#c9afff;font-weight:750}
      header svg{width:18px;height:18px}
      .row{width:100%;gap:12px;justify-content:flex-start;padding:0 12px;min-height:44px;border-radius:11px;font-size:15px}
      .row svg{color:#c6b0ff;width:20px;height:20px}
      .row:active,.row:focus-visible{background:#ffffff19}
      #favorite[aria-pressed=true]{color:#ffb0d1;background:#ff7cb510}
      #favorite[aria-pressed=true] svg{fill:#ff82ae;color:#ff82ae}
      #notice{display:block;margin:4px 6px 3px;color:#b9ebef;font-size:12px;font-weight:550;line-height:1.5;word-break:keep-all}
      #notice:empty{display:none}
      @media(hover:hover){#toggle:hover{opacity:1}.row:hover{background:#ffffff12}}
      @media(prefers-reduced-motion:reduce){#toggle{transition:none}}
    </style>
    <div id="insets"></div>
    <div id="dock">
      <button type="button" id="toggle" aria-controls="panel" aria-expanded="false" aria-label="실험실 메뉴 열기" title="실험실 메뉴 · 끌어서 이동">${icon('lab')}</button>
      <nav id="panel" aria-label="실험실 메뉴" hidden>
        <header>${icon('lab')}실험실</header>
        <button class="row" type="button" id="back">${icon('back')}뒤로가기</button>
        <button class="row" type="button" id="home">${icon('home')}홈으로</button>
        <button class="row" type="button" id="random">${icon('random')}랜덤 작품</button>
        <button class="row" type="button" id="favorite" aria-pressed="false">${icon('heart')}<span>찜하기</span></button>
        <span role="status" id="notice"></span>
      </nav>
    </div>`;
  const $ = id => root.getElementById(id);
  const dock = $('dock'), panel = $('panel'), toggle = $('toggle'), favorite = $('favorite');
  const viewport = window.visualViewport;
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  let pos = read('position', null);
  if (!Number.isFinite(pos?.x) || !Number.isFinite(pos?.y)) pos = {x:1, y:document.body?.hasAttribute('data-lab-nav-top') ? 0 : .68};
  let timer, drag = null, dragged = false;
  function bounds() {
    const pads = getComputedStyle($('insets'));
    const x = viewport?.offsetLeft || 0, y = viewport?.offsetTop || 0;
    const left = x + 10 + parseFloat(pads.paddingLeft), top = y + 10 + parseFloat(pads.paddingTop);
    const right = x + (viewport?.width || innerWidth) - 10 - parseFloat(pads.paddingRight);
    const bottom = y + (viewport?.height || innerHeight) - 10 - parseFloat(pads.paddingBottom);
    return {left,top,right,bottom,w:Math.max(0,right-left-46),h:Math.max(0,bottom-top-46)};
  }
  function place(b = bounds()) {
    const x = Math.round(b.left + b.w * clamp(pos.x,0,1)), y = Math.round(b.top + b.h * clamp(pos.y,0,1));
    dock.style.left = x+'px';
    dock.style.top = y+'px';
    if (panel.hidden) return;
    const width = Math.min(196,b.right-b.left);
    panel.style.width=width+'px';
    const above=y-b.top-8, below=b.bottom-y-54;
    const room=Math.max(above,below);
    const aside=room<234 && Math.max(b.right-x-54,x-b.left-8)>=width;
    panel.style.maxHeight=(aside ? b.bottom-b.top : Math.max(60,room))+'px';
    const height=panel.offsetHeight;
    const px=aside ? (x-b.left-8>=width ? x-width-8 : x+54) : clamp(x+(46-width)/2,b.left,b.right-width);
    const py=aside ? clamp(y+23-height/2,b.top,b.bottom-height) : (above>=below ? y-height-8 : y+54);
    panel.style.left=(px-x)+'px';
    panel.style.top=(py-y)+'px';
  }
  function wake() {
    clearTimeout(timer);
    toggle.classList.remove('dim');
    if (panel.hidden && !drag) timer=setTimeout(()=>toggle.classList.add('dim'),5000);
  }
  function syncHeart() {
    const liked=ids('favorites').includes(work);
    favorite.setAttribute('aria-pressed',String(liked));
    favorite.querySelector('span').textContent=liked?'찜 해제':'찜하기';
  }
  function notice(text) { $('notice').textContent=text; place(); }
  function openMenu(open) {
    panel.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'실험실 메뉴 접기':'실험실 메뉴 열기');
    toggle.title=open?'메뉴 접기':'실험실 메뉴 · 끌어서 이동';
    toggle.innerHTML=icon(open?'close':'lab');
    $('notice').textContent='';
    if (open) {
      syncHeart();
      panel.scrollTop=0;
      catalog().catch(()=>{});
    }
    place(); wake();
  }
  let loading;
  function catalog() {
    if (Array.isArray(window.JJ_CATALOG?.items)) return Promise.resolve(window.JJ_CATALOG.items);
    if (!loading) loading=new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src='/catalog.js';
      const finish=()=>{
        tag.remove(); loading=null;
        const items=window.JJ_CATALOG?.items;
        if (Array.isArray(items)) resolve(items); else reject(new Error('catalog'));
      };
      tag.onload=tag.onerror=finish;
      document.head.append(tag);
    });
    return loading;
  }
  $('back').onclick=goBack;
  $('home').onclick=()=>location.assign('/');
  $('random').onclick=async()=>{
    if ($('random').disabled) return;
    $('random').disabled=true;
    try {
      const options=(await catalog()).filter(i=>i.id!==work && !i.disabled && i.href && new URL(i.href,location.origin).origin===location.origin);
      const next=options[Math.floor(Math.random()*options.length)];
      if (!next) throw new Error('empty');
      save('recent',[next.id,...ids('recent').filter(v=>v!==next.id)].slice(0,12));
      save('launch',{...entry,id:next.id,from},true);
      location.replace(new URL(next.href,location.origin).href);
    } catch { notice('작품 목록을 불러오지 못했어요. 다시 눌러 주세요.'); }
    finally { $('random').disabled=false; }
  };
  favorite.onclick=()=>{
    const list=ids('favorites'), liked=list.includes(work);
    if (!save('favorites',liked ? list.filter(x=>x!==work) : [work,...list])) return notice('브라우저에서 저장을 허용해 주세요.');
    syncHeart();
    notice(liked?'찜한 작품에서 뺐어요.':'찜한 작품에 담았어요.');
  };
  // Keep gestures from reaching document-level work controls.
  for (const name of ['pointerdown','pointermove','pointerup','pointercancel','mousedown','mousemove','mouseup','click','dblclick','contextmenu','touchstart','touchmove','touchend','touchcancel','keyup','keydown','keypress','wheel']) {
    root.addEventListener(name,e=>e.stopPropagation());
  }
  toggle.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0) return;
    const r=toggle.getBoundingClientRect();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};
    dragged=false;
    toggle.setPointerCapture(e.pointerId);
    wake();
  });
  toggle.addEventListener('pointermove',e=>{
    if (!drag || drag.id!==e.pointerId) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if (!dragged && Math.hypot(dx,dy)<6) return;
    dragged=true;
    const b=bounds();
    pos={x:clamp((drag.left+dx-b.left)/(b.w||1),0,1),y:clamp((drag.top+dy-b.top)/(b.h||1),0,1)};
    place(b);
  });
  const release=e=>{
    if (!drag || e.pointerId!==drag.id) return;
    drag=null;
    if (dragged) save('position',pos);
    wake();
  };
  for (const ev of ['pointerup','pointercancel','lostpointercapture']) toggle.addEventListener(ev,release);
  toggle.addEventListener('click',e=>{
    if (dragged && e.detail!==0) {dragged=false;return;}
    const opening=panel.hidden;
    openMenu(opening);
    if (e.detail===0 && opening) $('back').focus({preventScroll:true});
    else if (e.detail!==0) toggle.blur();
  });
  root.addEventListener('keydown',e=>{
    if (e.key==='Escape' && !panel.hidden) {e.preventDefault();openMenu(false);toggle.focus({preventScroll:true});}
  });
  document.addEventListener('pointerdown',e=>{
    if (!panel.hidden && !e.composedPath().includes(host)) openMenu(false);
  },true);
  document.addEventListener('focusin',e=>{if (!panel.hidden && e.target!==host) openMenu(false);});
  toggle.addEventListener('pointerenter',wake);
  window.addEventListener('storage',e=>{if(e.key===key('favorites'))syncHeart();});
  function mount() {
    const fs=document.fullscreenElement || document.webkitFullscreenElement;
    const parent=fs && !/^(CANVAS|VIDEO|IFRAME|IMG)$/.test(fs.tagName) ? fs : document.documentElement;
    if (host.parentNode!==parent) parent.append(host);
    if (fs && host.showPopover) {
      try {host.setAttribute('popover','manual');if(!host.matches(':popover-open'))host.showPopover();} catch {}
    } else host.removeAttribute('popover');
    openMenu(false);
  }
  for (const event of ['fullscreenchange','webkitfullscreenchange']) document.addEventListener(event,mount);
  const layout=()=>place();
  window.addEventListener('resize',layout);
  viewport?.addEventListener('resize',layout);
  viewport?.addEventListener('scroll',layout);
  window.addEventListener('pageshow',e=>{if(e.persisted)mount();});
  mount();
})();
