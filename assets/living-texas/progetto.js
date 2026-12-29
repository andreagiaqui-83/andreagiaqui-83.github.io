(()=>{
'use strict';
const $=id=>document.getElementById(id), q=(s,r=document)=>[...r.querySelectorAll(s)], assets=Object.create(null), records=[{"title":"Edificio","total":1913,"rows":[["Pareti e rivestimenti",495],["Telai e vetri",569],["Doghe e controsoffitti",437],["Scale, parapetti e pedane",170],["Pilastri e solai",76],["Porte, porte di ascensore e accessori",166]]},{"title":"Contesto","total":4315,"rows":[["Telai",2551],["Vetri",947],["Pannelli",567],["Moduli in laterizio",157],["Profili di bordo",89],["Porzioni di solaio",4]]}];
const names={
 atrio:['R.02','Atrio e scala principale'], esterno:['R.01','Ingresso e fronte in laterizio'],
 p1:['P.01','Livello 1 · Aule e atrio'],p2:['P.02','Livello 2 · Galleria'],p3:['P.03','Livello 3 · Sale e distribuzione'],
 aa:['A–A','Sezione longitudinale'],bb:['B–B','Sezione trasversale'],
 nord:['P.07','Fronte nord'],sud:['P.07','Fronte sud'],west:['P.08','Testata ovest'],east:['P.08','Testata est'],
 l4:['P.06','Solaio L4 dal modello IFC'],
 long:['A–A','Atrio e rampe'],trasv:['B–B','Aula e sala riunioni'],ovest:['3D','Settore ovest'],l1:['3D','Primo livello senza controsoffitti']
};
const labels={atr:'Sezione della scala',aule:'Pianta delle aule'};
const words={atr:'Segui la prima rampa fino al pianerottolo. La nuvola mostra il profilo dei gradini. Il modello IFC ha permesso di ricostruire gli spessori dei solai.',aule:'Nella pianta del primo livello il corridoio cambia direzione davanti alle aule. Le due porte si aprono lungo la stessa parete inclinata.'};
for(const [k,l] of Object.entries(labels)){names['pt'+k]=['Nuvola',l];names['dx'+k]=['CAD',l]}
const root='/assets/living-texas/';
const spins=Array.from({length:24},(_,i)=>'spin'+i);
spins.forEach((s,i)=>names[s]=['IFC','Settore ovest · '+i*15+'°']);
for (const k of Object.keys(names)) assets[k]=root+(k.startsWith('spin')?k.slice(4).padStart(2,'0'):k)+'.webp';
const galleryGroups=[['atrio','esterno'],['ptatr','dxatr','ptaule','dxaule'],['p1','p2','p3','aa','bb','nord','sud','west','east','l4'],['long','trasv','ovest','l1'],spins];
const cad=[
  [
    "Piante",
    "Al primo livello, le aule si affacciano sul corridoio accanto alla scala. Al secondo la galleria segue il vuoto dell’atrio. Al terzo si leggono le sale e gli spazi di distribuzione."
  ],
  [
    "Sezioni",
    "Le due sezioni dal modello 3D collegano le piante. La distanza tra i piani è di 5,08 m. Il pavimento del primo livello è a −1,11 m rispetto allo zero del rilievo."
  ],
  [
    "Prospetti",
    "Ho usato le quote dei solai del modello IFC e i tratti di facciata visibili dall’interno. Per le parti esterne prive di rilievo ho stimato le proporzioni dai riferimenti fotografici."
  ],
  [
    "Solaio L4",
    "L’impronta del solaio sopra il terzo livello proviene dal modello IFC. Mostra il bordo e i vani di passaggio. I dati disponibili non descrivono la distribuzione del piano superiore."
  ]
];
const tabs=$('cadtabs');
cad.forEach(([title,desc],i)=>{
 const btn=document.createElement('button');
 btn.textContent=title;
 btn.setAttribute('aria-controls','cad-'+i);
 btn.onclick=()=>{
  Array.from(tabs.children).forEach((el,j)=>{
   el.setAttribute('aria-pressed',String(i===j));$('cad-'+j).hidden=i!==j;
  });
  $('caddesc').textContent=desc
 };
 tabs.append(btn);
});
tabs.firstElementChild.click();
q('.txswitch button').forEach(t=>t.onclick=()=>{
 const cover=$('cover'),k=cover.dataset.open==='atrio'?'esterno':'atrio';
 cover.dataset.open=k;cover.setAttribute('aria-label','Ingrandisci '+names[k][1]);const coverImg=cover.querySelector('img');coverImg.srcset=root+k+'-small.webp 540w, '+root+k+'-card.webp 960w';coverImg.src=root+k+'-card.webp';cover.querySelector('img').alt=names[k][1];
 $('cvlabel').innerHTML=k==='atrio'?'<b>01 / 02</b> Render dell’atrio':'<b>02 / 02</b> Render esterno'
});
$('divide').oninput=e=>$('cmp').style.setProperty('--div',e.target.value+'%');
q('#pairs button').forEach(t=>t.onclick=()=>{
 const key=t.dataset.pair;
 q('#pairs button').forEach(a=>a.setAttribute('aria-pressed',String(t===a)));
 $('after').src=assets['dx'+key];$('before').src=assets['pt'+key];
 $('cmpdesc').textContent=words[key];$('cmp').setAttribute('data-mode',key);
 $('c1').dataset.open='pt'+key;$('c2').dataset.open='dx'+key;
 $('after').alt=names['dx'+key].join(' · ');$('before').alt=names['pt'+key].join(' · ');
 $('divide').value=44;$('cmp').style.setProperty('--div','44%')
});document.querySelector('#pairs button').click();
let frame=0,grab=null;const orbit=$('orbit');
function rotate(n){
 frame=((n%24)+24)%24;$('spin').src=assets[spins[frame]];$('angle').textContent=frame*15+'°';orbit.setAttribute('aria-valuenow',frame*15);orbit.setAttribute('aria-valuetext',frame*15+' gradi')
}
rotate(0);$('rprev').onclick=()=>rotate(frame-1);$('rnext').onclick=()=>rotate(frame+1);
orbit.onpointerdown=e=>{orbit.setPointerCapture(e.pointerId);grab=[e.clientX,frame]};
orbit.onpointermove=e=>{if(grab)rotate(grab[1]+Math.round((e.clientX-grab[0])/(orbit.clientWidth/18)))};
orbit.onpointerup=orbit.onpointercancel=()=>grab=null;
orbit.onkeydown=e=>{let num={ArrowRight:frame+1,ArrowLeft:frame-1,ArrowUp:frame+1,ArrowDown:frame-1,Home:0,End:23}[e.key];if(num!==undefined){e.preventDefault();rotate(num)}};
$('spinopen').onclick=()=>openImage(spins[frame]);
const icon=n=>'<svg aria-hidden="true"><use href="#'+n+'"/></svg>';
const it=n=>Number(n).toLocaleString('it-IT');
$('schedule').onchange=()=>{
 const n=$('schedule').selectedIndex,r=records[n];
 const desc=['Il totale comprende gli elementi del settore ovest e il solaio superiore L4.','Le quantità descrivono la suddivisione del modello indicativo delle facciate e dei solai orientali.','Seleziona un ambiente per aprire la pianta. Per C106 la superficie è stimata e comprende la pedana.'][n];
 const rows=n<2?r.rows.map(([label,count])=>[label,it(count)]):[['CR102','L1','124,57','3,04'],['C106','L1','≈ 182,87','3,02–3,51'],['C102','L3','44,98','3,04–3,63'],['C110','L3','30,83','3,04–3,63']];
 $('table').innerHTML='<table><thead><tr>'+(n<2?['Gruppo','Elementi']:['Vano','Liv.','Area m²','Altezza m']).map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((v,i)=>'<td>'+(n===2&&!i?'<button data-room="'+v+'" data-open="p'+row[1].slice(1)+'">'+v+' '+icon('out')+'</button>':v)+'</td>').join('')+'</tr>').join('')+'</tbody>'+(n===2?'':'<tfoot><tr><th scope="row">Totale</th><th>'+it(r.total)+'</th></tr></tfoot>')+'</table><p class="txsmall">'+desc+'</p>'
};$('schedule').onchange();
const dlg=$('gallery'),stage=$('canvas'),pic=$('big'),pts=new Map();
let key='',seq=[],factor=1,x=0,y=0,fromHistory=false,anchor='',backFocus,base=null,dragged=false,room=null;
const clamp=(v,b)=>Math.max(-b,Math.min(v,b));
function size(){
 const w=stage.clientWidth,h=stage.clientHeight,r=Math.min(w/(pic.naturalWidth||w),h/(pic.naturalHeight||h));return [w,h,pic.naturalWidth*r,pic.naturalHeight*r]
}
function apply(){
 const [w,h,W,H]=size();
 x=clamp(x,Math.max(0,(W*factor-w)/2));y=clamp(y,Math.max(0,(H*factor-h)/2));
 pic.style.transform='translate('+x+'px,'+y+'px) scale('+factor+')';$('reset').textContent=Math.round(factor*100)+'%';
 $('plus').disabled=factor>=12;$('minus').disabled=factor<=1;stage.style.cursor=factor>1?'grab':'zoom-in'
}
function fit(){factor=1;x=0;y=0;apply()}
function zoom(f,cx=0,cy=0){
 f=Math.min(12,Math.max(1,f));x=cx+(x-cx)*f/factor;y=cy+(y-cy)*f/factor;factor=f;apply()
}
function hash(k,replace){
 try{history[replace?'replaceState':'pushState'](null,'',location.href.split('#')[0]+(k?'#'+k:''))}catch{}
}
function openImage(k,linked=false,which=null){
 if(!Object.hasOwn(names,k))return;
 if(!dlg.open){backFocus=document.activeElement;anchor=linked?'':location.hash.slice(1);fromHistory=!linked;dlg.showModal();$('gx').focus();document.body.style.overflow='hidden'}
 key=k;seq=galleryGroups.find(s=>s.includes(k));room=which;pts.clear();
 $('picturetitle').textContent=names[k].join(' · ')+(room?' · '+room:'');
 pic.alt=names[k].join(' · ');pic.onload=()=>{
 fit();if(room){let a={CR102:[.21,.69],C106:[.41,.69],C102:[.089,.27],C110:[.365,.22]}[room];let [w,h,W,H]=size();factor=Math.min(5,Math.max(2.2,w/W*(w<600?4.3:2.35)));x=(.5-a[0])*W*factor;y=(.5-a[1])*H*factor;apply()}
 };
 pic.src=assets[k];fit();if(!linked)hash('tavola-'+key,location.hash.startsWith('#tavola-'))
}
function closeImage(sync=true){if(!dlg.open)return;dlg.close();document.body.style.overflow='';if(sync&&location.hash.startsWith('#tavola-')){if(fromHistory)history.back();else hash(anchor,true)}if(backFocus)backFocus.focus({preventScroll:true})}
function step(n){openImage(seq[(seq.indexOf(key)+n+seq.length)%seq.length])}
$('texas').addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();openImage(b.dataset.open,false,b.dataset.room)}});
$('gx').onclick=()=>closeImage();dlg.oncancel=e=>{e.preventDefault();closeImage()};
$('gprev').onclick=()=>step(-1);$('gnext').onclick=()=>step(1);
$('minus').onclick=()=>zoom(factor/1.45);$('plus').onclick=()=>zoom(factor*1.45);$('reset').onclick=fit;
window.addEventListener('keydown',e=>{if(!dlg.open){if(e.key==='Escape')closeNav();return}
 let fn={ArrowLeft:()=>step(-1),ArrowRight:()=>step(1),'+':()=>zoom(factor*1.45),'-':()=>zoom(factor/1.45),'0':fit}[e.key];if(fn){e.preventDefault();fn()}});
