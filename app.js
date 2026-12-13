/* Tüp Bulucu — Sena'nın Lab Kiti için 3D tüp envanteri */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const sade=s=>String(s||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ı/g,'i');
const harf=i=>String.fromCharCode(65+i);
const tarih=t=>t?new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric'}):'';

/* ---------------- Veri ---------------- */
const TUR={
  '-80':{ad:'−80 °C dondurucu',kisa:'−80',raf:'Raf',w:.86,h:1.95,d:.8,renk:'#2f6fd6',rafSay:4},
  '-20':{ad:'−20 °C dondurucu',kisa:'−20',raf:'Raf',w:.7,h:1.45,d:.7,renk:'#0f8a7e',rafSay:3},
  '+4':{ad:'+4 °C buzdolabı',kisa:'+4',raf:'Raf',w:.76,h:1.9,d:.72,renk:'#7b3fc4',rafSay:3},
  'ln2':{ad:'Sıvı azot tankı',kisa:'LN₂',raf:'Kanister',w:.8,h:1.1,d:.8,renk:'#5b6178',rafSay:6},
  'kimyasal':{ad:'Kimyasal dolabı',kisa:'Kim',raf:'Raf',w:1.1,h:1.85,d:.5,renk:'#e08a00',rafSay:3},
  'acik':{ad:'Açık raf / tezgah',kisa:'Raf',raf:'Raf',w:1.2,h:1.6,d:.45,renk:'#c2477a',rafSay:3},
};
const BOYUT={
  '9x9':{ad:'9×9 kutu (81 tüp)',r:9,c:9},
  '10x10':{ad:'10×10 kutu (100 tüp)',r:10,c:10},
  '5x5':{ad:'5×5 kutu (25 tüp)',r:5,c:5},
  '8x12':{ad:'96 kuyucuklu plaka (8×12)',r:8,c:12},
  'lam':{ad:'Lam kutusu (25 lam)',r:25,c:1},
};
const RENKLER=['#2f6fd6','#c2477a','#0f8a7e','#e08a00','#7b3fc4','#5b6178'];
const kutuTipi=k=>k.c===1?'lam':k.r===8&&k.c===12?'8x12':'kare';
const hucreEtiket=(k,key)=>k.c===1?String(key.charCodeAt(0)-64):key;

function ornek(){
  const t=(ad,not='')=>({ad,not,t:Date.now()});
  const kutu=(ad,b,renk,tupler={})=>({id:uid(),ad,r:BOYUT[b].r,c:BOYUT[b].c,renk,tupler});
  const raf=(ad,kutular=[],esya=[])=>({id:uid(),ad,kutular,esya});
  const es=(ad,not='')=>({id:uid(),ad,not,t:Date.now()});
  return {v:1,guncel:0,dolaplar:[
    {id:uid(),ad:'−80 Dondurucu',tur:'-80',raflar:[
      raf('Raf 1',[kutu('Hücre stokları','9x9',RENKLER[0],{A1:t('CCLP P5'),A2:t('CCLP P5'),A3:t('R-CCLP P7'),B1:t('HuCCT P4'),B2:t('R-HuCCT P6','örnek kayıt')}),kutu('RNA örnekleri','10x10',RENKLER[1],{A1:t('RNA CCLP 24 sa'),A2:t('RNA CCLP 48 sa')})]),
      raf('Raf 2',[kutu('Plazmitler','9x9',RENKLER[2],{C4:t('pEGFP-N1','maxiprep')})]),
      raf('Raf 3'),raf('Raf 4')]},
    {id:uid(),ad:'−20 Dondurucu',tur:'-20',raflar:[
      raf('Raf 1',[kutu('Primerler','9x9',RENKLER[3],{A1:t('GAPDH F'),A2:t('GAPDH R')})]),raf('Raf 2'),raf('Raf 3')]},
    {id:uid(),ad:'Buzdolabı',tur:'+4',raflar:[
      raf('Üst raf',[],[es('PBS 1×'),es('Tripsin-EDTA')]),raf('Orta raf',[],[es('DMEM + %10 FBS')]),raf('Alt raf')]},
    {id:uid(),ad:'Azot tankı',tur:'ln2',raflar:[
      raf('Kanister 1',[kutu('Donmuş hücreler','5x5',RENKLER[4],{A1:t('CCLP P3','1×10⁶ hücre')})]),raf('Kanister 2'),raf('Kanister 3'),raf('Kanister 4'),raf('Kanister 5'),raf('Kanister 6')]},
    {id:uid(),ad:'Kimyasal dolabı',tur:'kimyasal',raflar:[
      raf('Raf 1',[],[es('Glisin'),es('HEPES'),es('SDS')]),raf('Raf 2',[],[es('Sukroz'),es('D-Glukoz')]),raf('Raf 3')]},
  ]};
}

const KEY='tup-bulucu-v1';
let S=(()=>{try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&Array.isArray(v.dolaplar))return v}catch(e){}return ornek()})();
const yerelKaydet=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

function bul(id){
  for(const d of S.dolaplar){if(d.id===id)return {d};
    for(const r of d.raflar){if(r.id===id)return {d,r};
      for(const k of r.kutular)if(k.id===id)return {d,r,k};
      for(const e of r.esya)if(e.id===id)return {d,r,e};}}
  return {};
}
const tupSay=d=>d.raflar.reduce((a,r)=>a+r.kutular.reduce((b,k)=>b+Object.keys(k.tupler).length,0)+r.esya.length,0);
const doluSay=k=>Object.keys(k.tupler).length;

function degisti(sahneDe){
  S.guncel=Date.now();yerelKaydet();Bulut.gonder();
  if(sahneDe)sahneKur();
  panelCiz();
}

/* ---------------- 3D sahne ---------------- */
const el=$('#sahne');
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
el.prepend(renderer.domElement);
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(36,1,.05,80);
cam.position.set(0,4,9);
const ctl=new OrbitControls(cam,renderer.domElement);
ctl.enableDamping=true;ctl.dampingFactor=.09;ctl.minDistance=.5;ctl.maxDistance=18;
ctl.maxPolarAngle=Math.PI*.49;ctl.screenSpacePanning=true;
ctl.target.set(0,.8,0);

scene.add(new THREE.HemisphereLight(0xffffff,0x9aa3b8,1.35));
const gunes=new THREE.DirectionalLight(0xffffff,2.1);
gunes.position.set(3,7,6);gunes.castShadow=true;gunes.shadow.mapSize.set(2048,2048);
Object.assign(gunes.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:25});
gunes.shadow.bias=-.0004;gunes.shadow.normalBias=.02;gunes.shadow.radius=5;
scene.add(gunes);
const dolgu=new THREE.DirectionalLight(0xdbe4ff,.6);dolgu.position.set(-5,3,-3);scene.add(dolgu);

