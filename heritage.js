'use strict';
(() => {
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const format=d=>d?d.replaceAll('-','.'): '日付未設定';
const isDay=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s（）()・]/g,'');
const icons={
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16',
 book:'M2 4q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1ZM12 5v15',
 stamp:'M4 20h16M3 16v-2q0-2 2-2h4q1-2-.2-4a3.7 3.7 0 1 1 6.4 0Q14 10 15 12h4q2 0 2 2v2Z',
 settings:'M9.5 3l.6-1h3.8l.6 2 1.8.9L19 4.2l2.2 3.5-1.6 2.1v3.9l1.6 2-2.2 3.6-2.5-.6-2 1.1-.6 2.2h-3.8l-.6-2.2-2-1.1-2.5.6-2.2-3.6 1.6-2V9.8L2.8 7.7 5 4.2l2.7.7L9.5 4zM15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2.2 5.3L21 21',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M5 5l14 14M19 5 5 19',
 fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
 pin:'M20 10c0 5.6-8 12-8 12S4 15.6 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 down:'M5 9l7 7 7-7',check:'M4 12l5 5L20 6',
 flag:'M5 21V3q3-2 7 0t8 0v11q-3 2-8 0t-7 0',
 mark:'M5 4q0-2 2-2h10q2 0 2 2v18l-7-5-7 5z',
 pen:'M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4',
 save:'M4 14v6h16v-6M12 3v13m-5-5 5 5 5-5',
 load:'M4 14v6h16v-6M12 16V3m-5 5 5-5 5 5',
 hill:'M1 20 9 5l5 9 3-5 6 11zM6 11l3 2 2-3',
 pagoda:'M12 1v4L4 9h16l-8-4M8 9v2l-5 3h18l-5-3V9M8 14v2l-6 3h20l-6-3v-2M7 19v3h10v-3',
 shrine:'M2 4Q12 7 22 4M3 9q9 1 18 0M7 6 6 21M17 6l1 15M12 6v4M4 21h4m8 0h4',
 temple:'M3 20h18M5 17h14M7 11v6m5-6v6m5-6v6M2 10l6-6h8l6 6Q12 12 2 10zM7 4h10',
 house:'M2 18 12 3l10 15M6 14v6h12v-6M9 13h6M12 11v5M9 3l3 1 3-1',
 arch:'M2 9l10-6 10 6H2ZM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18',
 factory:'M2 21V10l7 4V9l7 5 1-11h3l1 18zM6 17v1m4-1v1m4-1v1',
 church:'M2 21h20M5 21v-9l7-6 7 6v9m-9 0v-5a2 2 0 0 1 4 0v5M12 1v5M10 3h4',
 ruins:'M1 21h22M4 20c-1-4 1-8 3-8h1q2 1 1 8m6 0q-1-7 1-8h1q3 0 3 8M4 11q-2-6 2-6l12-1q4 0 2 7z',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2zM8 3v4m8-4v4M3 10h18'
};
function icon(k){return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[k]||icons.pin}"/></svg>`}
$$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const pref=id=>prefectures[Number(id)-1];
const natural=[662,663,1193,1362,1574];
const covers={662:15,734:16,775:17,913:18,972:19,1193:20,1246:21,1277:22,1449:23,1484:24,1321:25,1535:26,1495:27,1593:28,1632:29,1698:30,1574:31};
const allSpots=new Map();
const sites=heritageData.map(([id,year,name,info,areas,art])=>{
 const ps=Object.keys(areas).map(Number);
 const primary={688:26,1142:29,734:21,1484:42,1632:1,1495:42}[id];
 if(primary)ps.unshift(...ps.splice(ps.indexOf(primary),1));
 const site={id,year,name,info,ps,art,cover:covers[id]??art,type:natural.includes(id)?'自然遺産':'文化遺産'};
 site.spots=ps.flatMap(p=>{
  const items=typeof areas[p]==='string'?areas[p].split('|'):areas[p];
  return items.map((entry,n)=>{
   const [title,sub,picture,desc,query,extra]=Array.isArray(entry)?entry:[entry];
   const uid=`${id}-${p}-${n+1}`;
   const s={uid,site,p,title,sub:sub||pref(p).name,picture:site.id===775||site.id===1321||site.id===1193?site.cover:(picture??chooseArt(site,p,title)),desc:desc||info,query:query||pref(p).name+' '+title};
   s.search=clean([title,sub,extra,query,name,pref(p).name,pref(p).kana].join(' '));
   allSpots.set(uid,s);return s;
  })
 });
 return site;
});
function chooseArt(site,p,title){
 if([734,1574].includes(site.id)||/日光東照宮|首里城跡|毛越寺|富岡製糸場|端島炭坑|沖津宮遙拝所|大浦天主堂|仁徳天皇陵|三内丸山|相川鶴子金銀山/.test(title))return site.cover;
 if(site.id===688&&p===26&&title.includes('金閣寺'))return 14;
 if(/神社|大社|宮$/.test(title))return 'shrine';
 if(/寺|堂|院/.test(title))return 'temple';
 if(site.id===1142)return 'hill';
 if(site.id===688)return 'arch';
 return site.art;
}
const spots=[...allSpots.values()];
prefectures.forEach(p=>p.sites=sites.filter(site=>site.ps.includes(p.id)));
const byId=id=>sites.find(s=>s.id===Number(id));
const key='tomolab.heritage.v1';
let state={records:{},receipts:[],pref:29};
const record=s=>state.records[s.uid]||{};
const visited=s=>!!record(s).visited;
const count=list=>list.filter(visited).length;
const progress=()=>sites.filter(s=>s.spots.some(visited)).length;
const visitedPrefs=()=>new Set(spots.filter(visited).map(s=>s.p));
const valid=r=>r&&typeof r==='object'&&!Array.isArray(r)&&typeof r.visited==='boolean'&&typeof r.want==='boolean'&&typeof r.note==='string'&&r.note.length<=600&&(r.day===''||isDay(r.day));
function checkFile(data){
 if(!data||typeof data.records!=='object'||!data.records||Array.isArray(data.records)||!Array.isArray(data.receipts)||!data.receipts.every(v=>typeof v==='string'&&v.length<50)||!Number.isInteger(data.pref)||!pref(data.pref))throw Error();
 if(Object.entries(data.records).some(([id,r])=>!allSpots.has(id)||!valid(r)))throw Error();
 return data;
}
let blocked=false;
function warnStorage(){
 $('#storageNotice').hidden=false;
 $('#storageNotice').textContent='ブラウザに保存できません。閉じる前に設定から記録を書き出してください。';
}
try{const raw=localStorage.getItem(key);if(raw)state=checkFile(JSON.parse(raw))}
catch{blocked=true;warnStorage()}
function persist(){
 try{if(blocked)throw Error();localStorage.setItem(key,JSON.stringify(state))}
 catch{warnStorage()}
}
let page='map', selected=state.pref,openSites=new Set(),catType='すべて',catQuery='',journalTab='訪問済み';
const modal=$('#modal'),panel=$('#prefPanel'), mobile=window.matchMedia('(max-width: 830px)');
function art(id,cls=''){
 return typeof id==='number'?`<span aria-hidden="true" class="thumb art ${id>=16?'national':''} ${cls}" style="--x:${100*(id%4)/3}%;--y:${100*Math.floor(id%16/4)/3}%"></span>`:`<span aria-hidden="true" class="thumb glyph ${cls} g-${id}">${icon(id)}</span>`;
}
const seal=`<span class="seal" aria-hidden="true">${icon('shrine')}<b>訪問済</b></span>`;
let toastTimer;
function toast(msg,undo){
 clearTimeout(toastTimer);const el=$('#toast');
 el.innerHTML=esc(msg)+(undo?'<button type="button">元に戻す</button>':'');el.hidden=false;
 if(undo)el.querySelector('button').onclick=()=>{el.hidden=true;undo()};
 toastTimer=setTimeout(()=>el.hidden=true,undo?5300:2700);
}
function storeRecord(s,r){
 if(r.visited||r.want||r.note)state.records[s.uid]=r;
 else delete state.records[s.uid];
 persist();repaint();
}
function changeRecord(s,r,msg){
 const old=state.records[s.uid];storeRecord(s,r);
 toast(msg,()=>{storeRecord(s,old||{});toast('変更を元に戻しました')});
}
function setVisit(s){
 const old=record(s),on=!old.visited;
 changeRecord(s,{note:old.note||'',want:false,visited:on,day:on?today():''},on?s.title+'を訪問済みにしました':s.title+' の訪問を取り消しました');
}
function fromLink(){
 // URLのフラグメントはブラウザでだけ扱う。読み込み済みのリンクで編集・取消を上書きしない。
 const q=new URLSearchParams(location.hash.slice(1));
 const s=allSpots.get(q.get('stamp')),day=q.get('day')||'';
 const area=Number(q.get('pref'));
 if(!s&&(!Number.isInteger(area)||!pref(area)))return;
 if(s&&(day===''||isDay(day))){
  const receipt=s.uid+'@'+day;
  if(!state.receipts.includes(receipt)){
   if(!visited(s)){
    state.records[s.uid]={visited:true,day,want:false,note:record(s).note||''};
   }
   state.receipts.push(receipt);
  }
 }
 selected=state.pref=s?s.p:area;persist();
 openSites=new Set([s?.site.id||pref(selected).sites[0]?.id]);
 history.replaceState(null,'',location.pathname+location.search);
}
openSites.add(pref(selected).sites[0]?.id);fromLink();

