// Le immagini ad alta risoluzione si caricano solo su richiesta. Gli abachi contengono solo totali aggregati.
(()=>{
'use strict';
const names={"points":"E02 · Proiezione della nuvola E57 da +X","points1":"E01 · Proiezione della nuvola E57 da −Y","iso":"AutoCAD 3D · Assonometria","scale":"AutoCAD 3D · Scala elicoidale ricostruita","crown":"AutoCAD 3D · Dettaglio della cella campanaria","full":"Modello IFC · Vista d’insieme","cut":"Modello IFC · Spaccato assonometrico","loggia":"Modello IFC · Seconda loggia","render":"Render del modello · Vista esterna","e1":"E01 · Prospetto da −Y","e2":"E02 · Prospetto da +X","s1":"S01 · Sezione A–A in 2D","s2":"S02 · Sezione A–A dal 3D AutoCAD","t1":"TP 01 · Piante e copertura","t2":"TP 02 · Prospetti e sezione","t3":"TP 03 · Modello e abachi","p0":"P00 · Basamento · −3,20 m","p1":"P01 · Loggia I · +7,71 m","p2":"P02 · Loggia II · +13,56 m","p3":"P03 · Loggia III · +19,45 m","p4":"P04 · Loggia IV · +25,23 m","p5":"P05 · Loggia V · +30,96 m","p6":"P06 · Loggia VI · +36,61 m","p7":"P07 · Cella campanaria · +42,77 m","p8":"P08 · Copertura · +51,26 m"},L=[["P00","Basamento","−3,20"],["P01","Loggia I","+7,71"],["P02","Loggia II","+13,56"],["P03","Loggia III","+19,45"],["P04","Loggia IV","+25,23"],["P05","Loggia V","+30,96"],["P06","Loggia VI","+36,61"],["P07","Cella campanaria","+42,77"],["P08","Copertura","+51,26"]],schedules=[[["Arcata con archivolto",195],["Colonna di loggia",180],["Cornice di apertura",23],["Archetto della cella",18],["Losanga",15],["Semicolonna",15],["Colonnina della cella",12],["Cornicione e solaio",8],["Tamburo",8],["Imbotte di accesso",6],["Rampa elicoidale",6],["Fascia scura",3],["Pianerottolo",2],["Parapetto",2],["Piano convenzionale",1],["Portale",1],["Zoccolo",1],["Volta con oculo",1],["Campana C04",1],["Castello C04",1],["Fregio",1],["Cordolo",1]],[["Marmo di San Giuliano + Pietra chiara",375],["Marmo di San Giuliano",42],["Pietra chiara",29],["Calcare grigio di Filettole + Pietra chiara",15],["Granito o granodiorite + Pietra chiara",15],["Muratura a sacco con paramenti",9],["Pietra dei gradini",8],["Calcare grigio di Filettole",3],["Parapetto composito",2],["Pavimentazione convenzionale",1],["Bronzo campanario + Metallo",1],["Metallo",1]]];
const root=document.getElementById('torre-di-pisa');
if(!root)return;
const $=s=>document.getElementById('tp-'+s),all=s=>Array.from(root.querySelectorAll(s));
const url=(k,small)=>'/assets/portfolio/torre/'+k+(small?'-sm':'')+'.webp';
const modal=$('viewer'),big=$('big'),pane=$('pane'),pt=new Map;
function setpic(el,k){el.alt=names[k];el.dataset.key=k;el.src=url(k,el!==big)}

function selectGroup(selector,attr,key){
 all(selector).forEach(b=>b.setAttribute("aria-pressed",b.dataset[attr]===key))
}
const clip=$('clip'),slide=$('slide');
slide.oninput=()=>{clip.style.setProperty('--x',slide.value+'%');slide.setAttribute('aria-valuetext',slide.value+'% nuvola, '+(100-slide.value)+'% AutoCAD')};
slide.oninput();
for(const b of all('[data-side]'))b.onclick=()=>{
 const j=b.dataset.side,k=j==='2'?'points':'points1';selectGroup('[data-side]','side',j);
 setpic($('cloud'),k);setpic($('line'),'e'+j);$('leftView').dataset.open=k;$('rightView').dataset.open='e'+j;
 slide.value=50;slide.oninput()
};
let plan=2;
function loadPlan(i){
 plan=(i+9)%9;
 let x=L[plan];
 const k='p'+plan;
 setpic($('planImg'),k);$('plan').dataset.open=k;$('level').textContent=x[1]+' · '+x[2]+' m';
 selectGroup('[data-p]','p',String(plan))
}
for(const b of all('[data-p]'))b.onclick=()=>loadPlan(+b.dataset.p);
$('back').onclick=()=>loadPlan(plan-1);$('ahead').onclick=()=>loadPlan(plan+1);loadPlan(plan);
for(const b of all('[data-sel]'))b.onclick=()=>{
 const k=b.dataset.sel;selectGroup('[data-sel]','sel',k);$('bshow').dataset.open=k;setpic($('bimImg'),k)
};
function rows(tag,arr){return '<tr>'+arr.map(x=>'<'+tag+'>'+x+'</'+tag+'>').join('')+'</tr>'}
let pos=0, step=6;
function renderTable(){
 const index=$('schedule').selectedIndex,rs=schedules[index];
 $('atop').innerHTML=rows('th',[index?'Abbinamento':'Tipologia','N.']);
 $('alist').innerHTML=rs.slice(pos,pos+step).map(r=>rows('td',r)).join('');
 $('prerow').disabled=pos===0;$('nextrow').disabled=pos+step>=rs.length;
 $('meter').textContent=(pos+1)+'–'+Math.min(pos+step,rs.length)+' di '+rs.length+' righe';
 $('abnote').textContent=index?'Ogni riga raggruppa le parti che hanno gli stessi materiali. Le attribuzioni sono indicative.':'Le sei logge hanno 30 colonne ciascuna. Le colonnine della cella campanaria sono conteggiate a parte.';
}
$('schedule').onchange=()=>{pos=0;renderTable()};
$('prerow').onclick=()=>{pos-=step;renderTable()};$('nextrow').onclick=()=>{pos+=step;renderTable()};renderTable();
const groups=[['points','e2','points1','e1'],['e1','e2','s1','s2'],L.map((_,j)=>'p'+j),['iso','scale','crown'],['cut','loggia','full'],['t1','t2','t3'],['render','full','iso']];

let gallery=groups[0],cur=0,scale=1,tx=0,ty=0,last=null,down=null,tap=null;
const clamp=(a,b,c)=>Math.min(c,Math.max(b,a));
function draw(){
 let w=pane.clientWidth,h=pane.clientHeight;
 let r=Math.min(w/(big.naturalWidth||w),h/(big.naturalHeight||h));
 let xx=Math.max(0,((big.naturalWidth||w)*r*scale-w)/2),yy=Math.max(0,((big.naturalHeight||h)*r*scale-h)/2);
 tx=clamp(tx,-xx,xx);ty=clamp(ty,-yy,yy);
 big.style.transform='translate('+tx+'px,'+ty+'px) scale('+scale+')';pane.classList.toggle('tp-moving',scale>1);
 $('fit').textContent=Math.round(100*scale)+'%';$('minus').disabled=scale<=1;$('plus').disabled=scale>=12
}
function zoom(z,x=0,y=0){const prev=scale;scale=clamp(z,1,12);tx=x-(x-tx)*scale/prev;ty=y-(y-ty)*scale/prev;draw()}
function reset(){scale=1;tx=0;ty=0;draw()}
function show(i){
 cur=(i+gallery.length)%gallery.length;
 const k=gallery[cur];pt.clear();last=down=tap=null;
 setpic(big,k);$('vtitle').textContent=names[k];reset()
}
function openView(k,source){
 let j=source?.closest('.tp-four')?1:source?.closest('.tp-triptych')?7:groups.findIndex(l=>l.includes(k));
 gallery=j===7?['points','iso','full','render']:groups[j];if(!gallery)return;
 document.body.classList.add('tp-lock');modal.showModal();show(gallery.indexOf(k));$('closebtn').focus({preventScroll:true})
}
for(const b of all('[data-open]'))b.onclick=()=>openView(b.dataset.open,b);
big.onload=draw;
modal.onclose=()=>{document.body.classList.remove('tp-lock');pt.clear();big.removeAttribute('src');if(location.hash.startsWith('#tp-vista-'))history.replaceState(null,'','#torre-di-pisa')};
$('closebtn').onclick=()=>modal.close();
$('vprev').onclick=()=>show(cur-1);$('vnext').onclick=()=>show(cur+1);$('fit').onclick=reset;
$('plus').onclick=()=>zoom(scale*1.6);$('minus').onclick=()=>zoom(scale/1.6);
window.addEventListener('keydown',e=>{
 if(!modal.open)return;
 if(e.key==='ArrowRight')show(cur+1);else if(e.key==='ArrowLeft')show(cur-1);else if(e.key==='+'||e.key==='=')zoom(scale*1.6);else if(e.key==='-')zoom(scale/1.6);else if(e.key==='0')reset();else return;
 e.preventDefault()
});
function point(e){let r=pane.getBoundingClientRect();return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]}
function pose(){let [a,b]=Array.from(pt.values());if(!a)return null;if(!b)return [a[0],a[1],0];return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]}
pane.addEventListener('wheel',e=>{e.preventDefault();zoom(scale*Math.exp(-e.deltaY*.002),...point(e))},{passive:false});
pane.onpointerdown=e=>{
 if(e.button!==0)return;pane.setPointerCapture(e.pointerId);pt.set(e.pointerId,point(e));last=pose();down=pt.size===1?last:null
};
pane.onpointermove=e=>{
 if(!pt.has(e.pointerId))return;pt.set(e.pointerId,point(e));let n=pose();
 tx+=n[0]-last[0];ty+=n[1]-last[1];
 if(pt.size>1&&last[2]>0)zoom(scale*n[2]/last[2],n[0],n[1]);else draw();last=n
};
pane.onpointerup=e=>{
 if(!pt.has(e.pointerId))return;let [x,y]=point(e);pt.delete(e.pointerId);
 if(down&&!pt.size){
  let dx=x-down[0],dy=y-down[1];
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6&&scale===1)show(cur+(dx<0?1:-1));
  else if(Math.hypot(dx,dy)<8){
   let now=Date.now();
   if(e.pointerType==='mouse'||(tap&&now-tap[0]<360&&Math.hypot(x-tap[1],y-tap[2])<36)){if(scale>1)reset();else zoom(2.6,x,y);tap=null}
   else tap=[now,x,y]
  }
 }
 down=null;last=pose()
};
pane.onpointercancel=e=>{pt.delete(e.pointerId);down=null;last=pose()};window.addEventListener('resize',()=>{if(modal.open)draw()});
function anchor(){if(location.hash.startsWith('#tp-vista-')){let k=location.hash.slice(10);if(Object.prototype.hasOwnProperty.call(names,k)&&!modal.open){root.closest("details").open=true;root.scrollIntoView();openView(k)}}}
window.addEventListener('hashchange',anchor);anchor();
$('closebtn').addEventListener('touchend',e=>{
 if(!modal.open||e.changedTouches.length!==1||e.touches.length)return;
 const t=e.changedTouches[0],r=$('closebtn').getBoundingClientRect();
 if(t.clientX>=r.left && t.clientX<=r.right && t.clientY>=r.top && t.clientY<=r.bottom){ e.preventDefault();modal.close() }
},{passive:false});

})();
