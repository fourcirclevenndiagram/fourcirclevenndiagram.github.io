(() => {
'use strict';
if (!window.JJ_CATALOG) return;
const {cats,origin,items,feature,picks,seriesInfo} = window.JJ_CATALOG;
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const main = $('#view'), query = $('#q'), form = $('#finder');
const names = {index:'홈', all:'전체 작품', ...cats, series:'시리즈', favorites:'찜한 작품'};
const ids = new Map(items.map(i => [i.id,i]));
const series = [...new Set(items.filter(i=>i.series).map(i=>i.series))];
const seriesList = series.slice().sort((a,b)=>items.filter(i=>i.series===b).length-items.filter(i=>i.series===a).length);
const available = items.filter(i=>!i.disabled);
const h = value => String(value ?? '').replace(/[&<>"]/g, s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));
const slug = () => (location.pathname.split('/').pop() || 'index').replace(/\.html$/,'');
const path = (page,args={}) => {
 const p = new URLSearchParams();
 Object.entries(args).forEach(([key,v]) => { if(v) p.set(key, v) });
 return page+'.html'+(p.size?'?'+p:'');
};
const icons = {
 search:'<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5 5"/>',
 dice:'<rect x="3.5" y="3.5" width="17" height="17" rx="4" transform="rotate(-12 12 12)"/><g fill="currentColor" stroke="none"><circle cx="7.6" cy="9" r="1.45"/><circle cx="12" cy="12" r="1.45"/><circle cx="16.4" cy="15" r="1.45"/></g>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 heart:'<path d="M20.8 5.7a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8l8.8 8 8.8-8a5.5 5.5 0 0 0 0-7.8Z"/>',
 play:'<path fill="currentColor" stroke="none" d="M5 4.2C5 2.6 6.5 2 7.7 2.8l13.1 7.7c1.2.8 1.2 2.2 0 3L7.7 21.2C6.5 22 5 21.4 5 19.8Z"/>',
 left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 activity:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
 layers:'<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 grid:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
 sort:'<path d="M3 6h18M3 12h13M3 18h8"/>'
};
const icon = key => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[key]+'</svg>';
const pixel = name => '<img alt="" class="pixel" src="assets/'+name+'.png">';
all('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon));
$('#market').href=origin+'market.html';
$('#collectionSize').textContent='전체 작품 '+items.length+'개';
const storageKey = k => 'jjlab:v2:'+k;
function recover(k){
 try{
  const a=JSON.parse(localStorage.getItem(storageKey(k)));
  return Array.isArray(a)?a.filter(id=>ids.has(id)&&!ids.get(id).disabled):[];
 }catch{return []}
}
const favorites=new Set(recover('favorites'));
let recent=recover('recent');
let tid;
function announce(message){
 const out=$('#notice');
 out.textContent=message;
 out.classList.add('show');
 clearTimeout(tid);
 tid=setTimeout(()=>out.classList.remove('show'),1800);
}
function save(key,data){
 try{ localStorage.setItem(storageKey(key),JSON.stringify(data));return true; }
 catch{return false}
}
function remember(id){
 try {
  const rails=Object.fromEntries(all('.rail').map(r=>[r.id,r.scrollLeft]));
  sessionStorage.setItem(storageKey('launch'),JSON.stringify({
   id,from:location.pathname+location.search,y:window.scrollY,hero:heroIndex,rails
  }));
 }catch{}
 recent=[id,...recent.filter(v=>v!==id)].slice(0,12);
 save('recent',recent);
}
function mark(item,hero=false){
 const on=favorites.has(item.id);
 return '<button class="like'+(hero?' big':'')+'" type="button" data-like="'+item.id+'" aria-pressed="'+on+'" aria-label="'+h(item.title)+' 찜하기" title="찜하기">'+icon('heart')+'</button>';
}
const url = item => new URL(item.href,origin).href;
const cover = item => 'assets/thumbs/'+item.id+'.webp';
function workDates({added,updated}){
 const row=(label,date,kind)=>date?'<div class="'+kind+'"><dt>'+label+'</dt><dd><time datetime="'+h(date)+'">'+h(date.replaceAll('-','.'))+'</time></dd></div>':'';
 return added||updated?'<dl class="work-dates">'+row('신규 등록',added,'added')+row('최근 업데이트',updated,'updated')+'</dl>':'';
}
function difficulty(item) {
 if(item.cat!=='piano')return '';
 const level=Number.isFinite(item.difficulty)?item.difficulty:'미정';
 const end=Number.isFinite(item.difficultyMax)&&item.difficultyMax>level?'–'+item.difficultyMax:'';
 return '<span class="difficulty">난이도 <b>'+level+end+'</b></span>';
}
function pianoGuide(){
 return '<aside class="piano-guide" aria-label="피아노 난이도 기준"><strong>난이도 기준</strong>'+
 window.JJ_CATALOG.pianoScale.map(ref=>'<span><b>'+h(ref.difficulty)+'</b>'+h(ref.title)+'</span>').join('')+'</aside>';
}
function card(item,compact=false,dates=false,pianoList=false){
 const title=h(item.title), k=item.cat;
 const badge='<span class="kind '+k+'">'+h(cats[k])+'</span>';
 const img=item.disabled?'<div class="no-thumb">'+icon('lock')+' 파일 준비 중</div>':'<img width="600" height="375" loading="lazy" src="'+cover(item)+'" alt="">';
 const practice=pianoList && !item.disabled;
 const action=practice?'<span class="practice-link">'+difficulty(item)+'<span>연습실 열기'+icon('right')+'</span></span>':'';
 const links=item.disabled?'div':'a href="'+h(url(item))+'" data-launch="'+item.id+'"';
 return '<article class="work '+(compact?'compact ':'')+(item.disabled?'disabled':'')+'"><'+links+' class="work-link"><div class="thumb">'+img+(practice?'':difficulty(item))+(item.disabled?'':'<span class="play">'+icon('play')+'</span>')+'</div><div class="copy"><div class="meta">'+badge+'<span class="genre">'+h(item.group)+'</span></div><h3>'+title+'</h3>'+(dates?workDates(item):'')+(compact?'':'<p>'+h(item.desc)+'</p>')+'</div>'+action+'</'+(item.disabled?'div':'a')+'>'+(item.disabled?'':mark(item))+'</article>';
}
function byTime(list,mode='updated'){
 // ISO dates and 24-hour times in Korea. Keep catalog order for exact ties.
 const stamp=i=>mode!=='added' && i.updated
  ? i.updated+'T'+(i.updatedTime||'')
  : i.added ? i.added+'T'+(i.addedTime||'') : '';
 return list.slice().sort((a,b)=>stamp(b).localeCompare(stamp(a)));
}
let heroIndex=0;
function showcase(){
 const f=feature[heroIndex], x=ids.get(f.id), heading=f.heading||x.title;
 return '<div class="art art-'+heroIndex+'"><img fetchpriority="high" src="assets/'+f.cover+'.webp" alt=""></div>'+
 '<div class="hero-copy" aria-live="polite"><div class="kicker">'+pixel('star')+'<span>JJ’s PICK</span><i></i>'+cats[x.cat]+'</div>'+
 '<h1 class="'+(heading.length>5?'long':'')+'">'+h(heading)+'</h1><p>'+h(f.desc)+'</p><div class="actions"><a class="launch" data-launch="'+x.id+'" href="'+h(url(x))+'">'+icon('play')+(x.cat==='games'?'플레이하기':'바로 보기')+difficulty(x)+'</a>'+mark(x,true)+'</div></div>'+
 '<div class="dots">'+feature.map((slide,i)=>'<button type="button" aria-label="'+h(ids.get(slide.id).title)+' 배너" data-slide="'+i+'" aria-pressed="'+(i===heroIndex)+'"></button>').join('')+'</div>'+
 '<div class="hero-nav"><button data-shift="-1" aria-label="이전 추천 작품">'+icon('left')+'</button><button data-shift="1" aria-label="다음 추천 작품">'+icon('right')+'</button></div>';
}
function moveSlide(step,source){
 const el=$('#hero'); if(!el)return;
 heroIndex=(step+feature.length)%feature.length;
 el.innerHTML=showcase();
 if(source)el.querySelector(source)?.focus({preventScroll:true});
}
const catKeys=Object.keys(cats);
function categories(){
 return '<nav aria-label="카테고리" class="cats">'+catKeys.map(cat=>{
  const count=items.filter(i=>i.cat===cat).length;
  return '<a class="'+cat+'" href="'+path(cat)+'">'+pixel(cat)+'<strong>'+cats[cat]+'</strong><span>'+count+'</span></a>';
 }).join('')+'</nav>';
}
function sectionTitle(title,lead,extra=''){
 return '<div class="section-heading"><h2>'+lead+h(title)+'</h2>'+extra+'</div>';
}
function rail(title,lead,list,key,dates=false){
 return '<section class="rail-section">'+sectionTitle(title,lead,'<div class="rail-actions"><button aria-label="'+title+' 이전" data-rail="'+key+'" data-d="-1">'+icon('left')+'</button><button aria-label="'+title+' 다음" data-rail="'+key+'" data-d="1">'+icon('right')+'</button></div>')+'<div class="rail" id="'+key+'" tabindex="0" aria-label="'+title+'">'+list.map(i=>card(i,true,dates)).join('')+'</div></section>';
}
const sectionLink=(link,label='전체 보기')=>'<a class="more" href="'+link+'">'+label+icon('right')+'</a>';
function seriesCard(name){
 const s=items.filter(i=>i.series===name);
 return '<a class="series-card" href="'+h(path('series',{name}))+'"><div class="pile">'+s.filter(i=>!i.disabled).slice(0,3).map(i=>'<img src="'+cover(i)+'" alt="" loading="lazy">').join('')+'</div><div><span class="counter">'+s.length+'개 작품</span><h3>'+h(name)+'</h3><p>'+h(seriesInfo[name]||'')+'</p></div></a>';
}
function home(){
 const latest=byTime(available).slice(0,8);
 main.innerHTML='<section id="hero" aria-label="대표작 전시" aria-roledescription="캐러셀">'+showcase()+'</section>'+categories()+
 rail('추천 작품',pixel('bolt'),picks.map(id=>ids.get(id)),'picks')+
 (recent.length?rail('최근 본 작품',icon('clock'),recent.map(id=>ids.get(id)),'history'):'')+
 '<section>'+sectionTitle('최근 업데이트',icon('clock'),sectionLink('all.html'))+'<div class="grid">'+latest.map(i=>card(i,true,true)).join('')+'</div></section>'+
 '<section>'+sectionTitle('시리즈 모아보기',icon('layers'),sectionLink('series.html'))+'<div class="series-grid">'+seriesList.slice(0,3).map(seriesCard).join('')+'</div></section>';
 all('.rail').forEach(r=>r.addEventListener('scroll',()=>syncRail(r),{passive:true}));
 requestAnimationFrame(syncRails);
}
function syncRail(r){
 const free=r.scrollWidth-r.clientWidth;
 const b=r.closest('section').querySelector('.rail-actions');
 b.hidden=free<2;b.firstElementChild.disabled=r.scrollLeft<2;
 b.lastElementChild.disabled=r.scrollLeft>=free-2;
}
function syncRails(){all('.rail').forEach(syncRail)}
addEventListener('resize',syncRails);
const params=()=>new URLSearchParams(location.search);
const normalized=v=>String(v).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const searchable=new Map(items.map(x=>[x.id,[x.title,cats[x.cat],x.group,x.desc,x.series||'',...x.tags,x.href.replace(/\.html$/,'')].map(normalized)]));
function listing(){
 const page=slug(), p=params(), txt=p.get('q')||'',sort=p.get('sort')||'updated';
 let name=p.get('name'),cat=catKeys.includes(page)?page:p.get('cat'),group=p.get('group');
 if(!catKeys.includes(cat))cat='';
 const isSeries=page==='series', isFav=page==='favorites';
 if(isSeries && !series.includes(name)){
  main.innerHTML='<section class="browse"><h1>시리즈 <span>'+series.length+'</span></h1><div class="series-grid">'+seriesList.map(seriesCard).join('')+'</div></section>';
  return;
 }
 let list=isSeries?items.filter(i=>i.series===name):isFav?[...favorites].reverse().map(id=>ids.get(id)):items;
 const match=txt.trim().split(/\s+/).map(normalized).filter(Boolean);
 if(txt.trim())list=list.filter(i=>match.length&&match.every(k=>searchable.get(i.id).some(t=>t.includes(k))));
 const groups=[...new Set(items.filter(i=>i.cat===cat).map(i=>i.group))];
 if(!groups.includes(group)||groups.length<2)group='';
 const linked=(t,next,active,num)=>'<a href="'+h(next)+'" '+(active?'aria-current="true"':'')+'>'+h(t)+(num!=null?'<span>'+num+'</span>':'')+'</a>';
 const catPath=c=>path(isFav?'favorites':txt?'all':c||'all',{q:txt,cat:txt||isFav?c:'',sort:p.get('sort')});
 const chooser=isSeries?'':'<nav class="filter" aria-label="카테고리">'+linked('전체',catPath(''),!cat,list.length)+catKeys.map(c=>linked(cats[c],catPath(c),c===cat,list.filter(x=>x.cat===c).length)).join('')+'</nav>';
 if(cat)list=list.filter(i=>i.cat===cat);
 const groupPath=g=>path(page,{q:txt,cat:catKeys.includes(page)?'':cat,group:g,sort:p.get('sort')});
 const sub=cat&&groups.length>1?'<nav class="filter sub" aria-label="하위 분류">'+['',...groups].map(g=>linked(g||'모두',groupPath(g),group===g||(!group&&!g))).join('')+'</nav>':'';
 if(group)list=list.filter(i=>i.group===group);
 const pianoList=cat==='piano' && !isSeries;
 if(pianoList && sort==='difficulty')list=byTime(list).sort((a,b)=>(a.difficulty??Infinity)-(b.difficulty??Infinity));
 else if(sort==='name')list=list.slice().sort((a,b)=>a.title.localeCompare(b.title,'ko',{numeric:true}));
 else if(!(isFav&&!p.get('sort')))list=byTime(list,sort);
 list=list.slice().sort((a,b)=>Number(!!a.disabled)-Number(!!b.disabled));
 const sortBox='<label class="sort">'+icon('sort')+'<select aria-label="작품 정렬" id="sort">'+Object.entries({...(isFav?{saved:'찜한 순'}:{}),updated:'업데이트순',...(pianoList?{difficulty:'쉬운 순'}:{}),added:'등록순',name:'이름순'}).map(([k,v])=>'<option value="'+k+'" '+(k===(p.get('sort')||(isFav?'saved':sort))?'selected':'')+'>'+v+'</option>').join('')+'</select>'+icon('down')+'</label>';
 const caption=txt?'“'+h(txt)+'” 검색 결과':isSeries?h(name):isFav?'찜한 작품':cats[cat]||'전체 작품';
 const back=isSeries?'<a class="more back" href="series.html">'+icon('layers')+'모든 시리즈</a>':'';
 const blank=isFav&&!favorites.size;
 const message=blank?'마음에 드는 작품의 하트를 눌러 보세요.':txt?'다른 검색어나 카테고리로 찾아보세요.':'다른 분류를 골라 보세요.';
 const empty='<div class="empty">'+icon(blank?'heart':'search')+'<h2>'+(blank?'아직 찜한 작품이 없어요':'조건에 맞는 작품이 없어요')+'</h2><p>'+message+'</p><a class="launch" href="'+(isFav&&!blank?'favorites':'all')+'.html">'+(isFav&&!blank?'찜한 작품 모두 보기':'전체 작품 보기')+'</a></div>';
 main.innerHTML='<section class="browse">'+back+'<div class="list-head"><h1>'+(cat&&!txt&&!isFav?pixel(cat):'')+caption+' <span>'+list.length+'</span></h1>'+sortBox+'</div>'+chooser+sub+(list.length?'<div class="grid'+(pianoList?' piano-list':'')+'">'+list.map(x=>card(x,false,true,pianoList)).join('')+'</div>':empty)+(pianoList?pianoGuide():'')+'</section>';
 $('#sort').onchange=e=>{
  const v=e.target.value;v==='saved'?p.delete('sort'):p.set('sort',v);
  navigate(path(page,Object.fromEntries(p)),true);
 };
}
function render(){
 let page=slug(); if(!(page in names))page='index';
 const p=params(),q=p.get('q')||'';
 if(query.value!==q)query.value=q;
 $('#clear').hidden=!q;$('kbd').hidden=!!q;
 all('[data-page]').forEach(a=>{
  if(a.dataset.page===(catKeys.includes(page)?'all':page))a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 });
 document.title=(page==='index'?'':(q?q+' 검색 결과':p.get('name')||names[page])+' · ')+'JJMarblocity의 실험실';
 if(page==='index')home();else listing();
}
function navigate(link,replace=false){
 const prev=location.href;
 if(prev!==new URL(link,prev).href)history[replace?'replaceState':'pushState']({},'',link);
 render();
 window.scrollTo({top:0,behavior:'instant'});
}
document.addEventListener('click',e=>{
 const b=e.target.closest('a,button');if(!b)return;
 const d=b.dataset;
 if(d.launch){remember(d.launch);return}
 if(d.like){
  const id=d.like,add=!favorites.has(id);
  if(add)favorites.add(id);else favorites.delete(id);
  const saved=save('favorites',[...favorites]);
  all('[data-like="'+id+'"]').forEach(el=>el.setAttribute('aria-pressed',String(add)));
  if(slug()==='favorites')listing();
  announce(!saved?'이 브라우저에서는 현재 화면에서만 유지돼요.':add?'찜한 작품에 담았어요.':'찜한 작품에서 뺐어요.');return;
 }
 if(d.shift){moveSlide(heroIndex+Number(d.shift),e.detail?null:'[data-shift="'+d.shift+'"]');return}
 if(d.slide){moveSlide(Number(d.slide),e.detail?null:'[data-slide="'+d.slide+'"]');return}
 if(d.rail){
  const rail=document.getElementById(d.rail);
  const stride=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
  rail.scrollBy({left:stride*Math.max(1,Math.round(rail.clientWidth/stride))*Number(d.d),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return;
 }
 if(b.tagName==='A'&&b.origin===location.origin&&!b.hash&&!b.target&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey&&b.id!=='market'){
  e.preventDefault();navigate(b.href);main.focus({preventScroll:true});
 }
});
function search(){
 const q=query.value.slice(0,80);
 const updating=slug()==='all'&&params().has('q');
 if(!q&&updating&&history.state?.queryFrom){navigate(history.state.queryFrom,true);return}
 const old=updating?history.state?.queryFrom:location.pathname+location.search;
 history[updating?'replaceState':'pushState']({queryFrom:old},'',path('all',{q}));
 render();window.scrollTo(0,0);
}
query.addEventListener('input',e=>{if(!e.isComposing)search()});
query.addEventListener('compositionend',()=>search());
// Keep the expanded mobile search form in place until the tap completes.
form.addEventListener('mousedown',e=>{
 if(document.activeElement===query && e.target.closest('button')) e.preventDefault();
});
form.onsubmit=e=>{e.preventDefault();if(!query.value.trim()){query.focus();return}search();query.blur();main.focus({preventScroll:true})};
$('#clear').onclick=()=>{query.value='';search();query.focus()};
$('#lucky').onclick=()=>{
 const pool=available.filter(i=>i.id!==recent[0]);
 const entry=pool[Math.floor(Math.random()*pool.length)];
 remember(entry.id);location.assign(url(entry));
};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
 if(e.key==='/'&&document.activeElement!==query){e.preventDefault();query.focus();query.select()}
 if(e.key==='Escape'&&document.activeElement===query){if(query.value)$('#clear').click();else query.blur()}
 if(e.target.closest('#hero')&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();const next=(heroIndex+(e.key==='ArrowLeft'?-1:1)+feature.length)%feature.length;
  moveSlide(next,'[data-slide="'+next+'"]');
 }
});
let touch;
main.addEventListener('touchstart',e=>{touch=e.target.closest('#hero')&&e.touches.length===1?e.touches[0]:null},{passive:true});
main.addEventListener('touchend',e=>{
 if(!touch)return;
 const x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY;
 if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y)*1.5)moveSlide(heroIndex+(x<0?1:-1));
 touch=null;
},{passive:true});
window.addEventListener('popstate',render);
// A browser may restore the catalogue from its back/forward cache.
window.addEventListener('pageshow',e=>{
 let state=null;
 try{
  state=JSON.parse(sessionStorage.getItem(storageKey('restore')));
  sessionStorage.removeItem(storageKey('restore'));
 }catch{}
 const restore=state && state.from===location.pathname+location.search;
 if(restore && Number.isInteger(state.hero) && feature[state.hero])heroIndex=state.hero;
 if(e.persisted||restore){
  favorites.clear();
  recover('favorites').forEach(id=>favorites.add(id));
  recent=recover('recent');
  render();
 }
 if(restore)requestAnimationFrame(()=>{
  if(state.from!==location.pathname+location.search)return;
  for(const r of all('.rail'))if(Number.isFinite(state.rails?.[r.id]))r.scrollTo({left:state.rails[r.id],behavior:'instant'});
  if(Number.isFinite(state.y))window.scrollTo({top:state.y,behavior:'instant'});
 });
});
window.addEventListener('storage',e=>{if(e.key===storageKey('favorites')){favorites.clear();recover('favorites').forEach(id=>favorites.add(id));render()}});
render();
if (document.documentElement.dataset.refreshed) announce('실험실을 새로고침했어요.');
})();