function sync(){let h=location.hash.slice(1);if(h.startsWith('tavola-')&&Object.hasOwn(names,h.slice(7)))openImage(h.slice(7),true);else closeImage(false)}
window.addEventListener('hashchange',sync);sync();
window.addEventListener('resize',()=>{if(dlg.open)apply()});
function loc(e){let b=stage.getBoundingClientRect();return [e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2]}
function coords(){
 const [[u,v],[p,q]=[u,v]]=[...pts.values()];return [(u+p)/2,(v+q)/2,Math.max(1,Math.hypot(u-p,v-q))]
}
function begin(){if(!pts.size)return;const [cx,cy,d]=coords();base={cx,cy,d,x,y,factor}}
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,loc(e));dragged=pts.size>1;begin()};
stage.onpointermove=e=>{
 if(!pts.has(e.pointerId))return;pts.set(e.pointerId,loc(e));let [cx,cy,d]=coords(),z=base;
 if(Math.hypot(cx-z.cx,cy-z.cy)>5)dragged=true;
 factor=Math.max(1,Math.min(12,z.factor*d/z.d));x=cx+(z.x-z.cx)*factor/z.factor;y=cy+(z.y-z.cy)*factor/z.factor;apply()
};
let lastTap=0;
stage.onpointerup=e=>{
 if(!pts.has(e.pointerId))return;const [cx,cy]=loc(e);pts.delete(e.pointerId);
 if(pts.size){dragged=true;begin();return}
 if(dragged&&factor===1&&base.factor===1&&Math.abs(cx-base.cx)>65&&Math.abs(cx-base.cx)>1.4*Math.abs(cy-base.cy))step(cx<base.cx?1:-1);
 else if(!dragged){const t=Date.now();if(e.pointerType==='mouse'||t-lastTap<310){if(factor===1)zoom(2.5,cx,cy);else fit();lastTap=0}else lastTap=t}
};
stage.onpointercancel=e=>{pts.delete(e.pointerId);begin()};
stage.addEventListener('wheel',e=>{e.preventDefault();zoom(factor*Math.exp(-e.deltaY*.0019),...loc(e))},{passive:false});
})();
