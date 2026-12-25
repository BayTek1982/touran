/* Bildkoordinaten beziehen sich auf 2576 x 1449. P: Teil -> [Bild, x, y, Ausschnittbreite, 1 = im Bild verdeckt] */
const W=2576,H=1449,$=i=>document.getElementById(i),T=Object.fromEntries(TEILE.map(t=>[t.id,t]));
const P={haube:['offen',740,235,1700],stossv:['zerlegt',560,1110,1300],grill:['zerlegt',400,985,1000],licht:['ganz',850,915,1000],kotfluegel:['ganz',1150,850,1300],spiegel:['ganz',1510,635,900],
tuerv:['offen',1800,850,1500],tuerh:['offen',2220,760,1500],klappe:['heck',1288,790,1900],rueck:['heck',1901,690,1100],stossh:['heck',1288,1185,1700],scheibe:['zerlegt',1090,370,1100],dach:['zerlegt',1500,145,1300],
raeder:['ganz',1185,1130,1100],bremsev:['zerlegt',1190,1200,700],bremseh:['zerlegt',1880,1045,700],sitz1:['zerlegt',1490,440,900],sitz2:['zerlegt',1650,410,900],sitz3:['zerlegt',1755,355,900],
lenkrad:['cockpit',628,805,1500],cockpit:['cockpit',1457,725,1900],batterie:['motor',1876,459,1200],luft:['motor',1868,741,1300],kuehler:['zerlegt',645,930,900],ansaug:['motor',1626,435,1200],turbo:['zerlegt',810,860,700,1],abgasr:['zerlegt',850,880,700,1],
abgas:['zerlegt',1300,1092,1300],tank:['zerlegt',1510,1035,1000],wellen:['zerlegt',865,1078,800],dsg:['zerlegt',942,887,700],riemen:['zerlegt',752,855,700,1],kopf:['zerlegt',845,810,700,1],block:['zerlegt',835,875,700,1],kurbel:['zerlegt',835,890,700,1],
lenkung:['zerlegt',1030,1110,1000],achsev:['zerlegt',1150,1060,1000],achseh:['zerlegt',1800,1070,1000],rohbau:['zerlegt',1560,730,1700]};
const V=[['Vorne','ganz'],['Heck','heck'],['Motorraum','motor'],['Cockpit','cockpit'],['Geöffnet','offen'],['Zerlegt','zerlegt'],['Sitze','zerlegt',1580,420,900],['Fahrwerk','zerlegt',1400,1090,1500]];
const ORD=TEILE.map(t=>t.id),pic=$('pic'),dots=$('dots'),stage=$('stage');
const HD=['ganz','heck','motor','cockpit','offen','zerlegt'],hd=$('hd');let hdT=0;
let cur='haube',img='ganz',vw=0,view={x:W/2,y:H/2,w:W};
const G={body:'Karosserie',innen:'Innenraum',motor:'Motor und Antrieb',fahrwerk:'Fahrwerk und Unterboden'};
let mk=[];try{mk=JSON.parse(localStorage.getItem('touran-merk')||'[]').filter(i=>T[i])}catch(_){}
$('list').innerHTML=Object.keys(G).map(g=>`<li class="g">${G[g]}</li>`+TEILE.filter(t=>t.k===g).map(t=>`<li class="t" data-id="${t.id}"><button>${t.n}</button><label><input type="checkbox" aria-label="${t.n} merken" ${mk.includes(t.id)?'checked':''}></label></li>`).join('')).join('');
$('views').innerHTML=V.map((v,i)=>`<button data-i="${i}">${v[0]}</button>`).join('');
$('sym').innerHTML=SYMPTOME.map((s,i)=>`<button data-i="${i}" aria-pressed="false">${s[0]}<span>${s[1]}</span></button>`).join('');
dots.innerHTML=ORD.map(i=>`<button data-id="${i}" tabindex="-1" aria-label="${T[i].n}"><span>${T[i].n}</span></button>`).join('');
function merk(){try{localStorage.setItem('touran-merk',JSON.stringify(mk))}catch(_){}$('buyw').innerHTML=mk.length?`<ul id="buy">${mk.map(i=>`<li>${T[i].n}</li>`).join('')}</ul>`:'<p>Noch leer. Setze bei einem Bauteil einen Haken unter „Merken“, zum Beispiel wenn du es prüfen lassen willst.</p>';$('copy').disabled=!mk.length;$('cok').textContent=''}
function draw(now){
  view.w=Math.min(W,Math.max(500,view.w));const hh=view.w*H/W;view.x=Math.min(W-view.w/2,Math.max(view.w/2,view.x));view.y=Math.min(H-hh/2,Math.max(hh/2,view.y));
  const s=stage.clientWidth,k=W/view.w,q=s/view.w,x0=view.x-view.w/2,y0=view.y-hh/2;
  hd.style.transform=`scale(${s/6720})`; // Kacheln liegen in echten Bildpunkten, sonst rundet der Browser und es entstehen Kanten
  pic.classList.toggle('d',!!now);dots.classList.toggle('d',!!now);stage.classList.toggle('z',view.w<W-1);
  pic.style.transform=`translate(${-x0*q}px,${-y0*q}px) scale(${k})`;
  for(const b of dots.children){const p=P[b.dataset.id],x=(p[1]-x0)*q,y=(p[2]-y0)*q,on=b.dataset.id===cur&&vw<0;b.hidden=p[0]!==img||(p[4]&&!on)||x<0||y<0||x>s||y>s*H/W;b.style.display=b.hidden?'none':'';b.style.transform=`translate(${x}px,${y}px)`;b.className=(on?'on':'')+(x>s*.7?' r':x<s*.3?' l':'')+(y<50?' u':'')}
  for(const i of pic.querySelectorAll(':scope>img'))i.classList.toggle('on',i.id==='i-'+img);
  clearTimeout(hdT);hdT=setTimeout(scharf,now?160:60);
  document.querySelectorAll('#views button').forEach((b,i)=>b.setAttribute('aria-pressed',i===vw));$('zin').disabled=view.w<=500;$('zout').disabled=view.w>=W}