const MAT={
  govde:new THREE.MeshStandardMaterial({color:0xf4f6fa,roughness:.38,metalness:.04}),
  ic:new THREE.MeshStandardMaterial({color:0xeef1f6,roughness:.75,emissive:0xffffff,emissiveIntensity:.18}),
  raf:new THREE.MeshStandardMaterial({color:0xdde2ea,roughness:.4,metalness:.25,emissive:0xffffff,emissiveIntensity:.12}),
  koyu:new THREE.MeshStandardMaterial({color:0x262b38,roughness:.5}),
  metal:new THREE.MeshStandardMaterial({color:0xb5bcc8,roughness:.28,metalness:.8}),
  tank:new THREE.MeshStandardMaterial({color:0xdfe4ec,roughness:.3,metalness:.45}),
  cam:new THREE.MeshStandardMaterial({color:0xd6e8ff,roughness:.05,metalness:.1,transparent:true,opacity:.18,depthWrite:false}),
  zemin:new THREE.MeshStandardMaterial({color:0xe9ecf2,roughness:.95}),
  zeminKenar:new THREE.MeshStandardMaterial({color:0xc3c9d4,roughness:.9}),
  sise:new THREE.MeshStandardMaterial({color:0x8a5420,roughness:.2,metalness:.05,transparent:true,opacity:.85}),
  siseBeyaz:new THREE.MeshStandardMaterial({color:0xf2f2ee,roughness:.5}),
  isik:new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xeaf2ff,emissiveIntensity:.9}),
  uyari:new THREE.MeshStandardMaterial({color:0xf2a20c,roughness:.5}),
};
const ekranMat=renk=>new THREE.MeshStandardMaterial({color:0x10131c,emissive:new THREE.Color(renk),emissiveIntensity:.55,roughness:.3});

let kok=null,secilebilir=[],modeller={},sahneBoyut={W:5};
const animler=[]; // {deger,hedef,uygula}

function mesh(geo,mat,pick,parent){
  const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;
  if(pick){m.userData.pick=pick;secilebilir.push(m)}
  if(parent)parent.add(m);return m;
}
function kutu3(parent,sx,sy,sz,x,y,z,mat,pick){const m=mesh(new THREE.BoxGeometry(sx,sy,sz),mat,pick,parent);m.position.set(x,y,z);return m}

function etiket(yazi,alt){
  const cv=document.createElement('canvas');const W=640,H=alt?190:130;cv.width=W;cv.height=H;
  const c=cv.getContext('2d');
  c.font='700 58px "IBM Plex Sans",system-ui,sans-serif';
  const w1=c.measureText(yazi).width;c.font='500 38px "IBM Plex Sans",system-ui,sans-serif';
  const w2=alt?c.measureText(alt).width:0;
  const bw=Math.min(W-8,Math.max(w1,w2)+64);const x0=(W-bw)/2;
  c.fillStyle='rgba(255,255,255,.94)';c.strokeStyle='rgba(40,46,70,.18)';c.lineWidth=3;
  c.beginPath();c.roundRect(x0,4,bw,H-8,30);c.fill();c.stroke();
  c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#16192b';c.font='700 58px "IBM Plex Sans",system-ui,sans-serif';c.fillText(yazi,W/2,alt?62:H/2,W-40);
  if(alt){c.fillStyle='#5b6178';c.font='500 38px "IBM Plex Sans",system-ui,sans-serif';c.fillText(alt,W/2,132,W-40)}
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthWrite:false,transparent:true,toneMapped:false}));
  const sc=.36;sp.scale.set(sc*W/190,sc*H/190,1);
  sp.renderOrder=5;return sp;
}

function kapiEkle(g,gen,yuk,x,y,z,mentese,{camli=false,pick,ekran}={}){
  const piv=new THREE.Group();piv.position.set(x,y,z);g.add(piv);
  const s=mentese==='sol'?1:-1;
  if(camli){
    const ince=.045;
    kutu3(piv,gen,ince,.05,s*gen/2,yuk/2-ince/2,.025,MAT.govde,pick);
    kutu3(piv,gen,ince,.05,s*gen/2,-yuk/2+ince/2,.025,MAT.govde,pick);
    kutu3(piv,ince,yuk,.05,s*ince/2,0,.025,MAT.govde,pick);
    kutu3(piv,ince,yuk,.05,s*(gen-ince/2),0,.025,MAT.govde,pick);
    const cm=new THREE.Mesh(new THREE.BoxGeometry(gen-2*ince,yuk-2*ince,.012),MAT.cam);cm.position.set(s*gen/2,0,.025);cm.renderOrder=2;piv.add(cm);
  }else{
    const m=mesh(new RoundedBoxGeometry(gen,yuk,.055,3,.018),MAT.govde,pick,piv);m.position.set(s*gen/2,0,.028);
  }
  const tut=mesh(new RoundedBoxGeometry(.03,Math.min(.55,yuk*.38),.035,2,.012),MAT.metal,pick,piv);
  tut.position.set(s*(gen-.07),ekran?-.05:0,.08);
  if(ekran){const e=mesh(new THREE.BoxGeometry(.16,.06,.01),ekranMat(ekran),pick,piv);e.position.set(s*gen/2,yuk/2-.14,.058)}
  const acik=-s*1.85;
  const a={deger:0,hedef:0,uygula:v=>{piv.rotation.y=v*acik}};animler.push(a);return a;
}

function raflarKur(g,d,iw,idp,yAlt,yUst,zMerkez,model,acikRaf){
  const n=Math.max(1,d.raflar.length);const adim=(yUst-yAlt)/n;
  d.raflar.forEach((r,i)=>{
    const yb=yUst-(i+1)*adim; // bölmenin tabanı
    const plaka=kutu3(g,iw,.016,idp,0,yb+.008,zMerkez,MAT.raf,{tip:'raf',d:d.id,r:r.id});
    model.hedef['r:'+r.id]={obj:plaka,yuk:adim};
    const yer=[];const satirBoy=.165;const cols=Math.max(1,Math.floor((iw-.04)/satirBoy));const rows=Math.max(1,Math.floor((idp-.02)/satirBoy));
    let n2=0;const sonraki=()=>{const k=n2++;const col=k%cols,row=Math.floor(k/cols)%rows,kat=Math.floor(k/(cols*rows));
      return {x:-iw/2+.02+satirBoy/2+col*satirBoy,z:zMerkez+idp/2-.01-satirBoy/2-row*satirBoy,kat}};
    r.kutular.forEach(k=>{
      const p=sonraki();const tip=kutuTipi(k);
      const [sx,sy,sz]=tip==='lam'?[.09,.045,.2]:tip==='8x12'?[.128,.03,.086]:[.135,.055,.135];
      const ust=yb+.016+p.kat*.065;
      const renk=new THREE.Color(k.renk);
      const gk=new THREE.Group();gk.position.set(p.x,ust,p.z);g.add(gk);
      const pick={tip:'kutu',d:d.id,r:r.id,k:k.id};
      const govde=mesh(new RoundedBoxGeometry(sx,sy,sz,2,.008),new THREE.MeshStandardMaterial({color:renk,roughness:.55}),pick,gk);govde.position.y=sy/2;
      const kapak=mesh(new RoundedBoxGeometry(sx+.006,.012,sz+.006,2,.004),new THREE.MeshStandardMaterial({color:renk.clone().lerp(new THREE.Color(0xffffff),.35),roughness:.5}),pick,gk);kapak.position.y=sy+.004;
      if(acikRaf||tip!=='lam'){const lbl=kutu3(gk,sx*.7,sy*.35,.003,0,sy*.5,sz/2+.002,MAT.siseBeyaz,pick)}
      model.hedef['k:'+k.id]={obj:gk,mats:[govde.material,kapak.material],yuk:sy};
    });
    r.esya.forEach((e,j)=>{
      const p=sonraki();const gs=new THREE.Group();gs.position.set(p.x,yb+.016+p.kat*.15,p.z);g.add(gs);
      const pick={tip:'esya',d:d.id,r:r.id,e:e.id};
      const h=Math.min(.14,adim*.7);const beyaz=j%3===1;
      const sise=mesh(new THREE.CylinderGeometry(.034,.034,h,20),beyaz?MAT.siseBeyaz:MAT.sise,pick,gs);sise.position.y=h/2;
      const kap=mesh(new THREE.CylinderGeometry(.022,.022,.03,16),new THREE.MeshStandardMaterial({color:new THREE.Color(RENKLER[(j+2)%RENKLER.length]),roughness:.5}),pick,gs);kap.position.y=h+.015;
      kutu3(gs,.05,h*.4,.004,0,h*.5,.033,MAT.siseBeyaz,pick);
      model.hedef['e:'+e.id]={obj:gs,mats:[kap.material],yuk:h};
    });
  });
}

