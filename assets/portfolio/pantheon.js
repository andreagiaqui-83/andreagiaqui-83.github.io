// Pantheon. Le immagini complete si caricano nel visore su richiesta.
(()=>{
'use strict';
const root=document.getElementById('pantheon');
if(!root)return;
const $=s=>document.getElementById('pn-'+s),all=s=>Array.from(root.querySelectorAll(s));
const modal=$('viewer'),big=$('big'),pane=$('pane'),pt=new Map;
const names={
 "iso": "AutoCAD 3D · Vista da nord-ovest",
 "retro": "AutoCAD 3D · Vista da sud-est",
 "tetto": "AutoCAD 3D · Vista dall’alto",
 "oculo": "AutoCAD 3D · Intradosso della cupola",
 "m9": "IFC · Spaccato lungo l’asse A–A",
 "m1": "IFC · Assonometria da nord-est",
 "m2": "IFC · Pianta a quota +1,35 m",
 "render": "Render 5K · Il pronao da nord-ovest",
 "d1": "01 · Piano terreno",
 "d2": "02 · Coperture",
 "n2": "Nuvola E57 · Coperture",
 "d3": "03 · Prospetto nord",
 "n3": "Nuvola E57 · Prospetto nord",
 "d4": "04 · Prospetto sud",
 "d5": "05 · Prospetto est",
 "d6": "06 · Prospetto ovest",
 "d7": "07 · Sezione A–A",
 "n7": "Nuvola E57 · Sezione A–A",
 "d8": "08 · Sezione B–B",
 "n8": "Nuvola E57 · Sezione B–B",
 "d9": "09 · A–A dai solidi 3D",
 "d10": "10 · B–B dai solidi 3D",
 "b1": "B01 · Assonometria da nord-est",
 "b2": "B02 · Piano terreno",
 "b3": "B03 · Coperture",
 "b4": "B04 · Prospetto nord",
 "b5": "B05 · Prospetto sud",
 "b6": "B06 · Prospetto est",
 "b7": "B07 · Prospetto ovest",
 "b8": "B08 · Sezione A–A",
 "b9": "B09 · Spaccato assonometrico",
 "b10": "B10 · Colonne",
 "b11": "B11 · Ambienti e materiali",
 "b12": "B12 · Elementi e tipi"
};
const schedules=[
 [
  [
   "Categoria",
   "Tipi",
   "Elementi"
  ],
  [
   [
    "Particolari",
    56,
    823
   ],
   [
    "Rivestimenti",
    16,
    283
   ],
   [
    "Membrature",
    18,
    87
   ],
   [
    "Travi",
    13,
    79
   ],
   [
    "Colonne",
    6,
    46
   ],
   [
    "Finestre",
    8,
    45
   ],
   [
    "Murature",
    20,
    29
   ],
   [
    "Solai e coperture",
    14,
    26
   ],
   [
    "Balaustre",
    2,
    3
   ],
   [
    "Rampe",
    2,
    3
   ],
   [
    "Arredi fissi",
    2,
    2
   ],
   [
    "Porte",
    2,
    2
   ]
  ],
  "1.428 elementi ripartiti in 159 tipi. Più elementi dello stesso tipo possono avere dimensioni diverse."
 ],
 [
  [
   "Ambiente",
   "Area netta (m²)",
   "H rif. (m)"
  ],
  [
   [
    "Pronao",
    "520,26",
    "25,19"
   ],
   [
    "Ingresso",
    "58,92",
    "20,94"
   ],
   [
    "Vestibolo",
    "46,27",
    "17,98"
   ],
   [
    "Aula circolare",
    "1.429,88",
    "43,15"
   ],
   [
    "Cappella NE",
    "38,77",
    "18,28"
   ],
   [
    "Cappella E",
    "29,56",
    "18,84"
   ],
   [
    "Cappella SE",
    "39,18",
    "18,82"
   ],
   [
    "Abside",
    "35,09",
    "16,79"
   ],
   [
    "Cappella SO",
    "39,16",
    "18,91"
   ],
   [
    "Cappella O",
    "30,06",
    "18,47"
   ],
   [
    "Cappella NO",
    "38,72",
    "18,47"
   ]
  ],
  "Le superfici nette escludono l’impronta dei fusti. L’altezza è quella di riferimento per ciascuno spazio."
 ],
 [
  [
   "Zona",
   "Fusto",
   "Colonne"
  ],
  [
   [
    "Aula",
    "Giallo antico",
    8
   ],
   [
    "Edicole",
    "Rosso antico",
    8
   ],
   [
    "Edicole",
    "Granito grigio",
    8
   ],
   [
    "Pronao",
    "Granito grigio",
    8
   ],
   [
    "Pronao",
    "Granito rosato",
    8
   ],
   [
    "Aula",
    "Pavonazzetto",
    6
   ]
  ],
  "46 colonne raggruppate per zona e materiale del fusto. La tavola B10 riporta le dimensioni di ciascuna colonna."
 ],
 [
  [
   "Materiale",
   "Elementi"
  ],
  [
   [
    "Pietra chiara",
    "628"
   ],
   [
    "Marmo bianco",
    "357"
   ],
   [
    "Manto metallico",
    "115"
   ],
   [
    "Granito grigio",
    "77"
   ],
   [
    "Giallo antico",
    "68"
   ],
   [
    "Pavonazzetto",
    "58"
   ],
   [
    "Chiusura in ombra",
    "44"
   ],
   [
    "Piombo in lastre",
    "43"
   ],
   [
    "Porfido rosso",
    "42"
   ],
   [
    "Legno di copertura",
    "36"
   ],
   [
    "Ferro brunito",
    "30"
   ],
   [
    "Muratura da verificare",
    "26"
   ],
   [
    "Bronzo patinato",
    "21"
   ],
   [
    "Intonaco chiaro",
    "20"
   ],
   [
    "Laterizio a vista",
    "17"
   ],
   [
    "Granito rosato",
    "8"
   ],
   [
    "Rosso antico",
    "8"
   ],
   [
    "Pietra di pavimento",
    "3"
   ],
   [
    "Chiusura da verificare",
    "3"
   ],
   [
    "Conglomerato romano",
    "1"
   ]
  ],
  "Un elemento può comprendere più materiali. Le quantità delle righe non si sommano. Le attribuzioni sono indicative."
 ],
 [
  [
   "Disegno",
   "Materiale",
   "Moduli"
  ],
  [
   [
    "Quadrato",
    "Granito grigio",
    32
   ],
   [
    "Disco",
    "Granito grigio",
    29
   ],
   [
    "Quadrato",
    "Porfido rosso",
    19
   ],
   [
    "Disco",
    "Porfido rosso",
    15
   ],
   [
    "Disco",
    "Giallo antico",
    4
   ]
  ],
  "99 moduli del pavimento, di cui 51 a quadrato e 48 a disco. La posizione dei singoli materiali è indicativa."
 ],
 [
  [
   "Classe IFC",
   "Tipi",
   "Varianti"
  ],
  [
   [
    "IfcDiscreteAccessory",
    56,
    140
   ],
   [
    "IfcWall",
    20,
    25
   ],
   [
    "IfcMember",
    18,
    59
   ],
   [
    "IfcCovering",
    16,
    164
   ],
   [
    "IfcSlab",
    14,
    26
   ],
   [
    "IfcBeam",
    13,
    46
   ],
   [
    "IfcWindow",
    8,
    42
   ],
   [
    "IfcColumn",
    6,
    46
   ],
   [
    "IfcFurnishingElement",
    2,
    2
   ],
   [
    "IfcRailing",
    2,
    2
   ],
   [
    "IfcDoor",
    2,
    2
   ],
   [
    "IfcStairFlight",
    2,
    3
   ]
  ],
  "Un tipo può includere più varianti geometriche. Le colonne del pronao, ad esempio, appartengono a due tipi."
 ],
 [
  [
   "Materiale",
   "Parti"
  ],
  [
   [
    "Marmo bianco",
    774
   ],
   [
    "Pietra chiara",
    641
   ],
   [
    "Piombo in lastre",
    117
   ],
   [
    "Manto metallico",
    115
   ],
   [
    "Bronzo patinato",
    91
   ],
   [
    "Granito grigio",
    77
   ],
   [
    "Giallo antico",
    68
   ],
   [
    "Pavonazzetto",
    58
   ],
   [
    "Ferro brunito",
    46
   ],
   [
    "Chiusura in ombra",
    44
   ],
   [
    "Porfido rosso",
    42
   ],
   [
    "Legno di copertura",
    36
   ],
   [
    "Muratura da verificare",
    26
   ],
   [
    "Intonaco chiaro",
    20
   ],
   [
    "Laterizio a vista",
    17
   ],
   [
    "Rosso antico",
    8
   ],
   [
    "Granito rosato",
    8
   ],
   [
    "Chiusura da verificare",
    3
   ],
   [
    "Pietra di pavimento",
    3
   ],
   [
    "Conglomerato romano",
    1
   ]
  ],
  "2.195 parti geometriche. Lo stesso elemento può essere composto da più parti, anche dello stesso materiale."
 ]
];
const url=(key,thumb=false)=>'/assets/portfolio/pantheon/'+key+(thumb?'-sm':'')+'.webp';
function setpic(el,k){
 const src=url(k,el!==big);
 if(el.getAttribute('src')!==src)el.src=src;
 el.alt=names[k];el.dataset.key=k;
 el.classList.toggle('pn-clay',['iso','retro','tetto','oculo'].includes(k));
 el.classList.toggle('pn-photo',k==='render');
}
function selectGroup(selector,attr,key){
 all(selector).forEach(b=>b.setAttribute("aria-pressed",b.dataset[attr]===key))
}
const orbit=$('orbit');
let frame=0,grab=null;
function turn(v){
 frame=(v%24+24)%24;
 const spin=$('spin'),src=url('g'+frame);
 if(spin.getAttribute('src')!==src)spin.src=src;
 orbit.setAttribute('aria-valuenow',frame*15);orbit.setAttribute('aria-valuetext',frame*15+' gradi')
}
// Fetch the other angles only when a visitor rotates the model.
let primed=false;
function prepareTurn(){
 if(primed || navigator.connection?.saveData)return;
 primed=true;
 for(let i=1;i<24;i++){
  const image=new Image();
  image.fetchPriority='low';image.src=url('g'+i)
 }
}
for(const btn of [orbit,$('gprev'),$('gnext')]){
 btn.addEventListener('pointerdown',prepareTurn,{once:true});
 btn.addEventListener('keydown',prepareTurn,{once:true})
}

$('gprev').onclick=()=>turn(frame-1);$('gnext').onclick=()=>turn(frame+1);
orbit.onpointerdown=e=>{if(e.button!==0||grab)return;orbit.setPointerCapture(e.pointerId);grab=[e.pointerId,e.clientX,frame]};
orbit.onpointermove=e=>{if(grab&&e.pointerId===grab[0])turn(grab[2]+Math.round((e.clientX-grab[1])*18/orbit.clientWidth))};
orbit.onpointerup=e=>{if(grab&&e.pointerId===grab[0]&&Math.abs(e.clientX-grab[1])<4)turn(frame+1);grab=null};
orbit.onpointercancel=orbit.onlostpointercapture=()=>grab=null;
orbit.onkeydown=e=>{
 let v={ArrowRight:frame+1,ArrowUp:frame+1,ArrowLeft:frame-1,ArrowDown:frame-1,Home:0,End:23}[e.key];
 if(v!==undefined){e.preventDefault();turn(v)}
};
const clip=$('clip'),slide=$('slide');
slide.oninput=()=>{clip.style.setProperty('--x',slide.value+'%');slide.setAttribute('aria-valuetext',slide.value+'% nuvola, '+(100-slide.value)+'% AutoCAD')};
const captions={'7':'A–A · Dall’abside al pronao, attraverso l’oculo','8':'B–B · L’aula e le cappelle laterali','3':'Nord · Il frontone e il colonnato del pronao','2':'Coperture · L’oculo e i gradoni concentrici'};
function compare(j){
 selectGroup('[data-side]','side',j);
 setpic($('cloud'),'n'+j);setpic($('line'),'d'+j);
 $('leftView').dataset.open='n'+j;$('rightView').dataset.open='d'+j;
 $('comparetext').textContent=captions[j];
 slide.value=50;slide.oninput()
}
for(const b of all('[data-side]'))b.onclick=()=>compare(b.dataset.side);
compare('7');
for(const area of ['cad2','tavole']){
 function series(v){
  selectGroup('#pn-'+area+' [data-set]','set',v)
  for(const z of all('#pn-'+area+' [data-series]'))z.hidden=z.dataset.series!==v;
 }
 const keys=all('#pn-'+area+' [data-set]');
 for(const b of keys)b.onclick=()=>series(b.dataset.set);
 series(keys[0].dataset.set)
}
const notes={m9:'Il piano A–A attraversa il portale, l’oculo e l’abside.',m1:'Vista da nord-est del raccordo tra il pronao e la rotonda.',m2:'Taglio a quota +1,35 m. Nel pavimento si distinguono 51 quadrati e 48 dischi.'};
function model(k){
 selectGroup('[data-sel]','sel',k);$('bshow').dataset.open=k;setpic($('bimImg'),k);$('bnote').textContent=notes[k]
}
for(const b of all('[data-sel]'))b.onclick=()=>model(b.dataset.sel);
model('m9');
function rows(tag,arr){let r=document.createElement('tr');for(const v of arr){const c=document.createElement(tag);c.textContent=v;if(tag==='th')c.scope='col';r.append(c)}return r}
let pos=0,step=6;
function renderTable(){
 const index=$('schedule').selectedIndex,[heads,rs,note]=schedules[[2,1,0,3,4,5,6][index]];
 $('atop').replaceChildren(rows('th',heads));
 $('alist').replaceChildren(...rs.slice(pos,pos+step).map(r=>rows('td',r)));
 $('prerow').disabled=pos===0;$('nextrow').disabled=pos+step>=rs.length;
 $('meter').textContent=(pos+1)+'–'+Math.min(pos+step,rs.length)+' di '+rs.length+' righe';
 $('abnote').textContent=note
}
$('schedule').onchange=()=>{pos=0;renderTable()};
$('prerow').onclick=()=>{pos-=step;renderTable()};$('nextrow').onclick=()=>{pos+=step;renderTable()};renderTable();
const groups=[['d1','d2','d3','d4','d5','d6','d7','d8','d9','d10'],['iso','retro','tetto','oculo'],['m9','m1','m2'],Array.from({length:12},(_,i)=>'b'+(i+1)),['render','m1','iso'],['n7','d7','n8','d8','n3','d3','n2','d2']];

let gallery=groups[0],cur=0,scale=1,tx=0,ty=0,last=null,down=null,tap=null;
const clamp=(a,b,c)=>Math.min(c,Math.max(b,a));
function draw(){
 let w=pane.clientWidth,h=pane.clientHeight;
 let r=Math.min(w/(big.naturalWidth||w),h/(big.naturalHeight||h));
 let xx=Math.max(0,((big.naturalWidth||w)*r*scale-w)/2),yy=Math.max(0,((big.naturalHeight||h)*r*scale-h)/2);
 tx=clamp(tx,-xx,xx);ty=clamp(ty,-yy,yy);
 big.style.transform='translate('+tx+'px,'+ty+'px) scale('+scale+')';pane.classList.toggle('pn-moving',scale>1);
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
 gallery=source?.dataset.group==='cmp'?groups[5]:groups.find(l=>l.includes(k));if(!gallery)return;
 document.body.classList.add('pn-lock');modal.showModal();show(gallery.indexOf(k));$('closebtn').focus({preventScroll:true})
}
for(const b of all('[data-open]'))b.onclick=()=>openView(b.dataset.open,b);
big.onload=draw;
modal.onclose=()=>{
 document.body.classList.remove('pn-lock');pt.clear();big.removeAttribute('src');
 if(location.hash.startsWith('#pn-vista-'))history.replaceState(null,'','#pantheon')
};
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
function anchor(){
 const prefix='#pn-vista-';
 if(!location.hash.startsWith(prefix))return;
 const k=location.hash.slice(prefix.length);
 if(!Object.prototype.hasOwnProperty.call(names,k)||modal.open)return;
 // Il link alla singola tavola rispetta la finestra delle preferenze al primo accesso.
 if(document.querySelector('dialog.ag-consent[open]')){
  document.addEventListener('ag:consentclose',anchor,{once:true});
  return
 }
 root.closest('details').open=true;root.scrollIntoView();openView(k)
}
window.addEventListener('hashchange',anchor);anchor();
$('closebtn').addEventListener('touchend',e=>{
 if(!modal.open||e.changedTouches.length!==1||e.touches.length)return;
 const t=e.changedTouches[0],r=$('closebtn').getBoundingClientRect();
 if(t.clientX>=r.left && t.clientX<=r.right && t.clientY>=r.top && t.clientY<=r.bottom){ e.preventDefault();modal.close() }
},{passive:false});

})();