// Interactive map. Keep a fixed coordinate space for taps, zooming, panning and the smaller island insets.
const svg=$('#atlasSvg'),sea=$('#sea'),tip=$('#mapTip');
let zoom=1,cx=465,cy=400,drag,swallow=false;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
function initMap(){
 $('#land').innerHTML=prefectures.map(p=>`<path class="area" id="area${p.id}" role="button" data-p="${p.id}" tabindex="0" d="${p.d}"/>`).join('');
 const outline=prefectures.map(p=>p.d).join('');
 $('#shore').innerHTML=`<path d="${outline}" stroke="#f6fcfa" stroke-width="13" opacity=".44"/><path d="${outline}" stroke="#aed2d2" stroke-width="6" opacity=".5"/><path d="${outline}" stroke="#f8fdfa" stroke-width="3"/>`;
 svg.addEventListener('keydown',e=>{const p=Number(e.target.dataset.p);if(!p)return;
  if(e.key==='Enter'||e.key===' '){e.preventDefault();selectPref(p)}
 });
 svg.addEventListener('focusin',e=>{const p=pref(e.target.dataset.p);if(!p||!e.target.matches(':focus-visible'))return;
  if(zoom>1){cx=p.x;cy=p.y;view()}
  const box=sea.getBoundingClientRect(),m=svg.getScreenCTM(),pt=new DOMPoint(p.x,p.y).matrixTransform(m);
  showTip(p,pt.x-box.x,pt.y-box.y)
 });
 svg.addEventListener('focusout',hideTip);
 svg.addEventListener('pointerleave',hideTip);
 svg.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  const p=e.target.closest('[data-p]');
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cy,scale:svg.getScreenCTM().a,moved:false,p:p?.dataset.p};
  swallow=false;
 });
 svg.addEventListener('pointermove',e=>{
  if(drag&&e.pointerId===drag.id){
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>7){
    drag.moved=true;hideTip();swallow=true;
    if(zoom>1){svg.setPointerCapture(e.pointerId);cx=drag.cx-dx/drag.scale;cy=drag.cy-dy/drag.scale;view(true)}
   }
   return;
  }
  if(e.pointerType==='touch')return;
  const p=pref(e.target.closest('[data-p]')?.dataset.p);
  if(!p){hideTip();return}
  const b=sea.getBoundingClientRect();showTip(p,e.clientX-b.x,e.clientY-b.y);
 });
 function release(){drag=null;setTimeout(()=>swallow=false,250)}
 svg.addEventListener('pointerup',release);svg.addEventListener('pointercancel',release);
 svg.addEventListener('click',e=>{
  const p=e.target.closest('[data-p]')?.dataset.p;
  if(!swallow&&p)selectPref(Number(p));
 });
 $('#zoomIn').onclick=()=>{if(zoom===1){cx=pref(selected).x;cy=pref(selected).y}zoom=Math.min(5,zoom*(mobile.matches?2:1.65));view()};
 $('#zoomOut').onclick=()=>{zoom=zoom===5?(mobile.matches?4:4.492125):Math.max(1,zoom/(mobile.matches?2:1.65));if(zoom<1.01)zoom=1;view()};
 $('#zoomFit').onclick=()=>{zoom=1;view()};
 new ResizeObserver(()=>{hideTip();view()}).observe(sea);
}
function showTip(p,x,y){
 tip.textContent=p.name+'　'+(p.sites.length?p.sites.length+'件':'登録なし');
 tip.hidden=false;tip.style.left=clamp(x-tip.offsetWidth/2,5,sea.clientWidth-tip.offsetWidth-5)+'px';
 tip.style.top=(y<55?y+20:y-50)+'px';
}
function hideTip(){tip.hidden=true}
function view(panning=false){
 const w=930/zoom,h=800/zoom;
 cx=clamp(cx,w/2,930-w/2);cy=clamp(cy,h/2,800-h/2);
 svg.setAttribute('viewBox',[cx-w/2,cy-h/2,w,h].join(' '));
 sea.classList.toggle('zoomed',zoom>1);
 $('#zoomIn').disabled=zoom>=5;$('#zoomOut').disabled=zoom===1;
 if(!panning)drawMarkers();
}
function drawMarkers(){
 const pixel=svg.getScreenCTM()?.a||1;
 const p=pref(selected);
 const k=Math.min(mobile.matches?1.85:1.24,(mobile.matches ? .82 : 1)/Math.max(.2,pixel));
 const marker=$('#marker');
 marker.setAttribute('transform',`translate(${p.x} ${p.y}) scale(${k})`);
 const nearTop=(p.y-(cy-400/zoom))*pixel<82,nearRight=(cx+465/zoom-p.x)*pixel<95;
 const side=nearRight?-1:1;
 const width=20+p.name.length*15;
 const line=nearTop?27:-52;
 marker.innerHTML=`<circle r="10" fill="#c2482c" opacity=".23"/><circle r="4.5" fill="#b93c22" stroke="white" stroke-width="2"/>
 <g transform="scale(1 ${nearTop?-1:1})"><path fill="#c9472b" stroke="#fffef7" stroke-width="2" d="M0 -3C-6 -13 -17 -23 -17 -34A17 17 0 1 1 17 -34C17 -23 6 -13 0 -3Z"/><circle cy="-34" r="6" fill="#fffef7"/></g>
 <g transform="translate(${side>0?21:-21-width} ${line})"><rect width="${width}" height="32" rx="7" fill="#fffef8" stroke="#e6dccb"/><text font-size="15" font-weight="700" x="${width/2}" text-anchor="middle" y="21.5" fill="#913422">${p.name}</text></g>`;
 const showAll=zoom>1;
 if(showAll){
  const shift=8/Math.max(.3,pixel);
  marker.innerHTML=`<circle r="${shift}" opacity=".24" fill="#b63d2b"/>`;
 }
 const labels=$('#labels');
 labels.innerHTML=showAll?prefectures.map(a=>{
  const small=[11,13,14,17,24,25,26,27,29,30,37,41,42].includes(a.id);
  if(pixel<.89&&small&&a.id!==selected)return '';
  const sz=Math.min(small?10.8:15,(mobile.matches?12:14)/Math.max(.4,pixel));
  return `<text x="${a.x}" y="${a.y+sz*.36}" font-size="${sz}" class="tiny${a.id===selected?' chosen':''}" data-p="${a.id}">${a.short}</text>`
 }).join(''):
 [[1,722,119,'北海道'],[0,721,300,'東北'],[0,682,452,'関東'],[0,447,384,'中部'],[0,330,435,'中国'],[0,277,636,'四国'],[0,112,548,'九州'],[0,411,614,'近畿'],[47,152,351,'沖縄']].map(([id,x,y,name])=>{
  if(id===selected||Math.abs(x-p.x)<94&&Math.abs(y-p.y)<57)return '';
  return `<text x="${x}" y="${y}" ${id?'data-p="'+id+'"':''} font-size="${mobile.matches?23:17}">${name}</text>`
 }).join('');
}
function paintMap(){
 const done=visitedPrefs(),num=progress();
 for(const p of prefectures){
  const el=$('#area'+p.id),active=p.id===selected;
  el.setAttribute('class','area '+(done.has(p.id)?'done':p.sites.length?'has':'none')+(active?' active':''));
  el.setAttribute('aria-label',p.name+'、世界遺産'+p.sites.length+'件'+(done.has(p.id)?'、訪問済み':''));
  el.setAttribute('aria-pressed',String(active));
 }
 $('#progress').innerHTML=`<div class="scoreTitle">${icon('flag')} 訪れた世界遺産</div>
 <div class="score"><strong>${num}</strong><span>/</span><b>${sites.length}</b><small>件</small></div>
 <div class="meter"><i style="width:${num/sites.length*100}%"></i></div>
 <div class="totals"><span><b>${done.size}</b>都道府県</span><span><b>${count(spots)}</b>スポット</span></div>`;
 view();
}
function selectPref(id,siteId,scroll=true){
 if(!pref(id))return;
 selected=state.pref=id;
 openSites=new Set([siteId||pref(id).sites[0]?.id]);persist();
 if(modal.open)modal.close();
 if(zoom>1){cx=pref(id).x;cy=pref(id).y}
 hideTip();navigate('map',false);panel.scrollTop=0;
 const target=siteId&&pref(id).sites[0]?.id!==siteId?$('#group-'+siteId):null;
 if(scroll&&(target||mobile.matches))requestAnimationFrame(()=>(target||panel).scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
 else window.scrollTo(0,0);
}
function ext(url,label){return `<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(label)}</a>`}
function chip(s){return `<span class="chip ${natural.includes(s.id)?'natural':''}">${s.type}</span>`}
function row(s,mode='map'){
 const r=record(s);
 return `<div class="spot ${r.visited?'been':''}" data-row="${s.uid}">
 <button class="spotInfo" data-detail="${s.uid}">${art(s.picture)}
  <span class="rowText"><b>${s.title}${r.want?icon('mark'):''}</b><small>${esc(mode==='journal'?pref(s.p).name+' ・ '+s.site.name:s.sub)}</small>
  ${mode==='journal'&&r.note?'<span class="previewNote">'+esc(r.note)+'</span>':''}</span>
 </button>
 <button class="toggler" data-toggle="${s.uid}" aria-label="${s.title}${r.visited?'の訪問記録を編集':'を訪問済みにする'}" title="${r.visited?'訪問記録を編集':'訪問済みにする'}">${r.visited?seal:'<span class="uncheck">'+icon('check')+'</span>'}</button></div>`
}
function renderPanel(){
 const p=pref(selected),list=p.sites;
 const n=list.filter(site=>site.spots.some(s=>s.p===selected&&visited(s))).length;
 panel.innerHTML=`<header class="prefHero ${selected===29?'nara':'landscape'}">
 <div><span class="region">${icon('pin')}${p.region}${p.id===1||p.region.includes('・')?'':'地方'}</span>
 <h1><button data-action="pref">${p.name}${icon('down')}</button></h1>
 ${list.length>1?`<button data-action="localSites" class="localTally">世界遺産 <b>${list.length}</b> 件 ${icon('list')}</button>`:`<div class="localTally">世界遺産 <b>${list.length}</b> 件</div>`}</div>
 </header>
 <div class="prefBody">${list.length?list.map(site=>{
  const l=site.spots.filter(s=>s.p===selected),c=count(l),open=openSites.has(site.id);
  return `<article class="group ${open?'expanded':''}" id="group-${site.id}">
  <h2><button class="groupTitle" data-group="${site.id}" aria-expanded="${open}" aria-controls="items-${site.id}">
  <span class="groupCopy"><span class="eyebrow">${chip(site)}<span>${site.year}年登録</span></span><strong>${site.name}</strong></span>
  <span class="fraction"><b>${c}</b><span> / </span>${l.length}</span>${icon('down')}</button></h2>
  <div id="items-${site.id}" class="groupBody" ${open?'':'hidden'}>
  <div class="thinMeter"><i style="width:${100*c/l.length}%"></i></div>
  ${l.map(s=>row(s)).join('')}
  <div class="footnote"><span>${site.ps.length>1?'県内の':'掲載'}スポット ${l.length}か所</span>${ext('https://whc.unesco.org/en/list/'+site.id+'/','ユネスコの登録情報')}</div>
  </div></article>`
 }).join(''):`<div class="empty"><h2>登録されている世界遺産はありません</h2><p>地図の緑色の都道府県から、次の旅先を選べます。</p><button class="light" data-action="pref">都道府県を選ぶ</button></div>`}
 <div class="prefFooter">${list.length?`<span>${p.name}で訪れた世界遺産　${n} / ${list.length}件</span>`:''}<button data-action="settings">数え方と出典</button></div>
 </div>`;
}

function showModal(body,kind=''){
 modal.className=kind;
 modal.innerHTML=`<button class="iconbtn dismiss" aria-label="閉じる" data-action="close">${icon('close')}</button>${body}`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function detail(s){
 const r=record(s),done=!!r.visited;
 showModal(`<div class="placeHead">${art(s.picture,'big')}
 <div><small>${pref(s.p).name} ・ ${s.site.year}年登録</small><h2 id="modalTitle">${s.title}</h2>
 <div>${s.sub===pref(s.p).name?s.site.type:s.sub}</div></div></div>
 <div class="detailBody">
 <h3>${s.site.name}</h3>
 <p class="desc">${s.desc}</p>
 <div class="linkrow">${ext('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.query),'Google マップで見る')}${ext('https://whc.unesco.org/en/list/'+s.site.id+'/','ユネスコ')}</div>
 <form id="edit">
 <fieldset class="status"><legend>訪問ステータス</legend>
 ${[['none','未訪問'],['want','行きたい'],['visited','訪問済み']].map(([val,name])=>`<label><input type="radio" name="status" value="${val}" ${val===(done?'visited':r.want?'want':'none')?'checked':''}><span>${name}</span></label>`).join('')}</fieldset>
 <label class="entry" id="dayLabel" ${done?'':'hidden'}>訪問日 <small>任意</small>
 <input type="date" name="day" value="${done?r.day:today()}" max="${[today(),r.day||''].sort().pop()}"></label>
 <label class="entry">旅のメモ <small>任意</small><textarea name="note" rows="3" maxlength="600" placeholder="印象に残ったことや、次に見たいもの">${esc(r.note)}</textarea></label>
 <button type="submit" class="primary wide">${icon('check')}記録を保存</button>
 </form></div>`,'detail');
 const form=$('#edit');
 form.onchange=()=>{$('#dayLabel').hidden=form.elements.status.value!=='visited';form.elements.day.disabled=$('#dayLabel').hidden};
 form.onchange();
 form.onsubmit=e=>{
  e.preventDefault();const f=form.elements,mode=f.status.value;
  const next={visited:mode==='visited',want:mode==='want',day:mode==='visited'?f.day.value:'',note:f.note.value.trim()};
  modal.close();changeRecord(s,next,'記録を保存しました');
 };
}
function showPrefs(searchMode=false){
 showModal(`<h2 id="modalTitle">${searchMode?'旅先を検索':'都道府県を選ぶ'}</h2>
 <label class="searchbox">${icon('search')}<input id="finder" type="search" aria-label="都道府県・遺産・スポット名" placeholder="都道府県・遺産・スポット名" autocomplete="off"></label>
 <div id="found"></div>`,'finder');
 const input=$('#finder');
 function draw(){
  const term=clean(input.value),ps=prefectures.filter(p=>clean(p.name+p.kana).includes(term));
  const results=term?spots.filter(s=>s.search.includes(term)):[];
  const regs=[...new Set(ps.map(p=>p.region))];
  $('#found').innerHTML=regs.map(reg=>`<h3>${reg}</h3><div class="prefGrid">${ps.filter(p=>p.region===reg).map(p=>`<button data-pref="${p.id}" class="${p.id===selected?'current':p.sites.length?'':'dim'}">${p.short}<small>${p.sites.length||'–'}</small></button>`).join('')}</div>`).join('')+
   (results.length?`<h3>スポット（${results.length}）</h3>${results.map(s=>`<button class="result" data-jump="${s.uid}">${art(s.picture)}<span><b>${s.title}</b><small>${pref(s.p).name} ・ ${s.site.name}</small></span></button>`).join('')}`:term&&!ps.length?'<p class="empty">該当する旅先が見つかりませんでした。</p>':'');
 }
 draw();input.oninput=draw;if(searchMode)input.focus();
}
function catalog(){
 $('#catalog').innerHTML=`<div class="sheetInner">
 <h1 id="catalogTitle">世界遺産一覧</h1><p class="intro">日本の文化遺産22件と自然遺産5件を、登録年順に掲載しています。</p>
 <div class="filterbar"><div class="seg">${['すべて','文化遺産','自然遺産','未訪問'].map(t=>`<button data-type="${t}" aria-pressed="${catType===t}">${t}</button>`).join('')}</div>
 <label class="searchbox">${icon('search')}<input aria-label="遺産を絞り込む" id="catalogSearch" placeholder="都道府県・遺産・スポット名" type="search" value="${esc(catQuery)}"></label></div>
 <div id="catalogResults" class="catalogGrid"></div></div>`;
 $('#catalogSearch').oninput=e=>{catQuery=e.target.value;drawCatalog()};drawCatalog();
}
function drawCatalog(){
 const q=clean(catQuery);
 const arr=sites.filter(s=>(catType==='すべて'||catType===s.type||catType==='未訪問'&&!s.spots.some(visited))&&s.spots.some(p=>p.search.includes(q))).sort((a,b)=>a.year-b.year);
 $('#catalogResults').innerHTML=arr.map(s=>{
  const n=count(s.spots),p=s.spots.find(spot=>spot.search.includes(q)).p;
  return `<article class="entryCard"><button class="mainCard" data-pref="${p}" data-site="${s.id}">${art(s.cover,'large')}<span><span class="eyebrow">${chip(s)}${s.year}年${n?'<em>訪問済み</em>':''}</span><b>${s.name}</b></span></button>
  <div class="prefLinks">${s.ps.map(id=>`<button data-pref="${id}" data-site="${s.id}">${pref(id).name}</button>`).join('')}</div></article>`
 }).join('')||'<div class="empty">条件に合う世界遺産はありません。<br><button data-action="clearFilter" class="light">条件をクリア</button></div>';
}
function journal(){
 const list=spots.filter(s=>({訪問済み:visited(s),行きたい:record(s).want,メモ:record(s).note})[journalTab]).sort((a,b)=>(record(b).day||'').localeCompare(record(a).day||''));
 let last='';
 $('#journal').innerHTML=`<div class="sheetInner"><h1 id="journalTitle">旅の記録</h1>
 <p class="intro">世界遺産 ${progress()} / 27 件　·　${visitedPrefs().size} 都道府県　·　${count(spots)} スポット</p>
 <div class="filterbar"><div class="seg">${['訪問済み','行きたい','メモ'].map(t=>`<button data-tab="${t}" aria-pressed="${journalTab===t}">${t}</button>`).join('')}</div>
 <button class="plain" data-action="settings">${icon('settings')}データ管理</button></div>
 <div class="recordList">${list.map(s=>{
  const date=format(record(s).day),show=journalTab==='訪問済み'&&date!==last;
  last=date;return (show?`<h3>${icon('calendar')}${date}</h3>`:'')+row(s,'journal')
 }).join('')||`<div class="empty">${icon('book')}<h2>${journalTab==='行きたい'?'行きたい場所はまだありません':journalTab==='メモ'?'メモはまだありません':'訪問の記録はまだありません'}</h2>
 <p>スポット名を押すと、訪問日や行きたい場所、メモを残せます。</p><button class="primary" data-go="map">日本地図を開く</button></div>`}</div>
 <p class="storageInfo">このブラウザに保存されています。別の端末で使うときはデータ管理から書き出してください。</p></div>`;
}
function settings(){
 showModal(`<h2 id="modalTitle">設定とデータ管理</h2>
 <h3>旅の記録</h3><p>訪問日・行きたい場所・メモは、このブラウザ内に保存します。端末間の自動同期はありません。機種変更やブラウザのデータ消去の前に、記録をファイルに書き出してください。</p>
 <div class="pair"><button class="light" data-action="export">${icon('save')}書き出す</button><button class="light" data-action="import">${icon('load')}読み込む</button></div>
 <h3>数え方</h3><p>1スポットでも訪れると、その世界遺産を訪問済みとして数えます。複数の都道府県にまたがる世界遺産は全国で1件です。地図の色は、実際に訪問を記録した都道府県だけに付きます。</p>
 <p>各遺産の分数は、表示中の都道府県で訪れたスポット数です。複数の見学先や代表的な場所を掲載しているため、公式の構成資産数とは異なる場合があります。公開範囲や拝観の条件は現地の案内をご確認ください。</p>
 <h3>地図の使い方</h3><p>都道府県を選ぶと、登録された遺産と見どころが開きます。チェックで今日の訪問を記録できます。名前や訪問印を押すと日付の編集や取り消しができます。拡大中は地図をドラッグできます。</p>
 <h3>出典・クレジット</h3><div class="sources">
 ${ext('https://www.bunka.go.jp/seisaku/bunkazai/shokai/sekai_isan/ichiran/index.html','文化庁｜日本の世界遺産一覧（2026年登録分まで）')}
 ${ext('https://whc.unesco.org/en/statesparties/jp/','UNESCO World Heritage Centre｜Japan')}
 ${ext('https://www.city.nara.lg.jp/site/world-heritage/3482.html','奈良市｜古都奈良の文化財')}
 ${ext('https://www.pref.nara.lg.jp/ikasu-nara/sekai/index.html','奈良県｜奈良県の世界遺産')}
 ${ext('https://www.kashikoken.jp/asukafujiwara/','奈良県立橿原考古学研究所｜飛鳥・藤原の宮都')}
 ${ext('https://jomon-japan.jp/learn/jomon-sites','縄文遺跡群世界遺産本部｜構成資産一覧')}
 </div><p>地図は ${ext('https://www.naturalearthdata.com/','Natural Earth')} と ${ext('https://github.com/miruky/nihonmap','nihonmap')}（MIT）をもとに加工しました。南西諸島を移動し、一部の離島を省略しています。挿絵はAIによるイメージです。</p>`,'settings');
}
function exportData(){
 const url=URL.createObjectURL(new Blob([JSON.stringify({format:'heritage-jp/1',...state},null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='世界遺産手帖_'+today()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
let pending;
$('#dataFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>2e6)throw Error();
  const data=JSON.parse(await file.text());
  if(data.format!=='heritage-jp/1')throw Error();
  pending=checkFile(data);
  const ids=Object.keys(pending.records),overlap=ids.filter(i=>state.records[i]).length;
  showModal(`<h2 id="modalTitle">記録の読み込み</h2><p>${ids.length}スポットの記録を追加します。同じ場所の記録（${overlap}件）はファイルの内容で更新されます。ほかの場所の記録は残ります。</p><div class="pair"><button data-action="settings" class="light">キャンセル</button><button data-action="confirmImport" class="primary">読み込む</button></div>`,'settings');
 }catch{pending=null;showModal('<h2 id="modalTitle">ファイルを読み込めません</h2><p>世界遺産手帖で書き出したJSONファイルを選んでください。</p><button class="light" data-action="settings">戻る</button>','settings')}
};
function repaint(){
 if(page==='map'){paintMap();renderPanel()}else if(page==='catalog')catalog();else journal();
}
function navigate(to,scroll=true){
 if(modal.open)modal.close();
 page=to;
 for(const el of $$('main>section'))el.hidden=el.id!==page;
 $$('nav button').forEach(b=>b.dataset.go===page?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 repaint();hideTip();
 if(scroll){window.scrollTo(0,0);$('#'+to).scrollTop=0}
}
function localSites(){
 const p=pref(selected);
 showModal(`<h2 id="modalTitle">${p.name}の世界遺産</h2><div class="localSites">${p.sites.map(site=>{
  const group=site.spots.filter(s=>s.p===selected);
  return `<button class="result" data-pref="${selected}" data-site="${site.id}">${art(site.cover)}<span><b>${site.name}</b><small>${site.year}年登録 ・ 訪問 ${count(group)} / ${group.length}か所</small></span></button>`
 }).join('')}</div>`,'finder')
}
const actions={localSites,search:()=>showPrefs(true),pref:()=>showPrefs(),close:()=>modal.close(),settings,export:exportData,import:()=>$('#dataFile').click(),
 confirmImport:()=>{
  if(!pending)return;
  state={pref:selected,records:{...state.records,...pending.records},receipts:[...new Set([...state.receipts,...pending.receipts])]};
  pending=null;modal.close();persist();repaint();toast('記録を読み込みました');
 },
 clearFilter:()=>{catType='すべて';catQuery='';catalog()}
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.go){if(d.go==='map'&&page==='map'){zoom=1;panel.scrollTop=0}navigate(d.go)}
 else if(d.action)actions[d.action]();
 else if(d.pref)selectPref(Number(d.pref),Number(d.site));
 else if(d.group){
  const id=Number(d.group),open=!openSites.has(id);
  if(open)openSites.add(id);else openSites.delete(id);
  b.setAttribute('aria-expanded',String(open));
  $('#group-'+id).classList.toggle('expanded',open);
  $('#items-'+id).hidden=!open;
  if(open)b.scrollIntoView({block:'nearest'});
 }
 else if(d.jump){
  const s=allSpots.get(d.jump);selectPref(s.p,s.site.id,false);
  requestAnimationFrame(()=>{const el=$('[data-detail="'+s.uid+'"]');el?.scrollIntoView({block:'center'});el?.focus({preventScroll:true})});
 }
 else if(d.detail)detail(allSpots.get(d.detail));
 else if(d.toggle){const s=allSpots.get(d.toggle);if(visited(s))detail(s);else setVisit(s)}
 else if(d.type){catType=d.type;catalog()}
 else if(d.tab){journalTab=d.tab;journal()}
});
modal.addEventListener('click',e=>{if(e.target===modal){
 const rect=modal.getBoundingClientRect();
 if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)modal.close();
}});
window.addEventListener('hashchange',()=>{fromLink();navigate('map')});
window.addEventListener('storage',e=>{
 if(e.key!==key||!e.newValue)return;
 try{state=checkFile(JSON.parse(e.newValue));state.pref=selected;repaint()}catch{warnStorage()}
});
initMap();repaint();
})();