function dolapModel(d){
  const T=TUR[d.tur]||TUR['-80'];const g=new THREE.Group();
  const model={g,w:T.w,h:T.h,d:T.d,anim:[],hedef:{}};
  const pick={tip:'dolap',d:d.id};
  if(d.tur==='ln2'){
    const R=.36;
    const gov=mesh(new THREE.CylinderGeometry(R,R*.96,.86,40),MAT.tank,pick,g);gov.position.y=.45;
    mesh(new THREE.TorusGeometry(R*.985,.018,10,40),MAT.metal,pick,g).rotation.x=Math.PI/2;g.children.at(-1).position.y=.06;
    const om=mesh(new THREE.CylinderGeometry(.15,R,.14,40),MAT.tank,pick,g);om.position.y=.95;
    const boyun=mesh(new THREE.CylinderGeometry(.13,.14,.08,32),MAT.metal,pick,g);boyun.position.y=1.06;
    // kanisterler
    const kanG=new THREE.Group();g.add(kanG);
    const n=Math.max(1,d.raflar.length);
    d.raflar.forEach((r,i)=>{
      const a=i/n*Math.PI*2;const rr=n>1?.075:0;
      const k=mesh(new THREE.CylinderGeometry(.032,.032,.62,14),MAT.metal,{tip:'raf',d:d.id,r:r.id},kanG);
      k.position.set(Math.cos(a)*rr,.75,Math.sin(a)*rr);
      const tut=mesh(new THREE.TorusGeometry(.03,.007,6,14,Math.PI),MAT.metal,{tip:'raf',d:d.id,r:r.id},kanG);tut.position.set(k.position.x,1.08,k.position.z);
      model.hedef['r:'+r.id]={obj:k,yuk:.3};
      r.kutular.forEach(kk=>{model.hedef['k:'+kk.id]={obj:k,yuk:.3,kanister:true}});
      r.esya.forEach(e=>{model.hedef['e:'+e.id]={obj:k,yuk:.3,kanister:true}});
    });
    const kapakG=new THREE.Group();kapakG.position.y=1.1;g.add(kapakG);
    const kapak=mesh(new THREE.CylinderGeometry(.16,.16,.07,32),new THREE.MeshStandardMaterial({color:0x2f6fd6,roughness:.45}),pick,kapakG);kapak.position.y=.035;
    mesh(new THREE.CylinderGeometry(.05,.05,.04,16),MAT.koyu,pick,kapakG).position.y=.09;
    const a={deger:0,hedef:0,uygula:v=>{kapakG.position.set(v*.26,1.1+v*.1,0);kapakG.rotation.z=-v*.9;kanG.position.y=v*.42}};
    animler.push(a);model.anim.push(a);
    return model;
  }
  const {w,h,d:dp}=T;const t=.04;
  const alt=d.tur==='acik'?.04:.09;
  const ustPanel=d.tur==='-80'?.3:0;
  // kasa (önü açık)
  const mat=MAT.govde;
  if(d.tur==='acik'){
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>kutu3(g,.035,h,.035,sx*(w/2-.02),h/2,sz*(dp/2-.02),MAT.metal,pick));
  }else{
    kutu3(g,w,h-alt,t,0,alt+(h-alt)/2,-dp/2+t/2,mat,pick);
    kutu3(g,t,h-alt,dp,-w/2+t/2,alt+(h-alt)/2,0,mat,pick);
    kutu3(g,t,h-alt,dp,w/2-t/2,alt+(h-alt)/2,0,mat,pick);
    kutu3(g,w,t,dp,0,h-t/2,0,mat,pick);
    kutu3(g,w,t,dp,0,alt+t/2,0,mat,pick);
    kutu3(g,w-2*t,h-alt-2*t-ustPanel,.005,0,alt+t+(h-alt-2*t-ustPanel)/2,-dp/2+t+.003,MAT.ic);
    kutu3(g,w*.96,alt,dp*.9,0,alt/2,0,MAT.koyu,pick);
  }
  if(ustPanel){
    kutu3(g,w-2*t,ustPanel-t,.05,0,h-t-(ustPanel-t)/2,dp/2-.02,mat,pick);
    const e=mesh(new THREE.BoxGeometry(.3,.09,.01),ekranMat('#3b82ff'),pick,g);e.position.set(-.12,h-ustPanel/2-.02,dp/2+.01);
    for(let i=0;i<3;i++){const b=mesh(new THREE.CylinderGeometry(.015,.015,.012,12),MAT.metal,pick,g);b.rotation.x=Math.PI/2;b.position.set(.12+i*.06,h-ustPanel/2-.02,dp/2+.01)}
    const sw=kutu3(g,.012,.012,.01,.3,h-ustPanel/2-.02,dp/2+.01,new THREE.MeshStandardMaterial({color:0x22c55e,emissive:0x22c55e,emissiveIntensity:.8}));
  }
  if(d.tur==='+4'){const l=kutu3(g,w*.5,.012,.05,0,h-t-.01,dp/2-.12,MAT.isik)}
  if(d.tur==='kimyasal'){
    // uyarı etiketi kapakta
  }
  const iw=w-2*t-.02,idp=dp-t-.08;
  const yAlt=alt+t,yUst=h-t-ustPanel;
  raflarKur(g,d,iw,idp,yAlt,yUst-.02,-.01,model,d.tur==='acik');
  // kapılar
  const kapiY=alt+(h-alt-ustPanel)/2,kapiH=h-alt-ustPanel-.01,z=dp/2;
  if(d.tur==='kimyasal'){
    const a1=kapiEkle(g,w/2-.004,kapiH,-w/2,kapiY,z,'sol',{pick});
    const a2=kapiEkle(g,w/2-.004,kapiH,w/2,kapiY,z,'sag',{pick});
    model.anim.push(a1,a2);
    // sarı tehlike etiketleri
    [a1,a2].forEach((_,i)=>{});
    const etk=new THREE.Group();
    const s1=kutu3(g,.12,.12,.004,-w/4,kapiY+.35,z+.06,MAT.uyari);s1.rotation.z=Math.PI/4;
    const s2=kutu3(g,.12,.12,.004,w/4,kapiY+.35,z+.06,MAT.uyari);s2.rotation.z=Math.PI/4;
    model.uyari=[s1,s2];
  }else if(d.tur!=='acik'){
    const a=kapiEkle(g,w-.008,kapiH,-w/2,kapiY,z,'sol',{camli:d.tur==='+4',pick,ekran:d.tur==='-20'?'#22d3ee':null});
    model.anim.push(a);
  }
  return model;
}