/* Scharfer Zoom: Bild liegt zusaetzlich als 6x4 Kacheln (6720x3780) in hd/, geladen wird nur der sichtbare Ausschnitt */
function scharf(){
  if(hd.dataset.b!==img){hd.textContent='';hd.dataset.b=img}
  if(!HD.includes(img)||stage.clientWidth*W/view.w*Math.min(devicePixelRatio||1,3)<2900)return;
  const hh=view.w*H/W,x0=(view.x-view.w/2)/W*6,x1=(view.x+view.w/2)/W*6,y0=(view.y-hh/2)/H*4,y1=(view.y+hh/2)/H*4;
  for(let x=Math.max(0,Math.floor(x0));x<Math.min(6,x1);x++)for(let y=Math.max(0,Math.floor(y0));y<Math.min(4,y1);y++){
    const n=img+'-'+x+'-'+y;if(hd.querySelector(`[data-n="${n}"]`))continue;
    const k=new Image();k.dataset.n=n;k.alt='';k.style.cssText=`left:${x*1120}px;top:${y*945}px;width:${x<5?1126:1120}px;height:${y<3?951:945}px`;
    k.onload=()=>k.classList.add('on');k.onerror=()=>k.remove();k.src='hd/'+n+'.jpg';hd.append(k)}}
function text(){const t=T[cur],i=ORD.indexOf(cur);
  $('det').innerHTML=`<p class="mut">Bauteil ${i+1} von ${ORD.length}</p><h2>${t.n}</h2><p class="spec">${t.s}</p><p>${t.w}</p><h3>Defekt erkennen</h3><p>${t.e}</p><h3>Darauf achten</h3><p>${t.a}</p>${P[cur][4]?'<p class="mut" style="margin-top:12px">Im Bild verdeckt. Der Punkt zeigt, wo es ungefähr sitzt.</p>':''}`;
  document.querySelectorAll('#list .t').forEach(l=>{const on=l.dataset.id===cur;l.classList.toggle('on',on);if(on){const L=$('list');if(L.scrollHeight>L.clientHeight+4)L.scrollTop=l.offsetTop-L.offsetTop-L.clientHeight/2}});
  document.querySelectorAll('#sym button').forEach((b,i)=>b.setAttribute('aria-pressed',SYMPTOME[i][2]===cur));
  $('prev').disabled=i===0;$('next').disabled=i===ORD.length-1}
function go(id){cur=id;const p=P[id];img=p[0];vw=-1;view={x:p[1],y:p[2],w:p[3]};text();draw()}
function show(i){vw=i;const v=V[i];img=v[1];view={x:v[2]||W/2,y:v[3]||H/2,w:v[4]||W};draw()}
$('views').onclick=e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i)};
$('prev').onclick=()=>go(ORD[ORD.indexOf(cur)-1]);$('next').onclick=()=>go(vw===0&&cur==='haube'?'haube':ORD[ORD.indexOf(cur)+1]);
$('zin').onclick=()=>{view.w*=.7;draw()};$('zout').onclick=()=>{view.w/=.7;draw()};
$('list').onclick=e=>{const b=e.target.closest('button');if(b){go(b.parentNode.dataset.id);if(innerWidth<900)stage.scrollIntoView({behavior:'smooth',block:'center'})}};
$('list').onchange=e=>{const id=e.target.closest('.t').dataset.id;mk=mk.filter(i=>i!==id);if(e.target.checked)mk.push(id);merk()};
$('sym').onclick=e=>{const b=e.target.closest('button');if(b){go(SYMPTOME[b.dataset.i][2]);document.querySelector('.app').scrollIntoView({behavior:'smooth'})}};
$('copy').onclick=()=>navigator.clipboard.writeText('VW Touran 2.0 TDI, prüfen:\n'+mk.map(i=>'- '+T[i].n).join('\n')).then(()=>$('cok').textContent='Kopiert',()=>$('cok').textContent='Kopieren ging nicht');
dots.onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.id)};
let d=null;
stage.onpointerdown=e=>{if(view.w<W-1&&!e.target.closest('#dots button')){d={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y};stage.setPointerCapture(e.pointerId)}};
stage.onpointermove=e=>{if(d){const q=view.w/stage.clientWidth;view.x=d.vx-(e.clientX-d.x)*q;view.y=d.vy-(e.clientY-d.y)*q;draw(1)}};
stage.onpointerup=stage.onpointercancel=()=>d=null;
new ResizeObserver(()=>draw(1)).observe(stage);merk();text();draw(1);

// Bilder nacheinander vorbereiten, damit der erste Wechsel nicht hakt
(async()=>{for(const i of pic.querySelectorAll(':scope>img'))try{await i.decode()}catch(e){}})();