const sahneHazir=document.fonts?document.fonts.ready:Promise.resolve();
function sahneKur(){
  if(kok){scene.remove(kok);kok.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map)o.material.map.dispose()})}
  animler.length=0;secilebilir=[];modeller={};
  kok=new THREE.Group();scene.add(kok);
  const gap=.42,R=7;
  const W=S.dolaplar.reduce((a,d)=>a+(TUR[d.tur]||TUR['-80']).w,0)+gap*Math.max(0,S.dolaplar.length-1);
  let x=-W/2;
  S.dolaplar.forEach(d=>{
    const m=dolapModel(d);const T=TUR[d.tur]||TUR['-80'];
    const cx=x+T.w/2;x+=T.w+gap;
    m.g.position.set(cx,0,-(cx*cx)/(2*R));m.g.rotation.y=Math.atan2(-cx,R);
    const et=etiket(d.ad,`${T.kisa} · ${tupSay(d)} kayıt`);et.position.set(0,T.h+.2,0);m.g.add(et);m.etiket=et;
    kok.add(m.g);modeller[d.id]=m;
  });
  const Rx=Math.max(2.2,W/2+1.1),Rz=1.7;
  const zemin=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.08,96),MAT.zemin);zemin.scale.set(Rx,1,Rz);zemin.position.set(0,-.04,-.15);zemin.receiveShadow=true;kok.add(zemin);
  const kenar=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.05,96),MAT.zeminKenar);kenar.scale.set(Rx+.08,1,Rz+.08);kenar.position.set(0,-.07,-.15);kenar.receiveShadow=true;kok.add(kenar);
  sahneBoyut={W,Rx,Rz};
  kok.updateMatrixWorld(true);
  isaretci.visible=false;
  kapilariAyarla(true);vurgula();
}

// işaretçi (aranan şeyin üstünde zıplayan ok)
const isaretci=new THREE.Group();
{const m=new THREE.Mesh(new THREE.ConeGeometry(.026,.065,20),new THREE.MeshStandardMaterial({color:0xff3d7f,emissive:0xff3d7f,emissiveIntensity:.5}));m.rotation.x=Math.PI;isaretci.add(m)}
isaretci.visible=false;scene.add(isaretci);
let isaretciY=0;

function boyutla(){
  const r=el.getBoundingClientRect();if(!r.width||!r.height)return;
  renderer.setSize(r.width,r.height,false);cam.aspect=r.width/r.height;cam.updateProjectionMatrix();
}
new ResizeObserver(()=>{boyutla();if(!SEL.d)kameraAyarla(true)}).observe(el);

/* kamera uçuşu */
let ucusD=null;
function ucus(pos,hedef,hemen){
  if(hemen){cam.position.copy(pos);ctl.target.copy(hedef);ucusD=null;return}
  ucusD={p0:cam.position.clone(),t0:ctl.target.clone(),p1:pos,t1:hedef,bas:performance.now(),ms:850};
}
ctl.addEventListener('start',()=>{ucusD=null});
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function mesafe(gen,yuk){
  const vf=cam.fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*cam.aspect);
  return Math.max((gen/2)/Math.tan(hf/2),(yuk/2)/Math.tan(vf/2));
}
function kameraAyarla(hemen){
  const m=SEL.d&&modeller[SEL.d];
  if(!m){
    const hedef=V(0,.9,-.3);const dist=mesafe(sahneBoyut.W+1.3,3.1);
    const yon=V(0,.42,1).normalize();ucus(hedef.clone().addScaledVector(yon,dist),hedef,hemen);return;
  }
  const g=m.g;const on=V(0,0,1).applyQuaternion(g.quaternion);
  const hk=SEL.k?'k:'+SEL.k:SEL.e?'e:'+SEL.e:SEL.r?'r:'+SEL.r:null;
  const h=hk&&m.hedef[hk];
  if(h&&!(h.kanister&&false)){
    const p=new THREE.Vector3();h.obj.getWorldPosition(p);
    const odak=p.clone().add(V(0,h.kanister?.55:(SEL.r&&!SEL.k&&!SEL.e?h.yuk*.45:.05),0));
    const dist=h.kanister?mesafe(1.6,1.6):SEL.r&&!SEL.k&&!SEL.e?mesafe(m.w+.7,h.yuk+.7):mesafe(1.15,.9);
    const yukari=h.kanister?.9:.32;
    ucus(odak.clone().addScaledVector(on,dist).add(V(0,yukari*dist*.6,0)),odak,hemen);return;
  }
  const ln=m.anim.length===1&&m.h<1.2;const merkez=V(0,ln?m.h*.75:m.h*.5,0).applyMatrix4(g.matrixWorld);
  const dist=mesafe(m.w+1.8,m.h+1);
  ucus(merkez.clone().addScaledVector(on,dist).add(V(0,(ln?.7:.2)*dist,0)),merkez,hemen);
}

/* seçim, kapılar, vurgu */
let SEL={d:null,r:null,k:null,e:null,h:null};
function kapilariAyarla(hemen){
  for(const id in modeller){modeller[id].etiket.visible=!SEL.d;for(const a of modeller[id].anim){a.hedef=id===SEL.d?1:0;if(hemen){a.deger=a.hedef;a.uygula(a.deger)}}}
}
let vurguMat=[];
function vurgula(){
  vurguMat.forEach(m=>{m.emissive.setHex(0);m.emissiveIntensity=1});vurguMat=[];
  isaretci.visible=false;
  const m=SEL.d&&modeller[SEL.d];if(!m)return;
  const hk=SEL.k?'k:'+SEL.k:SEL.e?'e:'+SEL.e:null;const h=hk&&m.hedef[hk];
  if(!h)return;
  if(h.mats){h.mats.forEach(mt=>{mt.emissive.set(0xff3d7f);mt.emissiveIntensity=.0;vurguMat.push(mt)})}
  const p=new THREE.Vector3();h.obj.getWorldPosition(p);
  isaretci.position.copy(p);isaretciY=p.y+(h.kanister?.8:h.yuk+.07);isaretci.visible=true;
}

function sec(s,opt={}){
  SEL={d:s.d||null,r:s.r||null,k:s.k||null,e:s.e||null,h:s.h||null};
  $('#genel-btn').hidden=!SEL.d;
  kapilariAyarla(false);vurgula();kameraAyarla(false);
  panelCiz();
  if(opt.kaydir!==false){const hedef=document.querySelector('#panel .raf.sec, #panel .hc.vurgu');if(hedef&&innerWidth>=920)hedef.scrollIntoView({block:'nearest',behavior:'smooth'})}
}
$('#genel-btn').onclick=()=>sec({});

/* tıklama */
const ray=new THREE.Raycaster();let basXY=null;
renderer.domElement.addEventListener('pointerdown',e=>{basXY=[e.clientX,e.clientY]});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!basXY)return;const dx=e.clientX-basXY[0],dy=e.clientY-basXY[1];basXY=null;if(dx*dx+dy*dy>49)return;
  const p=nesneAl(e);
  if(!p){if(SEL.k||SEL.e||SEL.r)sec({d:SEL.d});else if(SEL.d)sec({});return}
  if(p.tip==='dolap'){if(SEL.d!==p.d||SEL.k||SEL.r||SEL.e)sec({d:p.d});return}
  sec(p);
  if(p.tip==='esya')esyaDuzenle(p.e);
});
function nesneAl(e){
  const r=renderer.domElement.getBoundingClientRect();
  ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},cam);
  const hit=ray.intersectObjects(secilebilir,false).find(h=>h.object.userData.pick);
  return hit?hit.object.userData.pick:null;
}
renderer.domElement.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||basXY)return;renderer.domElement.style.cursor=nesneAl(e)?'pointer':'grab';
});

/* döngü */
let son=performance.now();
function dongu(now){
  const dt=Math.min(.05,(now-son)/1000);son=now;
  if(ucusD){const k=Math.min(1,(now-ucusD.bas)/ucusD.ms),e=1-Math.pow(1-k,3);
    cam.position.lerpVectors(ucusD.p0,ucusD.p1,e);ctl.target.lerpVectors(ucusD.t0,ucusD.t1,e);if(k>=1)ucusD=null}
  for(const a of animler){if(Math.abs(a.hedef-a.deger)>.0005){a.deger+=(a.hedef-a.deger)*Math.min(1,dt*5);a.uygula(a.deger)}}
  if(isaretci.visible){isaretci.position.y=isaretciY+Math.sin(now/220)*.03;isaretci.rotation.y+=dt*2;
    const v=(Math.sin(now/200)+1)/2;vurguMat.forEach(m=>m.emissiveIntensity=.15+v*.55)}
  ctl.update();renderer.render(scene,cam);
  requestAnimationFrame(dongu);
}

/* ---------------- Panel ---------------- */
const panel=$('#panel');const araEl=$('#ara');

function yolHtml(){
  const p=['<nav class="yol" aria-label="Konum"><button data-act="git">Laboratuvar</button>'];
  const {d}=bul(SEL.d);const r=SEL.r&&bul(SEL.r).r;const k=SEL.k&&bul(SEL.k).k;
  if(d)p.push(`<span class="ayr">›</span><button data-act="git" data-d="${d.id}">${esc(d.ad)}</button>`);
  if(r)p.push(`<span class="ayr">›</span><button data-act="git" data-d="${d.id}" data-r="${r.id}">${esc(r.ad)}</button>`);
  if(k)p.push(`<span class="ayr">›</span><span>${esc(k.ad)}</span>`);
  return p.join('')+'</nav>';
}
const turIco=t=>{const T=TUR[t]||TUR['-80'];return `<span class="tur-ico" style="background:color-mix(in srgb,${T.renk} 15%,transparent);color:${T.renk}">${T.kisa}</span>`};

function panelCiz(){
  const q=araEl.value.trim();
  let h='';
  if(q)h=aramaHtml(q);
  else if(SEL.k&&bul(SEL.k).k)h=kutuHtml();
  else if(SEL.d&&bul(SEL.d).d)h=dolapHtml();
  else{if(SEL.d)SEL={d:null};h=genelHtml()}
  panel.innerHTML=h+`<p class="durum" id="durum">${esc(Bulut.durumYazi())}</p>`;
}

function genelHtml(){
  return yolHtml()+`<div class="bas"><h2>Dolaplar</h2></div><div class="liste">`+
    S.dolaplar.map(d=>`<button class="satir" data-act="git" data-d="${d.id}">${turIco(d.tur)}<span><b>${esc(d.ad)}</b><span class="alt">${esc((TUR[d.tur]||{}).ad||'')} · ${d.raflar.length} ${esc((TUR[d.tur]||TUR['-80']).raf.toLocaleLowerCase('tr'))} · ${tupSay(d)} kayıt</span></span><span class="muted">›</span></button>`).join('')+
    `</div><div class="eylem"><button data-act="dolap-ekle">+ Dolap ekle</button></div>`+
    `<p class="small muted">Yukarıdan tüp adını ara ya da 3D'de bir dolaba dokun: kapısı açılır, içindeki kutuları görürsün.</p>`;
}

function dolapHtml(){
  const {d}=bul(SEL.d);const T=TUR[d.tur]||TUR['-80'];
  let h=yolHtml()+`<div class="bas"><div><h2>${esc(d.ad)}</h2><p class="small muted">${esc(T.ad)} · ${tupSay(d)} kayıt</p></div><button class="sm ghost" data-act="dolap-duzenle">Düzenle</button></div>`;
  d.raflar.forEach(r=>{
    const sec=SEL.r===r.id;
    h+=`<section class="raf${sec?' sec':''}" data-raf="${r.id}"><div class="raf-bas"><h3>${esc(r.ad)}</h3><button class="sm ghost" data-act="raf-duzenle" data-r="${r.id}">Düzenle</button></div>`;
    if(!r.kutular.length&&!r.esya.length)h+=`<p class="bos">Boş</p>`;
    if(r.kutular.length)h+=`<div class="kutular">`+r.kutular.map(k=>`<button class="kutu-btn" style="--kr:${k.renk}" data-act="git" data-d="${d.id}" data-r="${r.id}" data-k="${k.id}"><b>${esc(k.ad)}</b><span>${doluSay(k)} / ${k.r*k.c} dolu</span></button>`).join('')+`</div>`;
    if(r.esya.length)h+=`<div class="esyalar">`+r.esya.map(e=>`<button class="esya-btn${SEL.e===e.id?' vurgu':''}" data-act="esya" data-e="${e.id}">${esc(e.ad)}</button>`).join('')+`</div>`;
    h+=`<div class="eylem"><button class="sm" data-act="kutu-ekle" data-r="${r.id}">+ Kutu</button><button class="sm" data-act="esya-ekle" data-r="${r.id}">+ Şişe / malzeme</button></div></section>`;
  });
  h+=`<div class="eylem"><button data-act="raf-ekle">+ ${esc(T.raf)} ekle</button></div>`;
  return h;
}

function kutuHtml(){
  const {d,r,k}=bul(SEL.k);
  const lam=k.c===1;
  let g=`<div class="izgara-wrap"><div class="izgara${lam?' lam':''}" style="--c:${k.c};--kr:${k.renk}">`;
  if(!lam){g+=`<span></span>`;for(let c=0;c<k.c;c++)g+=`<span class="eks">${c+1}</span>`}
  for(let ri=0;ri<k.r;ri++){
    g+=`<span class="eks">${lam?ri+1:harf(ri)}</span>`;
    for(let c=0;c<k.c;c++){const key=harf(ri)+(c+1);const t=k.tupler[key];
      const etk=hucreEtiket(k,key);
      const kisa=t?(lam?esc(t.ad):esc(t.ad.replace(/\s+/g,'').slice(0,4))):'';
      g+=`<button class="hc${t?' dolu':''}${SEL.h===key?' vurgu':''}" data-act="hucre" data-h="${key}" title="${esc(etk+(t?' · '+t.ad:' · boş'))}" aria-label="${esc(etk+(t?', '+t.ad:', boş'))}">${kisa}</button>`}
  }
  g+=`</div></div>`;
  const liste=Object.keys(k.tupler).sort(sirala).map(key=>{const t=k.tupler[key];
    return `<button data-act="hucre" data-h="${key}" class="${SEL.h===key?'vurgu':''}"><span class="num">${esc(hucreEtiket(k,key))}</span><span>${esc(t.ad)}${t.not?`<span class="not">${esc(t.not)}</span>`:''}</span></button>`}).join('');
  return yolHtml()+`<div class="bas"><div><h2>${esc(k.ad)}</h2><p class="small muted">${doluSay(k)} / ${k.r*k.c} dolu · ${esc(d.ad)} › ${esc(r.ad)}</p></div><button class="sm ghost" data-act="kutu-duzenle">Düzenle</button></div>`+
    g+`<p class="small muted">Boş yere dokun: tüp ekle. Dolu yere dokun: düzenle ya da sil.</p>`+
    (liste?`<div><h3 style="font-size:.9rem;margin-bottom:4px">İçindekiler</h3><div class="icerik">${liste}</div></div>`:'');
}
function sirala(a,b){const ra=a.charCodeAt(0),rb=b.charCodeAt(0);return ra-rb||(+a.slice(1))-(+b.slice(1))}

function aramaHtml(q){
  const s=sade(q);const sonuc=[];
  for(const d of S.dolaplar)for(const r of d.raflar){
    for(const k of r.kutular){
      if(sade(k.ad).includes(s))sonuc.push({ad:k.ad,yol:`${d.ad} › ${r.ad} › kutu`,d:d.id,r:r.id,k:k.id});
      for(const key of Object.keys(k.tupler).sort(sirala)){const t=k.tupler[key];
        if(sade(t.ad).includes(s)||sade(t.not).includes(s))sonuc.push({ad:t.ad,not:t.not,yol:`${d.ad} › ${r.ad} › ${k.ad} › ${hucreEtiket(k,key)}`,d:d.id,r:r.id,k:k.id,h:key})}
    }
    for(const e of r.esya)if(sade(e.ad).includes(s)||sade(e.not).includes(s))sonuc.push({ad:e.ad,not:e.not,yol:`${d.ad} › ${r.ad}`,d:d.id,r:r.id,e:e.id});
  }
  aramaSonuc=sonuc;
  if(!sonuc.length)return `<div class="bas"><h2>Bulunamadı</h2></div><p class="muted small">“${esc(q)}” adında bir kayıt yok. Yazımı kontrol et ya da daha kısa ara (ör. “CCLP”).</p>`;
  return `<div class="bas"><h2>${sonuc.length} sonuç</h2></div><div class="liste">`+
    sonuc.slice(0,80).map((x,i)=>`<button class="sonuc" data-act="sonuc" data-i="${i}"><b>${esc(x.ad)}</b>${x.not?`<span>${esc(x.not)}</span>`:''}<span>📍 ${esc(x.yol)}</span></button>`).join('')+`</div>`;
}
let aramaSonuc=[];
araEl.addEventListener('input',()=>panelCiz());
araEl.addEventListener('keydown',e=>{if(e.key==='Enter'&&aramaSonuc.length){e.preventDefault();sonucGit(aramaSonuc[0])}});
function sonucGit(x){araEl.value='';araEl.blur();sec(x)}

panel.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const A=b.dataset.act,ds=b.dataset;
  if(A==='git')return sec({d:ds.d,r:ds.r,k:ds.k});
  if(A==='sonuc')return sonucGit(aramaSonuc[+ds.i]);
  if(A==='dolap-ekle')return dolapEkle();
  if(A==='dolap-duzenle')return dolapDuzenle();
  if(A==='raf-ekle'){const {d}=bul(SEL.d);const T=TUR[d.tur]||TUR['-80'];const r={id:uid(),ad:`${T.raf} ${d.raflar.length+1}`,kutular:[],esya:[]};d.raflar.push(r);SEL.r=r.id;degisti(true);return sec({d:d.id,r:r.id})}
  if(A==='raf-duzenle')return rafDuzenle(ds.r);
  if(A==='kutu-ekle')return kutuEkle(ds.r);
  if(A==='kutu-duzenle')return kutuDuzenle();
  if(A==='esya-ekle')return esyaEkle(ds.r);
  if(A==='esya'){const x=bul(ds.e);sec({d:x.d.id,r:x.r.id,e:ds.e},{kaydir:false});return esyaDuzenle(ds.e)}
  if(A==='hucre'){SEL.h=ds.h;return hucreDuzenle(ds.h)}
});

/* ---------------- Formlar ---------------- */
const dlg=$('#dlg'),dform=$('#dlg-form');
function form(baslik,alanlar,{kaydet='Kaydet',sil=false,bilgi=''}={}){
  return new Promise(res=>{
    let h=`<h2>${esc(baslik)}</h2>`;
    alanlar.forEach(a=>{
      const id='f-'+a.k;
      if(a.tip==='select')h+=`<div class="alan"><label for="${id}">${esc(a.lbl)}</label><select id="${id}" name="${a.k}">${a.secenek.map(([v,ad])=>`<option value="${esc(v)}"${v===a.deger?' selected':''}>${esc(ad)}</option>`).join('')}</select></div>`;
      else if(a.tip==='renk')h+=`<div class="alan"><span class="lbl" style="font-size:.8rem;color:var(--muted)">${esc(a.lbl)}</span><div class="renkler">${RENKLER.map((r,i)=>`<label><input type="radio" name="${a.k}" value="${r}"${r===a.deger?' checked':''} aria-label="Renk ${i+1}"><span style="--r:${r}"></span></label>`).join('')}</div></div>`;
      else if(a.tip==='textarea')h+=`<div class="alan"><label for="${id}">${esc(a.lbl)}</label><textarea id="${id}" name="${a.k}" placeholder="${esc(a.ph||'')}">${esc(a.deger||'')}</textarea></div>`;
      else h+=`<div class="alan"><label for="${id}">${esc(a.lbl)}</label><input id="${id}" name="${a.k}" type="${a.tip==='number'?'number':'text'}" ${a.tip==='number'?`inputmode="numeric" min="${a.min||1}" max="${a.max||200}"`:''} value="${esc(a.deger??'')}" placeholder="${esc(a.ph||'')}" ${a.zorunlu?'required':''} autocomplete="off"></div>`;
    });
    if(bilgi)h+=`<p class="bilgi">${bilgi}</p>`;
    h+=`<div class="dlg-alt">${sil?`<button type="button" class="danger sol" data-x="sil">Sil</button>`:''}<button type="button" class="ghost" data-x="iptal">Vazgeç</button><button type="submit" class="primary">${esc(kaydet)}</button></div>`;
    dform.innerHTML=h;
    let bitti=false;const bit=v=>{if(bitti)return;bitti=true;dlg.close();res(v)};
    dform.onsubmit=ev=>{ev.preventDefault();const fd=new FormData(dform);const o={};alanlar.forEach(a=>o[a.k]=(fd.get(a.k)??'').toString().trim());bit(o)};
    dform.querySelector('[data-x="iptal"]').onclick=()=>bit(null);
    const sb=dform.querySelector('[data-x="sil"]');if(sb)sb.onclick=()=>bit('sil');
    dlg.onclose=()=>bit(null);
    dlg.showModal();
    const ilk=dform.querySelector('input[type=text]');if(ilk&&matchMedia('(pointer:fine)').matches)ilk.focus();
  });
}
const yerSecenek=()=>{const o=[];S.dolaplar.forEach(d=>d.raflar.forEach(r=>o.push([r.id,`${d.ad} › ${r.ad}`])));return o};

async function dolapEkle(){
  const v=await form('Dolap ekle',[
    {k:'tur',lbl:'Türü',tip:'select',deger:'-80',secenek:Object.entries(TUR).map(([k,t])=>[k,t.ad])},
    {k:'ad',lbl:'Adı',ph:'ör. −80 Dondurucu (koridor)',zorunlu:true},
    {k:'n',lbl:'Raf / kanister sayısı',tip:'number',deger:4,min:1,max:12},
  ],{kaydet:'Ekle'});
  if(!v||v==='sil')return;
  const T=TUR[v.tur];const n=Math.min(12,Math.max(1,parseInt(v.n)||T.rafSay));
  const d={id:uid(),ad:v.ad||T.ad,tur:v.tur,raflar:Array.from({length:n},(_,i)=>({id:uid(),ad:`${T.raf} ${i+1}`,kutular:[],esya:[]}))};
  S.dolaplar.push(d);degisti(true);sec({d:d.id});
}
async function dolapDuzenle(){
  const {d}=bul(SEL.d);
  const v=await form('Dolabı düzenle',[
    {k:'ad',lbl:'Adı',deger:d.ad,zorunlu:true},
    {k:'tur',lbl:'Türü',tip:'select',deger:d.tur,secenek:Object.entries(TUR).map(([k,t])=>[k,t.ad])},
    {k:'sira',lbl:'Sırası (soldan)',tip:'select',deger:String(S.dolaplar.indexOf(d)),secenek:S.dolaplar.map((_,i)=>[String(i),`${i+1}.`])},
  ],{sil:true});
  if(!v)return;
  if(v==='sil'){const n=tupSay(d);if(!confirm(`“${d.ad}” silinsin mi?${n?` İçindeki ${n} kayıt da silinecek.`:''}`))return;
    S.dolaplar=S.dolaplar.filter(x=>x!==d);degisti(true);return sec({})}
  d.ad=v.ad||d.ad;d.tur=v.tur;
  const i=S.dolaplar.indexOf(d),j=+v.sira;if(i!==j){S.dolaplar.splice(i,1);S.dolaplar.splice(j,0,d)}
  degisti(true);sec({d:d.id});
}
async function rafDuzenle(rid){
  const {d,r}=bul(rid);
  const v=await form(`${r.ad} — düzenle`,[{k:'ad',lbl:'Adı',deger:r.ad,zorunlu:true}],{sil:true});
  if(!v)return;
  if(v==='sil'){const n=r.kutular.reduce((a,k)=>a+doluSay(k),0)+r.esya.length;
    if(!confirm(`“${r.ad}” silinsin mi?${n?` Üstündeki ${r.kutular.length} kutu ve ${n} kayıt da silinecek.`:''}`))return;
    d.raflar=d.raflar.filter(x=>x!==r);degisti(true);return sec({d:d.id})}
  r.ad=v.ad;degisti(true);sec({d:d.id,r:r.id},{kaydir:false});
}
async function kutuEkle(rid){
  const v=await form('Kutu ekle',[
    {k:'ad',lbl:'Kutunun adı',ph:'ör. Hücre stokları, siRNA, Primerler',zorunlu:true},
    {k:'b',lbl:'Tipi',tip:'select',deger:'9x9',secenek:Object.entries(BOYUT).map(([k,b])=>[k,b.ad])},
    {k:'renk',lbl:'Rengi',tip:'renk',deger:RENKLER[Math.floor(Math.random()*RENKLER.length)]},
  ],{kaydet:'Ekle'});
  if(!v||v==='sil')return;
  const {d,r}=bul(rid);const B=BOYUT[v.b];
  const k={id:uid(),ad:v.ad||'Kutu',r:B.r,c:B.c,renk:v.renk||RENKLER[0],tupler:{}};
  r.kutular.push(k);degisti(true);sec({d:d.id,r:r.id,k:k.id});
}
async function kutuDuzenle(){
  const {d,r,k}=bul(SEL.k);
  const v=await form('Kutuyu düzenle',[
    {k:'ad',lbl:'Adı',deger:k.ad,zorunlu:true},
    {k:'yer',lbl:'Yeri (taşımak için değiştir)',tip:'select',deger:r.id,secenek:yerSecenek()},
    {k:'renk',lbl:'Rengi',tip:'renk',deger:k.renk},
  ],{sil:true});
  if(!v)return;
  if(v==='sil'){const n=doluSay(k);if(!confirm(`“${k.ad}” kutusu silinsin mi?${n?` İçindeki ${n} tüp kaydı da silinecek.`:''}`))return;
    r.kutular=r.kutular.filter(x=>x!==k);degisti(true);return sec({d:d.id,r:r.id})}
  k.ad=v.ad;k.renk=v.renk||k.renk;
  if(v.yer&&v.yer!==r.id){const y=bul(v.yer);r.kutular=r.kutular.filter(x=>x!==k);y.r.kutular.push(k);degisti(true);return sec({d:y.d.id,r:y.r.id,k:k.id})}
  degisti(true);sec({d:d.id,r:r.id,k:k.id},{kaydir:false});
}
async function esyaEkle(rid){
  const v=await form('Şişe / malzeme ekle',[
    {k:'ad',lbl:'Adı',ph:'ör. PBS 1×, Tripsin, SDS',zorunlu:true},
    {k:'not',lbl:'Not (isteğe bağlı)',tip:'textarea',ph:'ör. açılış tarihi, lot no'},
  ],{kaydet:'Ekle'});
  if(!v||v==='sil')return;
  const {d,r}=bul(rid);const e={id:uid(),ad:v.ad,not:v.not,t:Date.now()};
  r.esya.push(e);degisti(true);sec({d:d.id,r:r.id,e:e.id},{kaydir:false});
}
async function esyaDuzenle(eid){
  const {d,r,e}=bul(eid);if(!e)return;
  const v=await form(e.ad,[
    {k:'ad',lbl:'Adı',deger:e.ad,zorunlu:true},
    {k:'not',lbl:'Not',tip:'textarea',deger:e.not},
    {k:'yer',lbl:'Yeri (taşımak için değiştir)',tip:'select',deger:r.id,secenek:yerSecenek()},
  ],{sil:true,bilgi:e.t?`Eklendi: ${tarih(e.t)}`:''});
  if(!v)return;
  if(v==='sil'){if(!confirm(`“${e.ad}” silinsin mi?`))return;r.esya=r.esya.filter(x=>x!==e);degisti(true);return sec({d:d.id,r:r.id},{kaydir:false})}
  e.ad=v.ad;e.not=v.not;
  if(v.yer&&v.yer!==r.id){const y=bul(v.yer);r.esya=r.esya.filter(x=>x!==e);y.r.esya.push(e);degisti(true);return sec({d:y.d.id,r:y.r.id,e:e.id})}
  degisti(true);sec({d:d.id,r:r.id,e:e.id},{kaydir:false});
}
async function hucreDuzenle(key){
  const {d,r,k}=bul(SEL.k);const t=k.tupler[key];const etk=hucreEtiket(k,key);
  panelCiz();
  if(!t){
    const v=await form(`Tüp ekle — ${etk}`,[
      {k:'ad',lbl:'Tüpün adı',ph:'ör. CCLP P5, GAPDH F, pEGFP',zorunlu:true},
      {k:'not',lbl:'Not (isteğe bağlı)',tip:'textarea',ph:'ör. konsantrasyon, kim koydu, tarih'},
      {k:'adet',lbl:'Kaç tüp? (aynı isimle sıradaki boşlara da ekler)',tip:'number',deger:1,min:1,max:100},
    ],{kaydet:'Ekle'});
    if(!v||v==='sil')return;
    let n=Math.max(1,Math.min(100,parseInt(v.adet)||1));
    const anahtarlar=[];for(let ri=0;ri<k.r;ri++)for(let c=0;c<k.c;c++)anahtarlar.push(harf(ri)+(c+1));
    let i=anahtarlar.indexOf(key);let eklenen=0;
    while(n>0&&i<anahtarlar.length){if(!k.tupler[anahtarlar[i]]){k.tupler[anahtarlar[i]]={ad:v.ad,not:v.not,t:Date.now()};n--;eklenen++}i++}
    SEL.h=key;degisti(false);
    if(n>0)alert(`Kutu doldu: ${eklenen} tüp eklendi, ${n} tüp sığmadı.`);
    return;
  }
  const v=await form(`${etk} — ${t.ad}`,[
    {k:'ad',lbl:'Tüpün adı',deger:t.ad,zorunlu:true},
    {k:'not',lbl:'Not',tip:'textarea',deger:t.not},
  ],{sil:true,bilgi:t.t?`Eklendi: ${tarih(t.t)}`:''});
  if(!v)return;
  if(v==='sil'){delete k.tupler[key];SEL.h=null;return degisti(false)}
  t.ad=v.ad;t.not=v.not;degisti(false);
}

/* ---------------- Bulut (Firebase) ---------------- */
const Bulut=(()=>{
  const CFG={apiKey:"AIzaSyCE7HQB1k4kc5WZ6hAxO_M7h0LR0NCrjdk",authDomain:"sena-lab-kiti.firebaseapp.com",projectId:"sena-lab-kiti",
    storageBucket:"sena-lab-kiti.firebasestorage.app",messagingSenderId:"361738594748",appId:"1:361738594748:web:3e3dc717839dce07c9a3b9"};
  const CDN='https://www.gstatic.com/firebasejs/11.10.0/';
  const kapali=/^(localhost|127\.)/.test(location.hostname)||location.protocol==='file:';
  let FB=null,kul=null,ref=null,zam=null,durum='yerel',unsub=null;
  const btn=$('#giris');
  function ciz(){
    if(kapali){btn.hidden=true;return}
    btn.hidden=false;
    if(kul){btn.textContent=durum==='kaydediliyor'?'Kaydediliyor…':durum==='hata'?'Bulut hatası':'Bulutta ✓';btn.classList.toggle('on',durum!=='hata')}
    else{btn.textContent='Giriş yap';btn.classList.remove('on')}
    const de=document.getElementById('durum');if(de)de.textContent=durumYazi();
  }
  function durumYazi(){
    if(kapali)return 'Deneme modu: kayıtlar bu bilgisayarda.';
    if(!kul)return 'Kayıtlar şu an sadece bu cihazda. Google ile giriş yaparsan bulutta saklanır, telefonda da bilgisayarda da aynı liste görünür.';
    return durum==='hata'?'Buluta kaydedilemedi, internet gelince tekrar denenecek. Kayıtlar bu cihazda duruyor.':`Kayıtlar bulutta (${kul.email||'hesap'}). Her cihazda aynı liste.`;
  }
  async function yukle(){
    if(kapali||FB)return FB;
    const [{initializeApp},A,F]=await Promise.all([import(CDN+'firebase-app.js'),import(CDN+'firebase-auth.js'),import(CDN+'firebase-firestore.js')]);
    const app=initializeApp(CFG,'tup-bulucu');
    FB={A,F,auth:A.getAuth(app),db:F.getFirestore(app)};
    A.getRedirectResult(FB.auth).catch(()=>{});
    A.onAuthStateChanged(FB.auth,u=>{kul=u;if(unsub){unsub();unsub=null}
      if(u)baglan();else{ref=null;durum='yerel'}ciz()});
    return FB;
  }
  function baglan(){
    const {F,db}=FB;ref=F.doc(db,'envanter',kul.uid);
    unsub=F.onSnapshot(ref,snap=>{
      if(snap.metadata.hasPendingWrites)return;
      if(!snap.exists()){S.sahip=kul.uid;S.guncel=S.guncel||Date.now();yerelKaydet();yaz();return}
      const x=snap.data();
      // Bu cihaz bu hesapla hiç eşleşmediyse buluttakini al (örnek verisi buluttakini ezmesin)
      if(S.sahip!==kul.uid||x.guncel>S.guncel){
        try{const yeni=JSON.parse(x.veri);if(yeni&&Array.isArray(yeni.dolaplar)){S=yeni;S.sahip=kul.uid;yerelKaydet();sahneKur();sec(SEL.d&&bul(SEL.d).d?SEL:{},{kaydir:false})}}catch(e){}
      }else if(x.guncel<S.guncel)yaz();
      durum='tamam';ciz();
    },()=>{durum='hata';ciz()});
  }
  function yaz(){
    if(!ref)return;clearTimeout(zam);durum='kaydediliyor';ciz();
    zam=setTimeout(()=>{const {F}=FB;
      F.setDoc(ref,{veri:JSON.stringify(S),guncel:S.guncel,eposta:kul.email||''}).then(()=>{durum='tamam';ciz()}).catch(()=>{durum='hata';ciz()});
    },700);
  }
  async function girisYap(){
    try{await yukle()}catch(e){alert('Bağlantı kurulamadı. İnternetini kontrol et.');return}
    const {A,auth}=FB;const p=new A.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
    try{await A.signInWithPopup(auth,p)}catch(e){
      if(/popup-blocked|operation-not-supported|web-storage/.test(e.code||''))return A.signInWithRedirect(auth,p);
      if(!/popup-closed|cancelled-popup/.test(e.code||''))alert('Giriş yapılamadı: '+(e.code||e.message));
    }
  }
  btn.onclick=async()=>{
    if(!kul)return girisYap();
    const v=await form('Bulut',[],{kaydet:'Tamam',sil:false,bilgi:`${esc(kul.email||'')} hesabıyla giriş yapıldı. Kayıtlar otomatik kaydediliyor.<br><br><button type="button" class="danger" id="cikis">Çıkış yap</button>`});
  };
  document.addEventListener('click',e=>{if(e.target.id==='cikis'&&FB){FB.A.signOut(FB.auth);dlg.close()}});
  if(!kapali)yukle().catch(()=>{});
  ciz();
  return {gonder(){if(kul)yaz()},durumYazi};
})();

/* ---------------- Başlat ---------------- */
panelCiz();
boyutla();
sahneHazir.then(()=>{
  sahneKur();kameraAyarla(true);$('#yuk').remove();requestAnimationFrame(dongu);
});
