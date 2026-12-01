/* ===== part 1 ===== */
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ls=(a,b,t)=>a+(b-a)*t,ez=t=>t*t*(3-2*t);
const cv=document.getElementById('cv');let R=null;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){}
let tick=()=>{},dead=false;
function dbg(m){try{console.warn(m);let d=document.getElementById('dbg');if(!d){d=document.createElement('div');d.id='dbg';d.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:99;font:11px monospace;color:#ff8;background:#000c;padding:6px 8px;border-radius:8px;pointer-events:none;white-space:pre-wrap';document.body.appendChild(d)}d.textContent+=m+'\n'}catch(_){}}
addEventListener('error',e=>dbg('ERR '+(e.message||'')+' '+(e.lineno||'')));
if(R&&window.THREE){
const V=THREE.Vector3,rnd=Math.random;
const PRMAX=Math.min(devicePixelRatio||1,innerWidth<760?2:2),PRMIN=Math.min(1,PRMAX);let pr=PRMAX;
R.setPixelRatio(pr);R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.25;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.5,7000);
scene.fog=new THREE.Fog(0x2a1048,110,1000);
function ct(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}
// merge many boxes into ONE mesh (far fewer draw calls = smoother)
function mergeGeo(parts){const pos=[],nor=[],uv=[],col=[],idx=[];let off=0;
 parts.forEach(p=>{const g=p.g,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,I=g.index;
  for(let i=0;i<P.count;i++){pos.push(P.getX(i)+p.x,P.getY(i)+p.y,P.getZ(i)+p.z);nor.push(N.getX(i),N.getY(i),N.getZ(i));uv.push(U.getX(i),U.getY(i));if(p.c)col.push(p.c.r,p.c.g,p.c.b)}
  for(let j=0;j<I.count;j++)idx.push(I.getX(j)+off);off+=P.count;g.dispose()});
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(col.length)G.setAttribute('color',new THREE.Float32BufferAttribute(col,3));G.setIndex(idx);return G}
// sky
const skyT=ct(8,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#05031a');g.addColorStop(.28,'#1c0b4d');g.addColorStop(.42,'#6a1f9a');g.addColorStop(.48,'#ff4f9a');g.addColorStop(.5,'#ffb27a');g.addColorStop(.51,'#1a0c30');g.addColorStop(1,'#07040f');x.fillStyle=g;x.fillRect(0,0,w,h)});
const dome=new THREE.Mesh(new THREE.SphereGeometry(4500,32,16),new THREE.MeshBasicMaterial({map:skyT,side:THREE.BackSide,fog:false}));scene.add(dome);
const sp=new Float32Array(1200);for(let i=0;i<400;i++){const a=rnd()*6.283,e=.12+rnd()*.8,r=4300;sp[i*3]=Math.cos(a)*Math.cos(e)*r;sp[i*3+1]=Math.sin(e)*r;sp[i*3+2]=Math.sin(a)*Math.cos(e)*r}
const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:6,fog:false,sizeAttenuation:false,transparent:true,opacity:.85})));
const sunDir=new V(.2,.1,-.97).normalize();
const glowT=ct(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,240,230,1)');g.addColorStop(.15,'rgba(255,120,190,.85)');g.addColorStop(.45,'rgba(160,60,255,.3)');g.addColorStop(1,'rgba(100,40,200,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const glowW=ct(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));glow.scale.set(2200,2200,1);glow.position.copy(sunDir).multiplyScalar(4000);scene.add(glow);
const es=new THREE.Scene();es.add(dome.clone());es.add(glow.clone());
try{const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(es,.03).texture;pm.dispose()}catch(e){dbg('env: '+e.message)}
scene.add(new THREE.HemisphereLight(0x9a7aff,0x20103a,.7));
const key=new THREE.DirectionalLight(0xff7ab8,1.4);key.position.set(20,30,-200);scene.add(key);
const L1=new THREE.PointLight(0x20e8ff,3.5,140,1.6),L2=new THREE.PointLight(0xff3cc8,2.5,140,1.6);scene.add(L1,L2);
const mat=(c,m,r,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,metalness:m,roughness:r},o||{}));
const bas=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c,fog:false},o||{}));
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
function M(g,m,x,y,z,p){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);(p||scene).add(o);return o}
// floor: circuit board
const grT=ct(256,256,(x,w,h)=>{
 x.fillStyle='#04060f';x.fillRect(0,0,w,h);
 x.strokeStyle='rgba(24,224,255,.35)';x.lineWidth=1;x.strokeRect(1,1,w-2,h-2);
 x.shadowColor='#18e0ff';x.shadowBlur=6;x.lineCap='round';x.lineJoin='round';
 for(let i=0;i<14;i++){
  let px=(rnd()*16|0)*16,py=(rnd()*16|0)*16;
  x.strokeStyle=i%4?'#18e0ff':'#ff3cc8';x.lineWidth=i%4?2:1.5;
  x.beginPath();x.moveTo(px,py);
  for(let s=0;s<4;s++){if(rnd()<.5)px=cl(px+((rnd()*6|0)-3)*16,0,w);else py=cl(py+((rnd()*6|0)-3)*16,0,h);x.lineTo(px,py)}
  x.stroke();x.fillStyle=x.strokeStyle;x.beginPath();x.arc(px,py,4,0,6.283);x.fill();
 }
 x.shadowBlur=0;x.fillStyle='rgba(182,255,46,.5)';
 for(let i=0;i<5;i++)x.fillRect((rnd()*15|0)*16+3,(rnd()*15|0)*16+3,10,10);
});
grT.wrapS=grT.wrapT=THREE.RepeatWrapping;grT.repeat.set(220,220);
scene.add(new THREE.Mesh(new THREE.PlaneGeometry(3000,3000).rotateX(-Math.PI/2),mat(0x0a0818,.9,.18,{map:grT,emissive:0x22ccff,emissiveMap:grT,emissiveIntensity:.6})));
// server racks (merged into 3 meshes)
const rackT=ct(128,256,(x,w,h)=>{
 x.fillStyle='#07060f';x.fillRect(0,0,w,h);
 for(let r=0;r<16;r++){const y=r*16;
  x.fillStyle='#14122a';x.fillRect(2,y+2,w-4,12);
  x.fillStyle='#2a2646';for(let k=0;k<4;k++)x.fillRect(6+k*13,y+5,10,6);
  for(let c=0;c<6;c++){const q=rnd();x.fillStyle=q<.6?'#3dff7a':q<.82?'#6df0ff':q<.95?'#ffb02e':'#ff3a4a';x.globalAlpha=.55+rnd()*.45;x.fillRect(72+c*8,y+6,5,4)}
  x.globalAlpha=1}
});
rackT.wrapS=rackT.wrapT=THREE.RepeatWrapping;
const rM=[0,1,2].map(()=>mat(0x1a1430,.9,.15,{map:rackT,emissive:0xffffff,emissiveMap:rackT,emissiveIntensity:1}));
const bc=[0x20e8ff,0xff3cc8,0x3dff7a];
const rackParts=[[],[],[]],stripParts=[],tops=[];
function rack(x,z){const w=8+rnd()*8,d=8+rnd()*8,h=22+rnd()*55,g=B(w,h,d),uv=g.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(w+d)/16,uv.getY(i)*h/16);
 rackParts[rnd()*3|0].push({g,x,y:h/2,z});
 const c=new THREE.Color(bc[rnd()*3|0]);
 stripParts.push({g:B(.4,h*.9,.4),x:x+w/2,y:h*.5,z:z+d/2,c},{g:B(w*.8,.5,d*.8),x,y:h+.3,z,c});
 tops.push(new V(x,h+.6,z))}
for(let z=45;z>-260;z-=24){[-1,1].forEach(s=>{rack(s*(36+rnd()*6),z+rnd()*6);rack(s*(72+rnd()*30),z+rnd()*8);rack(s*(125+rnd()*40),z)})}
for(let x=-120;x<=120;x+=30)rack(x+rnd()*8,-280-rnd()*30);
// glowing aisle light strips
[[-24,0x20e8ff],[24,0xff3cc8],[-55,0xff3cc8],[55,0x20e8ff]].forEach(a=>stripParts.push({g:B(.5,.1,370),x:a[0],y:.07,z:-120,c:new THREE.Color(a[1])}));
rackParts.forEach((pts,i)=>scene.add(new THREE.Mesh(mergeGeo(pts),rM[i])));
scene.add(new THREE.Mesh(mergeGeo(stripParts),new THREE.MeshBasicMaterial({vertexColors:true})));
// cables + glowing data packets
const pkMat=bc.map(c=>new THREE.SpriteMaterial({map:glowW,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));
const packets=[];
for(let i=0;i<34;i++){
 const a=tops[rnd()*tops.length|0];
 const cand=tops.filter(b=>Math.sign(b.x)!==Math.sign(a.x)&&Math.abs(b.z-a.z)<14&&Math.abs(b.x-a.x)<130);
 if(!cand.length)continue;
 const b=cand[rnd()*cand.length|0];
 const mid=a.clone().add(b).multiplyScalar(.5);mid.y+=10+rnd()*12;
 const curve=new THREE.CatmullRomCurve3([a,mid,b]);
 scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(36)),new THREE.LineBasicMaterial({color:bc[i%3],transparent:true,opacity:.55})));
 const s=new THREE.Sprite(pkMat[i%3]);s.scale.set(4.5,4.5,1);scene.add(s);
 packets.push({m:s,curve,t:rnd(),sp:.08+rnd()*.14});
}
// core: network globe
const core=new THREE.Group();core.position.set(0,0,-34);scene.add(core);
const glowC=ct(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(32,232,255,.85)');g.addColorStop(.4,'rgba(32,160,255,.25)');g.addColorStop(1,'rgba(32,100,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const disc=new THREE.Mesh(new THREE.PlaneGeometry(70,70).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:glowC,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));disc.position.y=.2;core.add(disc);
// expanding shock-wave rings on the floor
const ripples=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.975,1,64).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x20e8ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.position.y=.15;core.add(m);return m});
const orb=new THREE.Group();orb.position.y=25;orb.scale.setScalar(.8);core.add(orb);
const ico=new THREE.Mesh(new THREE.IcosahedronGeometry(7,1),bas(0x20e8ff,{wireframe:true,transparent:true,opacity:.5}));orb.add(ico);
const ico2=new THREE.Mesh(new THREE.IcosahedronGeometry(4.6,1),bas(0xff3cc8,{wireframe:true,transparent:true,opacity:.4}));orb.add(ico2);
const nodes=new THREE.Points(ico.geometry,new THREE.PointsMaterial({map:glowW,color:0xbfe9ff,size:1.0,sizeAttenuation:true,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));ico.add(nodes);
const ball=new THREE.Mesh(new THREE.SphereGeometry(2.2,32,24),mat(0x6a5cff,.2,.4,{emissive:0x4a3cff,emissiveIntensity:.35,transparent:true,opacity:.5}));orb.add(ball);
const og=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.22}));og.scale.set(14,14,1);orb.add(og);
const rings=[0,1,2].map(i=>{const r=new THREE.Mesh(new THREE.TorusGeometry(10+i*1.8,.12,8,80),bas([0x20e8ff,0xff3cc8,0xb6ff2e][i]));r.rotation.set(i*1.0,i*.6,0);orb.add(r);return r});
function digT(ch,col){return ct(64,64,(x,w,h)=>{x.shadowColor=col;x.shadowBlur=10;x.fillStyle=col;x.font='bold 54px monospace';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,w/2,h/2+2)})}
const d0=digT('0','#20e8ff'),d1=digT('1','#ff3cc8'),g0=digT('0','#b6ff2e'),g1=digT('1','#b6ff2e');
const cubes=[];for(let i=0;i<26;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:i%2?d1:d0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));s.scale.set(2.4,2.4,1);orb.add(s);cubes.push(s)}
const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.2,3.2,260,24,1,true),new THREE.MeshBasicMaterial({color:0x40e8ff,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));beam.position.y=130;core.add(beam);
L1.position.set(0,20,-26);L2.position.set(0,12,-42);
// HUD panels
function hud(t,v,code){return ct(512,320,(x,w,h)=>{x.fillStyle='rgba(2,20,40,.72)';x.fillRect(0,0,w,h);x.strokeStyle='#20e8ff';x.lineWidth=3;x.strokeRect(3,3,w-6,h-6);x.fillStyle='#20e8ff';x.font='bold 34px monospace';x.fillText(t,24,56);x.font='bold 78px monospace';x.fillStyle='#fff';x.fillText(v,24,140);x.strokeStyle='#ff3cc8';x.lineWidth=3;x.beginPath();for(let i=0;i<=20;i++){const px=24+i*23,py=250-rnd()*55-i*2;i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke();x.font='22px monospace';x.fillStyle='#b6ff2e';x.fillText(code,24,300)})}
const panels=[['APP','iOS+AND','$ build mobile OK'],['WEB','100/100','$ deploy web  OK'],['SYSTEM','24/7','> api: ACTIVE']].map((d,i)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(10,6.2),new THREE.MeshBasicMaterial({map:hud(d[0],d[1],d[2]),transparent:true,side:THREE.DoubleSide,depthWrite:false,fog:false}));p.userData.a=i*2.094;core.add(p);return p});
// ===== IT zone: workstations, live code screens, floating code windows =====
let scr=[],tokens=[],wins=[],lastCode=0,codeStep=0;
try{
const KW=/^\s*(const|let|if|while|import|def|from|SELECT|return|async|await|class|function)\b/;
const SNIP=['const ctc = connect("cloud");','if (firewall.active) {','  deploy(model, "prod");','}','$ ssh root@ctc-core','$ docker compose up -d','import torch','def train(model, data):','  loss = model(data).sum()','SELECT * FROM servers;','$ git push origin main','$ npm run build  [OK]','async function scan() {','  await encrypt(AES256);','  return packets.length;','<div id="app"></div>','while (true) { monitor(); }','$ ping 10.0.0.1  OK'];
function codeScr(seed){const c=document.createElement('canvas');c.width=256;c.height=160;const x=c.getContext('2d');const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
 const draw=off=>{x.fillStyle='#04101c';x.fillRect(0,0,256,160);x.fillStyle='#0b2236';x.fillRect(0,0,256,16);
  ['#ff5f56','#ffbd2e','#27c93f'].forEach((q,i)=>{x.fillStyle=q;x.beginPath();x.arc(10+i*12,8,3.5,0,6.283);x.fill()});
  x.font='11px monospace';x.textBaseline='top';x.textAlign='left';
  for(let i=0;i<11;i++){const n=(off+i+seed*5)%SNIP.length,l=SNIP[n],y=22+i*12.5,m=l.match(KW);
   x.fillStyle='#3a5a78';x.fillText(String(n+1).padStart(2,'0'),4,y);
   if(l[0]==='$'){x.fillStyle='#b6ff2e';x.fillText(l,24,y)}
   else if(m){const k=m[0];x.fillStyle='#ff3cc8';x.fillText(k,24,y);x.fillStyle='#20e8ff';x.fillText(l.slice(k.length),24+x.measureText(k).width,y)}
   else{x.fillStyle='#8fdcff';x.fillText(l,24,y)}}
  if((off&1)===0){x.fillStyle='#b6ff2e';x.fillRect(24,22+11*12.5,6,9)}
  t.needsUpdate=true};
 draw(seed);return{t,draw}}
scr=[0,1,2,3,4,5,6].map(codeScr);
const backT=[hud('CPU','98%','$ top -n1'),hud('RAM','64GB','> free -h  OK'),hud('NET','10Gb','$ ping 8.8.8.8  OK')];
const keyT=ct(256,80,(x,w,h)=>{x.fillStyle='#07101a';x.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let k=0;k<15;k++){x.fillStyle=rnd()<.14?'#20e8ff':'#16293a';x.fillRect(4+k*16.6,4+r*19,14,16)}});
const keyM=new THREE.MeshBasicMaterial({map:keyT,fog:false});
const deskM=mat(0x1b1630,.7,.35),metalM=mat(0x2a2a3c,.9,.3),neon=[0x20e8ff,0xff3cc8,0xb6ff2e];
function scrMats(i){return[new THREE.MeshBasicMaterial({map:scr[i%3].t,fog:false}),new THREE.MeshBasicMaterial({map:backT[i%3],fog:false})]}
function ws(i,th,r,lap){
 const g=new THREE.Group();g.position.set(Math.sin(th)*r,0,Math.cos(th)*r);g.rotation.y=th;g.scale.setScalar(1.25);core.add(g);
 const nc=neon[i%3],sm=scrMats(i);
 [-5.2,5.2].forEach(x=>M(B(.6,4,5),metalM,x,2,0,g));
 M(B(12,.6,6),deskM,0,4.3,0,g);
 M(B(12.2,.15,.15),bas(nc),0,3.95,3.05,g);
 if(lap){
  M(B(6,.25,4),metalM,0,4.73,.6,g);
  M(new THREE.PlaneGeometry(5.2,1.9).rotateX(-Math.PI/2),keyM,0,4.87,1.1,g);
  const lid=new THREE.Group();lid.position.set(0,4.85,-1.4);lid.rotation.x=-.3;g.add(lid);
  M(B(6,4,.2),metalM,0,2,0,lid);
  M(new THREE.PlaneGeometry(5.5,3.4),sm[0],0,2,.11,lid);
  const bk=M(new THREE.PlaneGeometry(5.5,3.4),sm[1],0,2,-.11,lid);bk.rotation.y=Math.PI;
  M(B(1.6,.12,.05),bas(nc),0,2,-.12,lid);
 }else{
  M(B(3,.2,2),metalM,0,4.7,-.6,g);M(B(.8,1.8,.8),metalM,0,5.5,-.9,g);
  M(B(8,5,.5),metalM,0,8.9,-.9,g);
  M(new THREE.PlaneGeometry(7.4,4.4),sm[0],0,8.9,-.9+.27,g);
  const bk=M(new THREE.PlaneGeometry(7.4,4.4),sm[1],0,8.9,-.9-.27,g);bk.rotation.y=Math.PI;
  M(B(5.4,.25,1.8),metalM,0,4.72,2.1,g);
  M(new THREE.PlaneGeometry(5,1.5).rotateX(-Math.PI/2),keyM,0,4.86,2.1,g);
  M(B(.7,.25,1),metalM,3.9,4.72,2.1,g);
  M(B(2.4,5,4.5),metalM,-7.6,2.5,-.5,g);
  M(B(.2,4,.1),bas(nc),-7.0,2.6,1.78,g);
  M(new THREE.RingGeometry(.4,.75,16),bas(nc),-7.9,3.4,1.78,g);
 }
 // network cable to the core
 const wp=new V(Math.sin(th)*r*.7,.4,-34+Math.cos(th)*r*.7),a=new V(Math.sin(th)*r,4,-34+Math.cos(th)*r),e=new V(0,2.4,-34);
 const cu=new THREE.CatmullRomCurve3([a,wp,e]);
 scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(cu.getPoints(24)),new THREE.LineBasicMaterial({color:nc,transparent:true,opacity:.7})));
 const s=new THREE.Sprite(pkMat[i%3]);s.scale.set(4,4,1);scene.add(s);packets.push({m:s,curve:cu,t:rnd(),sp:.22+rnd()*.1});
}
for(let i=0;i<6;i++)ws(i,i*Math.PI/3,22,i%2===1);
// floating code windows
[0.5,-0.5,Math.PI-0.55,Math.PI+0.55].forEach((th,k)=>{
 const m=new THREE.Mesh(new THREE.PlaneGeometry(16,10),new THREE.MeshBasicMaterial({map:scr[3+k].t,transparent:true,opacity:.92,side:THREE.DoubleSide,depthWrite:false,fog:false}));
 m.position.set(Math.sin(th)*34,27,Math.cos(th)*34);m.rotation.y=th;
 m.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(16,10)),new THREE.LineBasicMaterial({color:[0x20e8ff,0xff3cc8][k%2]})));
 core.add(m);wins.push(m)});
// orbiting code tokens
function tokT(t,col){return ct(128,64,(x,w,h)=>{x.shadowColor=col;x.shadowBlur=10;x.fillStyle=col;x.font='bold 34px monospace';x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,h/2)})}
tokens=['</>','{ }','01','AI','sudo','git','SQL','404','>_','//','py','JS'].map((t,i)=>{
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tokT(t,['#20e8ff','#ff3cc8','#b6ff2e'][i%3]),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
 s.scale.set(6,3,1);orb.add(s);return s});
}catch(e){dbg('it-zone: '+e.message)}
// data streams with soft light trails
const trT=ct(128,8,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,1)');x.fillStyle=g;x.fillRect(0,0,w,h)});
const trG=new THREE.PlaneGeometry(14,.7),trG2=new THREE.PlaneGeometry(14,.7).rotateX(Math.PI/2);
const veh=[];for(let i=0;i<20;i++){const g=new THREE.Group(),c=i%2?0x20e8ff:0xff3cc8;
 const tm=new THREE.MeshBasicMaterial({map:trT,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
 M(trG,tm,-7,0,0,g);M(trG2,tm,-7,0,0,g);
 const h=new THREE.Sprite(new THREE.SpriteMaterial({map:glowW,color:0xffffff,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));h.scale.set(3.4,3.4,1);g.add(h);
 scene.add(g);g.userData={sp:(14+rnd()*24)*(i%3?1:-1),z:-8-rnd()*230,y:5+rnd()*45};g.position.set(rnd()*340-170,g.userData.y,g.userData.z);if(g.userData.sp<0)g.rotation.y=Math.PI;veh.push(g)}
// binary rain
function rain(map,n){const p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=rnd()*170-85;p[i*3+1]=rnd()*45;p[i*3+2]=rnd()*200-160;s[i]=3+rnd()*7}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
 scene.add(new THREE.Points(g,new THREE.PointsMaterial({map,size:2.2,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true})));return{g,sp:s,n}}
const rains=[rain(g0,130),rain(g1,130)];
let asp=1;function rs(){const W=innerWidth,H=innerHeight;R.setSize(W,H,false);asp=W/H;cam.aspect=asp;cam.updateProjectionMatrix()}addEventListener('resize',rs);rs();
try{const ap=()=>{const L=document.documentElement.getAttribute('data-theme')==='light';R.toneMappingExposure=L?1.75:1.25;scene.fog.color.setHex(L?0x8a74d6:0x2a1048);dome.material.color.setScalar(L?1.9:1);const F=document.documentElement.classList.contains('fx-off'),t=F?PRMIN:PRMAX;if(t!==pr){pr=t;R.setPixelRatio(pr);rs()}};ap();new MutationObserver(ap).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']})}catch(e){}
// mouse parallax
let mx=0,my=0,sx=0,sy=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
const tp=new V(),cp=new V(),pv=new V();let time=0,acc=0,fc=0,warm=0;
tick=(p,dt)=>{time+=dt;
// adaptive resolution: lower pixel ratio if frames are slow
if(++warm>90){acc+=dt;if(++fc>=40){if(acc/fc>.034&&pr>PRMIN){pr=Math.max(PRMIN,pr-.25);R.setPixelRatio(pr);rs()}acc=0;fc=0}}
const a=ez(cl(p/.3)),b=ez(cl((p-.3)/.5)),c=ez(cl((p-.8)/.2));
orb.rotation.y=time*.3;ico.rotation.x=time*.2;ico2.rotation.y=-time*.5;ico2.rotation.z=time*.25;orb.position.y=25+Math.sin(time*1.2)*.8;
nodes.material.size=1.0+Math.sin(time*3)*.2;
rings.forEach((r,i)=>{r.rotation.x+=.24*(i+1)*dt;r.rotation.y+=.36*dt});
cubes.forEach((q,i)=>{const t=time*.6+i*.24,r=13+Math.sin(i)*2;q.position.set(Math.cos(t)*r,Math.sin(t*1.3+i)*5,Math.sin(t)*r)});
panels.forEach(pn=>{const t=time*.25+pn.userData.a;pn.position.set(Math.cos(t)*19,17+Math.sin(time+pn.userData.a)*1.5,Math.sin(t)*19);pn.lookAt(cam.position)});
ripples.forEach((m,i)=>{const k=(time*.18+i/3)%1;m.scale.setScalar(8+k*70);m.material.opacity=(1-k)*(1-k)*.7});
disc.material.opacity=.8+Math.sin(time*2)*.2;
veh.forEach(v=>{const u=v.userData;v.position.x+=u.sp*dt;if(v.position.x>170)v.position.x=-170;if(v.position.x<-170)v.position.x=170});
packets.forEach(k=>{k.t=((k.t+k.sp*dt)%1+1)%1;k.curve.getPoint(k.t,pv);k.m.position.copy(pv)});
rM.forEach((m,i)=>{m.emissiveIntensity=.85+.4*Math.sin(time*3+i*2.1)});
rains.forEach(r=>{const pa=r.g.attributes.position;for(let i=0;i<r.n;i++){let y=pa.getY(i)-r.sp[i]*dt;if(y<0)y+=45;pa.setY(i,y)}pa.needsUpdate=true});
if(time-lastCode>.35){lastCode=time;codeStep++;scr.forEach((q,i)=>q.draw(codeStep+i*3))}
tokens.forEach((q,i)=>{const u=time*.35+i*.5236;q.position.set(Math.cos(u)*22,Math.sin(u*1.7+i)*6,Math.sin(u)*22)});
wins.forEach((w,i)=>{w.position.y=27+Math.sin(time*.8+i)*1.2});
tp.set(0,ls(8,18,a),ls(-5,-30,a));
const el=ls(.05,.5,a)*(1-b)+ls(.5,.9,b)+c*.35,az=ls(.35,.1,a)+ls(0,-1.4,b)+c*.2,d=(ls(58,40,a)+ls(0,-4,b)+c*70)*(asp<1?1.55:1);
cp.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(d).add(tp);
const k=1-Math.exp(-dt*3);sx+=(mx-sx)*k;sy+=(my-sy)*k;
cp.x+=sx*7+Math.sin(time*.22)*1.2;cp.y+=-sy*3.5+Math.sin(time*.3)*.7;
cam.position.copy(cp);cam.lookAt(tp);dome.position.set(cp.x,0,cp.z);
R.render(scene,cam)};
}else{document.getElementById('t1').insertAdjacentHTML('beforeend','<p style="margin-top:20px">WebGL មិនដំណើរការលើឧបករណ៍នេះ</p>')}
// text + scroll
const T='យើងបង្កើតកម្មវិធី វេបសាយ និងប្រព័ន្ធ ដែលធ្វើឱ្យអាជីវកម្មរបស់អ្នកលូតលាស់។'.split(' ');
const t2=document.getElementById('t2');T.forEach(w=>{const s=document.createElement('span');s.textContent=w;t2.appendChild(s)});
const sp2=[...t2.children],t1=document.getElementById('t1'),t3=document.getElementById('t3'),trk=document.getElementById('track'),bar=document.getElementById('bar'),hint=document.getElementById('hint');
let cur=0,tg=0,last=performance.now(),TH=trk.offsetHeight,LP=-1;const rTH=()=>{TH=trk.offsetHeight;LP=-1};addEventListener("resize",rTH);addEventListener("load",rTH);
function upd(){tg=cl(scrollY/(TH-innerHeight));bar.style.width=tg*100+'%'}
addEventListener('scroll',upd,{passive:true});upd();
function loop(now){const dt=Math.max(.001,Math.min(.05,(now-last)/1000||.016));last=now;
cur+=(tg-cur)*(1-Math.exp(-dt*7));if(Math.abs(tg-cur)<.0003)cur=tg;const p=cur;

if(p!==LP){LP=p;const c=ez(cl((p-.8)/.18));
t1.style.opacity=1-cl(p/.16);t1.style.transform=`translate3d(0,${-p*400}px,0) scale(${1+p*1.2})`;hint.style.opacity=1-cl(p/.05);
const n=sp2.length,st=.36,en=.68;
sp2.forEach((s,i)=>{const k=cl((p-st)/(en-st)*(n+1)-i);s.style.opacity=k*(1-cl((p-.84)/.08));s.style.transform=`translate3d(0,${(1-k)*30}px,0)`});
t3.style.opacity=c;t3.style.transform=`translate3d(0,${(1-c)*40}px,0)`}
if(!dead&&scrollY<TH&&!document.hidden){try{tick(p,dt)}catch(e){dead=true;dbg('tick: '+e.message+' | '+String(e.stack||'').split('\n').slice(0,3).join(' / '))}}
requestAnimationFrame(loop)}requestAnimationFrame(loop);
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('on')),{threshold:.2});
document.querySelectorAll('.c').forEach((c,i)=>{c.style.transitionDelay=i*.12+'s';io.observe(c)});

/* ===== part 2 ===== */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* progress + glow */
const rd=$('#rd');
function onS(){const h=document.documentElement;
 const r=rd.getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight*.75-r.top)/(r.height+innerHeight*.25)));rd.style.setProperty('--p',p.toFixed(3));}
addEventListener('scroll',onS,{passive:true});onS();
const gl=$('#glow');let gx=0,gy=0,gq=0;addEventListener('pointermove',e=>{gx=e.clientX;gy=e.clientY;if(!gq){gq=1;requestAnimationFrame(()=>{gq=0;gl.style.transform='translate3d('+gx+'px,'+gy+'px,0)'})}},{passive:true});
/* reveal + count up + terminal start */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('on');io.unobserve(e.target);
 e.target.querySelectorAll&&e.target.querySelectorAll('[data-n]').forEach(cu);if(e.target.classList.contains('t'))e.target.classList.add('on')}),{threshold:.2});
$$('.rv').forEach(x=>io.observe(x));
function cu(el){const n=+el.dataset.n,d=+el.dataset.d||0,s=el.dataset.s||'',t0=performance.now();
 (function f(t){const k=Math.min(1,(t-t0)/1600),v=n*(1-Math.pow(1-k,4));el.textContent=(d?v.toFixed(d):Math.round(v).toLocaleString('en-US'))+s;if(k<1)requestAnimationFrame(f)})(t0)}
/* title scramble */
(function(){const h=$('#t1 h1'),fin='CAMBODIA<br>TECH CORE',ch='01▮▯◢◣<>/\\#@%';if(rm)return;let i=0;const id=setInterval(()=>{i++;h.innerHTML=fin.replace(/[A-Z0-9]/g,(c,j)=>j<i/1.2?c:ch[Math.random()*ch.length|0]);if(i>12*1.2+6){h.innerHTML=fin;clearInterval(id)}},45)})();
/* tilt cards + magnetic buttons */
$$('.cd').forEach(c=>{c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;c.style.setProperty('--mx',x+'px');c.style.setProperty('--my',y+'px');
 if(!rm&&e.pointerType==='mouse')c.style.transform=`perspective(900px) rotateX(${(.5-y/r.height)*7}deg) rotateY(${(x/r.width-.5)*9}deg) translateZ(6px)`});
 c.addEventListener('pointerleave',()=>c.style.transform='')});
$$('.mg').forEach(b=>{b.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.28}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')});
/* AI console */
const L=[['p','ctc new --type=mobile-app --name=shop'],['o','✓ បង្កើតគម្រោង iOS + Android រួចរាល់'],['p','ctc build --web --system=pos'],['o','✓ វេបសាយ និងប្រព័ន្ធ POS បានបង្កើត — សាកល្បងជោគជ័យ'],['p','ctc deploy --prod'],['o','✓ ដាក់ឱ្យប្រើប្រាស់ជោគជ័យ · ហាងរបស់អ្នកបើកហើយ'],['p','ctc status'],['o','● ONLINE · uptime 99.99% · 3 products live']];
const tp=$('#tp');let started=false;
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting&&!started){started=true;run()}}).observe(tp);
async function run(){const sl=ms=>new Promise(r=>setTimeout(r,ms));
 while(true){let html='';for(const [t,s] of L){if(t==='p'){let cur='';for(const c of s){cur+=c;tp.innerHTML=html+'<span class="p">$ </span>'+cur+'<span class="cur"></span>';await sl(rm?0:28)}html+='<span class="p">$ </span>'+s+'\n';await sl(350)}
  else{html+='<span class="oo">'+s+'</span>\n';tp.innerHTML=html+'<span class="cur"></span>';await sl(650)}}
  await sl(3200)}}
/* waitlist */
$('#sb').onclick=()=>{const v=$('#em').value.trim(),ok=$('#ok');
 if(!/^\S+@\S+\.\S+$/.test(v)){ok.style.color='#ff6b9a';ok.textContent='✕ សូមបញ្ចូលអ៊ីមែលឱ្យត្រឹមត្រូវ';return}
 try{localStorage.setItem('nexus_wl',v)}catch(e){}ok.style.color='';ok.textContent='✓ អរគុណ! យើងនឹងទាក់ទងអ្នកក្នុងពេលឆាប់ៗ';$('#em').value=''};
/* command palette */
const pal=$('#pal'),pi=$('#pi'),pl=$('#pl');
const cmds=[['សេវាកម្មទាំងអស់','#core'],['Mobile App','#core'],['Website','#core'],['Business System','#core'],['UI/UX Design','#core'],['ដំណើរការធ្វើការ','#live'],['ផែនទីផ្លូវ','#road'],['សាកល្បង Demo','#lab'],['ប្រវត្តិរូបស្ថាបនិក (Access)','#access'],['បង្កើតគម្រោង','#join']];
let sel=0,cur=cmds;
function draw(){pl.innerHTML=cur.map((c,i)=>`<li class="${i===sel?'a':''}" data-i="${i}">${c[0]}<small>${c[1]}</small></li>`).join('')||'<li>គ្មានលទ្ធផល</li>'}
function open(){pal.classList.add('on');pi.value='';cur=cmds;sel=0;draw();setTimeout(()=>pi.focus(),30)}
function close(){pal.classList.remove('on')}
function go(i){const c=cur[i];if(!c)return;close();document.querySelector(c[1]).scrollIntoView({behavior:'smooth'})}
$('#ko').onclick==open;pal.onclick=e=>{if(e.target===pal)close()};
pl.onclick=e=>{const li=e.target.closest('li');if(li&&li.dataset.i)go(+li.dataset.i)};
pi.oninput=()=>{const q=pi.value.toLowerCase();cur=cmds.filter(c=>c[0].toLowerCase().includes(q)||c[1].includes(q));sel=0;draw()};
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();pal.classList.contains('on')?close():open();return}
 if(!pal.classList.contains('on'))return;if(e.key==='Escape')close();else if(e.key==='ArrowDown'){sel=Math.min(cur.length-1,sel+1);draw();e.preventDefault()}else if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);draw();e.preventDefault()}else if(e.key==='Enter')go(sel)});
const hp=$('#hp'),hf=$('#hf'),hv=$('#hv'),trk=$('#track');
function hud(){const p=Math.min(1,Math.max(0,scrollY/(TH-innerHeight)));hp.textContent=String(Math.round(p*100)).padStart(3,'0')+'%';hf.style.height=p*100+'%'}
addEventListener('scroll',hud,{passive:true});hud();
setInterval(()=>{if(document.hidden)return;hv.textContent='ACTIVE USERS '+(12000+(Math.random()*900|0)).toLocaleString('en-US')},900);

/* ===== LAB: particles ===== */
const pc=$('#pc'),px=pc.getContext('2d');let PW,PH,pa=[],pm={x:-999,y:-999},pd=Math.min(devicePixelRatio||1,1.5);
function pinit(){PW=pc.clientWidth;PH=pc.clientHeight;pc.width=PW*pd;pc.height=PH*pd;const o=document.createElement('canvas');o.width=PW;o.height=PH;const c=o.getContext('2d');c.fillStyle='#fff';c.font=`800 ${Math.min(PH*.62,PW*.27)}px Unbounded,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('2050',PW/2,PH/2);const d=c.getImageData(0,0,PW,PH).data,st=PW<500?5:4;pa=[];for(let y=0;y<PH;y+=st)for(let x=0;x<PW;x+=st)if(d[(y*PW+x)*4+3]>128)pa.push({x:Math.random()*PW,y:Math.random()*PH,hx:x,hy:y,vx:0,vy:0})}
pinit();addEventListener('resize',pinit);let PV=true;new IntersectionObserver(e=>{PV=e[0].isIntersecting}).observe(pc);
pc.addEventListener('pointermove',e=>{const r=pc.getBoundingClientRect();pm.x=e.clientX-r.left;pm.y=e.clientY-r.top});pc.addEventListener('pointerleave',()=>pm.x=-999);
pc.addEventListener('click',()=>pa.forEach(p=>{p.vx+=(Math.random()-.5)*40;p.vy+=(Math.random()-.5)*40}));
(function pf(){if(!PV){requestAnimationFrame(pf);return}px.setTransform(pd,0,0,pd,0,0);px.clearRect(0,0,PW,PH);for(const p of pa){const dx=p.x-pm.x,dy=p.y-pm.y,d=dx*dx+dy*dy;if(d<9000){const f=(1-d/9000)*6,l=Math.sqrt(d)||1;p.vx+=dx/l*f;p.vy+=dy/l*f}
 p.vx+=(p.hx-p.x)*.05;p.vy+=(p.hy-p.y)*.05;p.vx*=.86;p.vy*=.86;p.x+=p.vx;p.y+=p.vy;const sp=Math.min(1,Math.hypot(p.vx,p.vy)/6);px.fillStyle=`hsl(${75+sp*150+p.hx/PW*60},100%,${60+sp*20}%)`;px.fillRect(p.x,p.y,2.4,2.4)}requestAnimationFrame(pf)})();
/* telemetry */
const ch=$$('.tl2 canvas'),dat=[[],[],[]],base=[62,7.4,38],rg=[[30,95],[4,10],[10,90]];
ch.forEach((c,i)=>{c.width=c.clientWidth*2;c.height=112;for(let k=0;k<40;k++)dat[i].push(base[i])});
function tel(){if(!PV)return;ch.forEach((c,i)=>{const a=dat[i],g=c.getContext('2d');let v=a[a.length-1]+(Math.random()-.5)*(rg[i][1]-rg[i][0])*.18;v=Math.max(rg[i][0],Math.min(rg[i][1],v));a.push(v);a.shift();
 g.clearRect(0,0,c.width,112);const col=['#c8ff3d','#34e5ff','#ff4fd8'][i],W=c.width;g.beginPath();a.forEach((y,k)=>{const X=k/39*W,Y=104-(y-rg[i][0])/(rg[i][1]-rg[i][0])*92;k?g.lineTo(X,Y):g.moveTo(X,Y)});g.strokeStyle=col;g.lineWidth=3;g.shadowColor=col;g.shadowBlur=10;g.stroke();g.shadowBlur=0;g.lineTo(W,112);g.lineTo(0,112);const gr=g.createLinearGradient(0,0,0,112);gr.addColorStop(0,col+'55');gr.addColorStop(1,'transparent');g.fillStyle=gr;g.fill();
 $('#v'+i).textContent=i===0?Math.round(v)+'%':i===1?v.toFixed(1):Math.round(v*1000+Math.random()*90).toLocaleString('en-US')})}
setInterval(tel,700);tel();
/* AI chat */
const ai=$('#ai'),ms=$('#ms');let hello=false;
function msg(t,c){const d=document.createElement('div');d.className=c;ms.appendChild(d);if(c==='u'||rm){d.textContent=t;ms.scrollTop=1e5;return}let i=0;(function f(){d.textContent=t.slice(0,i+=2);ms.scrollTop=1e5;if(i<t.length)setTimeout(f,16)})()}
const R=[[/price|cost|តម្លៃ|ថ្លៃ/i,'តម្លៃអាស្រ័យលើទំហំ និងមុខងារ។ សូមទុកអ៊ីមែលនៅផ្នែកខាងក្រោម ដើម្បីទទួលបានការប៉ាន់ស្មានដោយឥតគិតថ្លៃ។'],[/mobile|android|ios|app|កម្មវិធី/i,'យើងបង្កើតកម្មវិធី iOS និង Android លឿន ស្រាល និងប្រើងាយ ជាមួយភាសាខ្មែរពេញលេញ។'],[/web|វេបសាយ|ហាង/i,'យើងបង្កើតវេបសាយក្រុមហ៊ុន ហាងអនឡាញ និង Landing Page ដែលលឿន ស្អាត និងត្រូវគ្រប់អេក្រង់។'],[/system|ប្រព័ន្ធ|pos|erp|dashboard/i,'យើងបង្កើតប្រព័ន្ធគ្រប់គ្រង ការលក់ ស្តុក បុគ្គលិក និងរបាយការណ៍ តាមតម្រូវការអាជីវកម្មរបស់អ្នក។'],[/design|ui|ux|រចនា/i,'យើងរចនា UI/UX ងាយប្រើ និងស្អាត ចាប់ពី Wireframe ដល់ Prototype មុនចាប់ផ្តើមអភិវឌ្ឍ។'],[/join|ចូលរួម|contact|ទំនាក់ទំនង|email|ពិភាក្សា/i,'ទុកអ៊ីមែលរបស់អ្នកនៅផ្នែក "បង្កើតគម្រោងរបស់អ្នក" ខាងក្រោម យើងនឹងទាក់ទងវិញដើម្បីពិភាក្សា។']];
function ask(q){msg(q,'u');setTimeout(()=>msg((R.find(r=>r[0].test(q))||[0,'ខ្ញុំអាចប្រាប់អំពី កម្មវិធីទូរស័ព្ទ វេបសាយ ប្រព័ន្ធ និងការរចនា UI/UX។ សូមសួរបានគ្រប់ពេល!'])[1],'b'),450)}
function tg(){ai.classList.toggle('on');if(!hello){hello=true;msg('សួស្តី! ខ្ញុំគឺ CTC AI ។ សួរអ្វីអំពីសេវាបង្កើតកម្មវិធី វេបសាយ និងប្រព័ន្ធ បានទាំងអស់។','b')}}
$('#fab').onclick=tg;$('#x').onclick=tg;
$('#af').onsubmit=e=>{e.preventDefault();const i=$('#aq'),v=i.value.trim();if(v){ask(v);i.value=''}};
$$('#sg button').forEach(b=>b.onclick=()=>ask(b.textContent));
/* accent theme */
const H=document.documentElement;let PICK=null,RR='def',FX='on';
const thb=$('#thb'),thp=$('#thp'),sws=$$('#thp .thsw i'),cpk=$('#thc');
function mark(){const L=H.getAttribute('data-theme')==='light';sws.forEach(i=>i.classList.toggle('sel',i.dataset.c===PICK));$$('#thm button').forEach(b=>b.classList.toggle('sel',(b.dataset.m==='light')===L));$$('#thr button').forEach(b=>b.classList.toggle('sel',b.dataset.r===RR));$$('#thf button').forEach(b=>b.classList.toggle('sel',b.dataset.f===FX))}
function acc(c,sv){PICK=c;const L=H.getAttribute('data-theme')==='light',v=L?`color-mix(in srgb,${c} 52%,#0c1a08)`:c,r=H.style;r.setProperty('--ac',v);r.setProperty('--lime',v);r.setProperty('--acL',v);if(sv!==false)try{localStorage.setItem('nx_ac',c)}catch(e){}mark()}
function setRR(v,sv){RR=v;H.classList.remove('rr-sharp','rr-round','rr-slant');if(v!=='def')H.classList.add('rr-'+v);if(sv!==false)try{localStorage.setItem('nx_rr',v)}catch(e){}mark()}
function setFX(v,sv){FX=v;H.classList.toggle('fx-off',v==='off');if(sv!==false)try{localStorage.setItem('nx_fx',v)}catch(e){}mark()}
sws.forEach(i=>i.onclick=()=>pickAll(i.dataset.c));
cpk.oninput=()=>pickAll(cpk.value);
$$('#thm button').forEach(b=>b.onclick=()=>{const L=H.getAttribute('data-theme')==='light';if((b.dataset.m==='light')!==L)$('#lt').click()});
$$('#thr button').forEach(b=>b.onclick=()=>setRR(b.dataset.r));
$$('#thf button').forEach(b=>b.onclick=()=>setFX(b.dataset.f));
$('#thx').onclick=()=>{PICK=null;try{localStorage.removeItem('nx_hue')}catch(e){}HUE=0;applyHue(false);['--ac','--lime','--acL'].forEach(k=>H.style.removeProperty(k));['nx_ac','nx_rr','nx_fx'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});setRR('def',false);setFX('on',false)};
thb.onclick=e=>{e.stopPropagation();const o=thp.classList.toggle('on');thb.setAttribute('aria-expanded',o)};
document.addEventListener('click',e=>{if(!e.target.closest('#th,#lt'))thp.classList.remove('on')});
addEventListener('keydown',e=>{if(e.key==='Escape')thp.classList.remove('on')});
try{const c=localStorage.getItem('nx_ac');if(c)acc(c,false);setRR(localStorage.getItem('nx_rr')||'def',false);setFX(localStorage.getItem('nx_fx')||'on',false)}catch(e){}
new MutationObserver(()=>{PICK&&acc(PICK,false);mark()}).observe(H,{attributes:true,attributeFilter:['data-theme']});mark();
/* aircraft + UFO switch */
let CR='on';
function crMark(){$$('#thcr button').forEach(b=>b.classList.toggle('sel',b.dataset.q===CR))}
function crApply(sv){H.classList.toggle('nocraft',CR==='off');if(sv!==false)try{localStorage.setItem('nx_cr',CR)}catch(e){}crMark()}
$$('#thcr button').forEach(b=>b.onclick=()=>{CR=b.dataset.q;crApply()});
$('#thx').addEventListener('click',()=>{CR='on';crApply(false);try{localStorage.removeItem('nx_cr')}catch(e){}});
try{CR=localStorage.getItem('nx_cr')==='off'?'off':'on'}catch(e){}
crApply(false);
/* glass mode */
let GL='off',GT=55,GB=22;
function gMark(){const q=$('#thq');if(q)q.setAttribute('aria-pressed',GL==='on'?'true':'false');$$('#thgl button').forEach(b=>b.classList.toggle('sel',b.dataset.g===GL));const t=$('#thgt'),b=$('#thgb');if(t)t.value=GT;if(b)b.value=GB;const a=$('#thgtv'),c=$('#thgbv');if(a)a.textContent=GT+'%';if(c)c.textContent=GB+'px'}
function gApply(sv){H.classList.toggle('glass',GL==='on');H.style.setProperty('--gA',((100-GT)/100).toFixed(2));H.style.setProperty('--gB',GB+'px');if(sv!==false)try{localStorage.setItem('nx_gl',GL+','+GT+','+GB)}catch(e){}gMark()}
$$('#thgl button').forEach(b=>b.onclick=()=>{GL=b.dataset.g;gApply()});
$('#thgt').oninput=e=>{GT=+e.target.value;GL='on';gApply()};
$('#thgb').oninput=e=>{GB=+e.target.value;GL='on';gApply()};
$('#thx').addEventListener('click',()=>{GL='off';GT=55;GB=22;gApply(false);try{localStorage.removeItem('nx_gl')}catch(e){}});
try{const g=(localStorage.getItem('nx_gl')||'').split(',');if(g.length===3){GL=g[0]==='on'?'on':'off';GT=+g[1]||55;GB=+g[2]||22}}catch(e){}
gApply(false);
$('#thq').onclick=()=>{GL=GL==='on'?'off':'on';gApply()};
/* whole-site hue */
function hueOf(hex){const r=parseInt(hex.slice(1,3),16)/255,g=parseInt(hex.slice(3,5),16)/255,b=parseInt(hex.slice(5,7),16)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),dl=mx-mn;if(!dl)return 0;let h=mx===r?((g-b)/dl)%6:mx===g?(b-r)/dl+2:(r-g)/dl+4;return((h*60)%360+360)%360}
/* primary colour = exact accent + rotate the rest of the site (cyan/magenta/violet, 3D, canvases) with it */
function pickAll(c){acc(c);const d=Math.round(((hueOf(c)-hueOf('#c8ff3d'))%360+360)%360);hueLater(d);mark()}
let HUE=0;
const BD={ac:'#c8ff3d',c:'#34e5ff',m:'#ff4fd8',v:'#8b5cff'},BL={ac:'#3f7d00',c:'#0a86a8',m:'#c026a3',v:'#6d3df0'};
function rot(hex,d){let r=parseInt(hex.slice(1,3),16)/255,g=parseInt(hex.slice(3,5),16)/255,b=parseInt(hex.slice(5,7),16)/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,dl=mx-mn;let h=0,s=0;if(dl){s=dl/(1-Math.abs(2*l-1));h=mx===r?((g-b)/dl)%6:mx===g?(b-r)/dl+2:(r-g)/dl+4;h*=60}h=((h+d)%360+360)%360;const k=n=>{const a=(n+h/30)%12;return l-s*Math.min(l,1-l)*Math.max(-1,Math.min(a-3,9-a,1))};return '#'+[k(0),k(8),k(4)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')}
function rotRGB(r,g,b,d){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,dl=mx-mn;if(!dl)return[r*255,g*255,b*255];const s=dl/(1-Math.abs(2*l-1));let h=mx===r?((g-b)/dl)%6:mx===g?(b-r)/dl+2:(r-g)/dl+4;h=((h*60+d)%360+360)%360;const k=n=>{const a=(n+h/30)%12;return(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(a-3,9-a,1)))*255};return[k(0),k(8),k(4)]}
function rotLit(str,d){return str.replace(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])/g,(m,h)=>{let al='';if(h.length===3||h.length===4){if(h.length===4)al=h[3]+h[3];h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2]}else if(h.length===8){al=h.slice(6);h=h.slice(0,6)}const c=rotRGB(parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16),d);return'#'+c.map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')).join('')+al}).replace(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(,\s*[\d.%]+\s*)?\)/g,(m,r,g,b,a)=>{const c=rotRGB(+r,+g,+b,d).map(x=>Math.max(0,Math.min(255,Math.round(x))));return(a?'rgba(':'rgb(')+c.join(',')+(a||'')+')'})}
function rotStr(t,d){return t.split(/(url\([^)]*\))/).map((x,i)=>i%2?x:rotLit(x,d)).join('')}
function rotCSS(css,d){const P=css.split(/([{}])/);let o='';for(let i=0;i<P.length;i++){const t=P[i];if(t==='{'||t==='}'||P[i+1]!=='}'){o+=t}else o+=rotStr(t,d)}return o}
let INL=null;
function recolor(d){document.querySelectorAll('style:not([data-nxo])').forEach(st=>{if(st.__o===undefined)st.__o=st.textContent;const n=d?rotCSS(st.__o,d):st.__o;if(st.textContent!==n)st.textContent=n});
 if(!INL){INL=[];document.querySelectorAll('[style]').forEach(e=>{if(e===document.documentElement)return;const L=[];(e.getAttribute('style')||'').split(';').forEach(x=>{const i=x.indexOf(':');if(i>0){const v=x.slice(i+1).trim();if(/#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(v))L.push([x.slice(0,i).trim(),v])}});if(L.length)INL.push([e,L])})}
 INL.forEach(([e,L])=>L.forEach(([k,v])=>e.style.setProperty(k,d?rotStr(v,d):v)))}
function applyHue(sv){const d=HUE;recolor(d);
 if(d){H.setAttribute('data-nxp','1');H.style.setProperty('--hue',d+'deg')}else{H.removeAttribute('data-nxp');H.style.removeProperty('--hue')}
 if(sv!==false)try{localStorage.setItem('nx_hue',d)}catch(e){}
 const g=$('#thg');if(g)g.value=d;$$('#thh b').forEach(b=>b.classList.toggle('sel',+b.dataset.h===d))}
let HP=0;function hueLater(d){HUE=((+d%360)+360)%360;if(HP)return;HP=requestAnimationFrame(()=>{HP=0;applyHue()})}
function setHue(d,sv){HUE=((+d%360)+360)%360;applyHue(sv)}
[[0,'Neon'],[60,'Sunset'],[130,'Sky'],[200,'Violet'],[270,'Rose'],[330,'Lime']].forEach(([d,n])=>{const b=document.createElement('b');b.dataset.h=d;b.title=n;b.style.background=`linear-gradient(135deg,${rot('#c8ff3d',d)},${rot('#34e5ff',d)} 55%,${rot('#ff4fd8',d)})`;b.onclick=()=>{PICK=null;['--ac','--lime','--acL'].forEach(k=>H.style.removeProperty(k));try{localStorage.removeItem('nx_ac')}catch(e){}setHue(d);mark()};$('#thh').appendChild(b)});
$('#thg').oninput=e=>{if(PICK){PICK=null;H.style.removeProperty('--ac');H.style.removeProperty('--lime');H.style.removeProperty('--acL');try{localStorage.removeItem('nx_ac')}catch(e2){}}hueLater(e.target.value);mark()};
try{const h=+localStorage.getItem('nx_hue');if(h)setHue(h,false)}catch(e){}


/* cursor ring */
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!rm){const rg2=$('#rg');let X=0,Y=0,tx=0,ty=0;rg2.style.display='block';addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY});
 document.addEventListener('pointerover',e=>rg2.classList.toggle('h',!!e.target.closest('a,button,.cd,input,canvas#pc,#th i')));
 (function f(){const dx=tx-X,dy=ty-Y;if(dx*dx+dy*dy>.04){X+=dx*.22;Y+=dy*.22;rg2.style.transform=`translate3d(${X}px,${Y}px,0)`}requestAnimationFrame(f)})()}

/* boot sequence v2 */
(()=>{const b=$('#boot');let seen=0;try{seen=sessionStorage.getItem('nx_boot')}catch(e){}
 if(rm||seen){b.remove();return}
 const bl=$('#bl'),bc=$('#bc2'),bp=$('#bp'),hx=$('#hx'),L=['> loading dev environment','> compiling mobile apps','> building websites','> connecting business systems','> ready to deploy'];
 L.forEach((t,i)=>setTimeout(()=>bl.insertAdjacentHTML('beforeend','<div>'+t+' <span class="ok">OK</span></div>'),350+i*420));
 const hv=setInterval(()=>{let r='';for(let i=0;i<5;i++)r+=((Math.random()*4294967295)>>>0).toString(16).padStart(8,'0')+' ';hx.textContent=(r+'\n'+hx.textContent).slice(0,2200)},45);
 const t0=performance.now(),D=2600;
 (function f(t){const k=Math.min(1,(t-t0)/D);bc.style.strokeDashoffset=339.3*(1-k);bp.textContent=Math.round(k*100)+'%';
  if(k<1)requestAnimationFrame(f);else{clearInterval(hv);b.classList.add('fl');setTimeout(()=>b.classList.add('off'),380);try{sessionStorage.setItem('nx_boot','1')}catch(e){}setTimeout(()=>b.remove(),1500)}})(t0)})();

/* ===== flying craft 2050 ===== */
(()=>{if(rm)return;const cv=$('#fly'),g=cv.getContext('2d');Object.defineProperty(g,'shadowBlur',{set(){},get(){return 0}});let W,H,d=1,cr=[],nx=0;
 function rs(){W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d}addEventListener('resize',rs);rs();
 const cols=()=>[getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()||'#c8ff3d','#34e5ff','#ff4fd8','#ffffff'];
 function spawn(n){const dir=Math.random()<.5?1:-1,y0=H*(.08+Math.random()*.8),z=.45+Math.random()*1.1,sp=(1.6+Math.random()*2.6)*z*(.8+.4*Math.random()),c=cols()[Math.random()*4|0],ph=Math.random()*6.3,am=10+Math.random()*50;
  for(let i=0;i<n;i++)cr.push({x:dir>0?-60-i*46*z:W+60+i*46*z,y:y0+i*22*z,y0:y0+i*22*z,dir,z,sp,c,ph,am,t:[],a:0,ag:1})}
 function body(o){const s=o.z*1.1;g.save();g.translate(o.x*d,o.y*d);g.scale(d*s*o.dir,d*s);g.rotate(o.a*o.dir);
  g.shadowColor=o.c;g.shadowBlur=14;g.fillStyle='#0a0d18';g.strokeStyle=o.c;g.lineWidth=1.4;
  g.beginPath();g.moveTo(16,0);g.lineTo(-2,-3);g.lineTo(-10,-10);g.lineTo(-7,-1.5);g.lineTo(-11,0);g.lineTo(-7,1.5);g.lineTo(-10,10);g.lineTo(-2,3);g.closePath();g.fill();g.stroke();
  g.shadowBlur=0;g.fillStyle=o.c;g.globalAlpha=.9;g.beginPath();g.ellipse(5,0,3.4,1.2,0,0,6.3);g.fill();
  g.globalAlpha=1;g.shadowBlur=18;g.shadowColor=o.c;g.fillStyle='#fff';g.beginPath();g.arc(-11.5,0,2.2+Math.sin(performance.now()/60+o.ph)*.5,0,6.3);g.fill();
  if(Math.sin(performance.now()/180+o.ph)>.55){g.fillStyle='#ff3b5c';g.beginPath();g.arc(-9,-9,1.2,0,6.3);g.fill()}g.restore()}
 let last=performance.now();
 (function f(t){if(!cr.length&&t<=nx){requestAnimationFrame(f);return}const dt=Math.min(40,t-last)/16.7;last=t;g.clearRect(0,0,cv.width,cv.height);
  if(t>nx&&cr.length<4&&!document.hidden){spawn(Math.random()<.25?3:1);nx=t+1800+Math.random()*3600}
  cr=cr.filter(o=>o.x>-200&&o.x<W+200);
  for(const o of cr){const px=o.x,py=o.y;o.x+=o.sp*o.dir*dt;o.y=o.y0+Math.sin((o.x+o.ph*90)/(140+o.am*2))*o.am;o.a=Math.atan2(o.y-py,(o.x-px)*o.dir)*.9;
   o.t.push([o.x,o.y]);if(o.t.length>34)o.t.shift();
   if(o.t.length>2){for(let i=1;i<o.t.length;i++){const k=i/o.t.length;g.strokeStyle=o.c;g.globalAlpha=k*k*.55;g.lineWidth=(.8+k*2.2)*o.z*d;g.lineCap='round';g.beginPath();g.moveTo(o.t[i-1][0]*d-o.dir*10*o.z*d,o.t[i-1][1]*d);g.lineTo(o.t[i][0]*d-o.dir*10*o.z*d,o.t[i][1]*d);g.stroke()}g.globalAlpha=1}
   body(o)}
  requestAnimationFrame(f)})(last)})();

/* ===== UFO ===== */
(()=>{if(rm)return;const cv=$('#ufo'),g=cv.getContext('2d');Object.defineProperty(g,'shadowBlur',{set(){},get(){return 0}});let W,H,d=1,U=[],nx=3500;
 function rs(){W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d}addEventListener('resize',rs);rs();
 const C=['#7dffb0','#34e5ff','#ff4fd8'];
 function spawn(){const dir=Math.random()<.5?1:-1,z=.8+Math.random()*.7;U.push({x:dir>0?-90:W+90,y:H*(.15+Math.random()*.4),tx:W*(.2+Math.random()*.6),ty:H*(.2+Math.random()*.4),z,c:C[Math.random()*3|0],st:0,tm:0,n:0,bm:0,ph:Math.random()*6,v:0,vx:0})}
 function draw(u,t){g.save();g.translate(u.x*d,u.y*d);g.scale(d*u.z,d*u.z);g.rotate(Math.max(-.25,Math.min(.25,u.vx*.05)));const c=u.c;
  if(u.bm>.02){const L=Math.min(H/u.z-u.y/u.z,300),gr=g.createLinearGradient(0,8,0,L);gr.addColorStop(0,c+'88');gr.addColorStop(1,c+'00');g.globalAlpha=u.bm;g.fillStyle=gr;g.beginPath();g.moveTo(-14,8);g.lineTo(14,8);g.lineTo(58,L);g.lineTo(-58,L);g.closePath();g.fill();
   g.fillStyle='#fff';for(let i=0;i<9;i++){const k=((t/1400+i*.113)%1),yy=8+(L-8)*(1-k),xx=Math.sin(i*7.1+t/500)*(14+44*(yy/L));g.globalAlpha=u.bm*(1-k)*.9;g.fillRect(xx,yy,1.8,1.8)}g.globalAlpha=1}
  g.shadowColor=c;g.shadowBlur=26;g.fillStyle=c+'33';g.beginPath();g.ellipse(0,6,30,5,0,0,6.3);g.fill();g.shadowBlur=0;
  const bg=g.createLinearGradient(0,-10,0,12);bg.addColorStop(0,'#cfd8ee');bg.addColorStop(.5,'#5d6a8a');bg.addColorStop(1,'#1a2036');g.fillStyle=bg;g.beginPath();g.ellipse(0,2,36,9,0,0,6.3);g.fill();
  g.strokeStyle=c;g.lineWidth=1.2;g.shadowColor=c;g.shadowBlur=10;g.stroke();g.shadowBlur=0;
  const dg=g.createRadialGradient(-4,-12,1,0,-8,16);dg.addColorStop(0,'#ffffffcc');dg.addColorStop(.5,c+'66');dg.addColorStop(1,c+'22');g.fillStyle=dg;g.beginPath();g.ellipse(0,-3,15,12,0,Math.PI,0);g.closePath();g.fill();g.strokeStyle=c+'aa';g.stroke();
  for(let i=0;i<7;i++){const a=i/7*6.283+t/260,lx=Math.cos(a)*29,b=Math.sin(a);if(b<-.1)continue;g.fillStyle=i%2?'#fff':c;g.shadowColor=c;g.shadowBlur=10;g.globalAlpha=.55+.45*b;g.beginPath();g.arc(lx,3+b*4.5,1.7,0,6.3);g.fill()}
  g.restore()}
 let last=performance.now();
 (function f(t){if(!U.length&&t<=nx){requestAnimationFrame(f);return}const dt=Math.min(40,t-last)/16.7;last=t;g.clearRect(0,0,cv.width,cv.height);
  if(t>nx&&U.length<1&&!document.hidden){spawn();nx=t+9000+Math.random()*9000}
  U=U.filter(u=>u.x>-160&&u.x<W+160&&u.y>-120&&u.y<H+120||u.st===0);
  for(const u of U){const ox=u.x;
   if(u.st===0||u.st===1){u.x+=(u.tx-u.x)*.028*dt;u.y+=(u.ty-u.y)*.028*dt;u.bm=Math.max(0,u.bm-.04*dt);if(Math.hypot(u.tx-u.x,u.ty-u.y)<10){u.st=2;u.tm=t+1800+Math.random()*1600}}
   else if(u.st===2){u.bm=Math.min(1,u.bm+.03*dt);u.y+=Math.sin(t/300+u.ph)*.25;if(t>u.tm){u.n++;u.bm=0;if(u.n>=3){u.st=3;u.tx=u.x<W/2?-200:W+200;u.ty=u.y-H*.3}else{u.st=1;u.tx=W*(.12+Math.random()*.76);u.ty=H*(.15+Math.random()*.45)}}}
   else{u.x+=(u.tx-u.x)*.02*dt+(u.tx>u.x?3:-3)*dt;u.y+=(u.ty-u.y)*.02*dt;u.bm=0}
   u.vx=(u.x-ox)/dt;draw(u,t)}
  requestAnimationFrame(f)})(last)})();


/* ===== fingerprint access ===== */
(()=>{const fp=$('#fp'),fs=$('#fs'),ds=$('#ds');let p=0,hold=false,busy=false,raf=0,lt=0;
 let h='';for(let i=0;i<8;i++){const rx=9+i*6.2,ry=12+i*7.6;h+='<ellipse cx="60" cy="68" rx="'+rx+'" ry="'+ry+'" stroke-dasharray="'+(18+i*6)+' '+(5+(i%3)*4)+'" stroke-dashoffset="'+(i*17)+'"/>'}
 h+='<path d="M60 20v10M44 34c-9 8-12 20-10 34M76 34c9 8 12 20 10 34M60 108v-10"/>';$('#fb').innerHTML=h;$('#fl').innerHTML=h;
 let ru=0;
 function upd(){fx.style.setProperty('--p',p.toFixed(3));const pc=Math.round(p*100);$('#pc2').textContent=String(pc).padStart(3,'0')+'%';$('#rm').textContent=pc+'%';
  const t=performance.now();if(hold&&t-ru>110){ru=t;$('#rp').textContent=68+(Math.random()*9|0);$('#rs').textContent=(Math.random()*65535|0).toString(16).toUpperCase().padStart(4,'0')}if(p<=0){$('#rp').textContent='--';$('#rs').textContent='0000'}}
 const fx=$('.fpx');if(matchMedia('(hover:hover)').matches){fx.addEventListener('pointermove',e=>{const r=fx.getBoundingClientRect();fx.style.transform='perspective(900px) rotateX('+((.5-(e.clientY-r.top)/r.height)*12)+'deg) rotateY('+(((e.clientX-r.left)/r.width-.5)*12)+'deg)'});fx.addEventListener('pointerleave',()=>fx.style.transform='')}
 function st(t,ok){fs.textContent=t;fs.classList.toggle('ok',!!ok)}
 function loop(t){const dt=Math.min(50,t-lt||16);lt=t;p+=hold?dt/1900:-dt/600;p=Math.max(0,Math.min(1,p));fp.style.setProperty('--p',p.toFixed(3));upd();
  if(hold)st('◎ កំពុងផ្ទៀងផ្ទាត់… '+String(Math.round(p*100)).padStart(2,'0')+'%');
  if(p>=1){done();return}
  if(p<=0&&!hold){fp.classList.remove('hold');st('▸ ចុចសង្កត់ដើម្បីស្កេន');raf=0;return}
  raf=requestAnimationFrame(loop)}
 function go(){if(busy||ds.classList.contains('on'))return;hold=true;fp.classList.add('hold');if(!raf){lt=performance.now();raf=requestAnimationFrame(loop)}}
 function stop(){hold=false}
 function done(){raf=0;hold=false;busy=true;fp.classList.remove('hold');fp.classList.add('ok');st('✓ ACCESS GRANTED',true);try{navigator.vibrate&&navigator.vibrate([40,30,90])}catch(e){}
  const r=fp.getBoundingClientRect();ds.style.setProperty('--ox',(r.left+r.width/2)+'px');ds.style.setProperty('--oy',(r.top+r.height/2)+'px');
  setTimeout(()=>{ds.classList.add('on');document.documentElement.style.overflow='hidden';ds.scrollTop=0;$('#dx').focus({preventScroll:true})},500)}
 function close(){if(!ds.classList.contains('on'))return;ds.classList.remove('on');document.documentElement.style.overflow='';
  setTimeout(()=>{p=0;fp.style.setProperty('--p',0);upd();fp.classList.remove('ok');st('▸ ចុចសង្កត់ដើម្បីស្កេន');busy=false},700)}
 fp.addEventListener('pointerdown',e=>{e.preventDefault();try{fp.setPointerCapture(e.pointerId)}catch(_){}go()});
 ['pointerup','pointercancel','lostpointercapture'].forEach(n=>fp.addEventListener(n,stop));
 fp.addEventListener('contextmenu',e=>e.preventDefault());
 fp.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();go()}});fp.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')stop()});
 $('#dx').onclick=close;addEventListener('keydown',e=>{if(e.key==='Escape')close()});
})();

/* ===== 2050 pass 2: rail, decode, tags ===== */
(()=>{const S=$$('section.s');S.forEach((e,i)=>e.dataset.tag='SEC-0'+(i+1)+' // SYNC OK');
 const N={core:'CORE',live:'LIVE',lab:'LAB',access:'ACCESS',road:'ROAD',join:'JOIN'},rl=$('#rail');
 rl.innerHTML=S.filter(e=>N[e.id]).map(e=>'<a href="#'+e.id+'" data-l="'+N[e.id]+'" aria-label="'+N[e.id]+'"><i></i></a>').join('');
 const A=[...rl.children];
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)A.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});S.forEach(e=>N[e.id]&&io.observe(e));
 if(rm)return;const ch='01<>/\\#@$%&';
 function dec(el){const t=el.textContent;let i=0;const id=setInterval(()=>{i++;el.textContent=t.split('').map((c,j)=>c===' '||j<i?c:ch[Math.random()*ch.length|0]).join('');if(i>t.length+1){el.textContent=t;clearInterval(id)}},30)}
 const dd=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){dd.unobserve(e.target);dec(e.target)}}),{threshold:.8});$$('.eb').forEach(e=>dd.observe(e));
})();

/* ===== 2050 pass 3: sheen + clock ===== */
(()=>{if(!rm)$$('.cd>div').forEach((d,i)=>{const e=document.createElement('i');e.className='sh';e.style.animationDelay=(-i*1.3)+'s';d.appendChild(e)});
 const c=$('#clk');function t(){c.textContent=new Date().toLocaleTimeString('en-GB')}t();setInterval(t,1000)})();

/* ===== pass 4: HUD coords, nav spy, card index ===== */
(()=>{let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
 const fx=$('#fx'),fy=$('#fy'),nv=$('nav'),pad=n=>String(n).padStart(4,'0');
 let SH=document.documentElement.scrollHeight,lx='',ly='';addEventListener('resize',()=>SH=document.documentElement.scrollHeight);addEventListener('load',()=>SH=document.documentElement.scrollHeight);
 setInterval(()=>{if(document.hidden)return;const a='X:'+pad(Math.round(mx))+' Y:'+pad(Math.round(my));if(a!==lx){lx=a;fx.textContent=a}const b='SCRL '+String(Math.round(scrollY/Math.max(1,SH-innerHeight)*100)).padStart(3,'0')+'%';if(b!==ly){ly=b;fy.textContent=b}},300);
 addEventListener('scroll',()=>nv.classList.toggle('sm',scrollY>80),{passive:true});
 const na=$$('nav a[href^="#"]');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)na.forEach(a=>a.classList.toggle('act',a.getAttribute('href')==='#'+e.target.id&&!a.classList.contains('go')))}),{rootMargin:'-45% 0px -50% 0px'});
 $$('section.s').forEach(e=>io.observe(e));
 $$('.cd>div').forEach((d,i)=>{const e=document.createElement('em');e.className='ix';e.textContent='MOD-'+String(i+1).padStart(2,'0');d.appendChild(e)});
})();
})();

/* ===== part 3 ===== */
(()=>{const h=document.documentElement,b=document.getElementById('lt');if(!b)return;let t;try{t=localStorage.getItem('nx_theme')}catch(e){}
function set(m){if(m==='light')h.setAttribute('data-theme','light');else h.removeAttribute('data-theme');b.textContent=m==='light'?'☾':'☀';try{localStorage.setItem('nx_theme',m)}catch(e){}}
set(t==='light'?'light':'dark');b.addEventListener('click',()=>set(h.getAttribute('data-theme')==='light'?'dark':'light'))})();

/* ===== part 4 ===== */
/* smooth pass 3: pause off-screen animations + pause when tab hidden */
(()=>{if(!('IntersectionObserver' in window))return;
const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('paused',!e.isIntersecting)),{rootMargin:'120px 0px'});
document.querySelectorAll('.cd,.pn,.con,.dc,.mq,.tk,.jn,.st,.fpx,section.s .eb').forEach(e=>io.observe(e));
document.addEventListener('visibilitychange',()=>document.documentElement.classList.toggle('tabhid',document.hidden));
})();

/* whole-site format options */
(()=>{const H=document.documentElement,P=document.getElementById('thp'),C=document.getElementById('dcfg'),G=document.getElementById('dg2');if(!P)return;const SC=[P,C].filter(Boolean);
const D={vf:'on',pf:'round',ps:'m',dl:'l'};
function put(k,v,sv){[...H.classList].filter(c=>c.startsWith(k+'-')).forEach(c=>H.classList.remove(c));if(v!==D[k])H.classList.add(k+'-'+v);
 SC.forEach(c=>c.querySelectorAll('[data-k="'+k+'"] button').forEach(b=>b.classList.toggle('sel',b.dataset.v===v)));
 if(sv!==false)try{localStorage.setItem('nx_s_'+k,v)}catch(e){}}
SC.forEach(c=>c.querySelectorAll('[data-k]').forEach(r=>r.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>put(r.dataset.k,b.dataset.v)))));
if(G&&C){G.addEventListener('click',e=>{e.stopPropagation();const o=C.classList.toggle('on');G.setAttribute('aria-expanded',o)});document.getElementById('dcr').addEventListener('click',()=>document.getElementById('thx').click())}
document.getElementById('thx').addEventListener('click',()=>Object.keys(D).forEach(k=>{put(k,D[k],false);try{localStorage.removeItem('nx_s_'+k)}catch(e){}}));
const OK={vf:['on','off'],pf:['round','soft','hex','sq'],ps:['s','m','l'],dl:['l','c','r']};Object.keys(D).forEach(k=>{let v=D[k];try{v=localStorage.getItem('nx_s_'+k)||v}catch(e){}if(OK[k].indexOf(v)<0)v=D[k];put(k,v,false)});
})();

/* ===== part 5 ===== */
(function(){var b=document.getElementById('mb'),m=document.getElementById('mp');if(!b||!m)return;
function t(o){m.classList.toggle('on',o);b.setAttribute('aria-expanded',o);m.setAttribute('aria-hidden',!o)}
b.addEventListener('click',function(e){e.stopPropagation();t(!m.classList.contains('on'))});
m.addEventListener('click',function(e){if(e.target.closest('a'))t(false)});
document.addEventListener('click',function(e){if(!m.contains(e.target))t(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape')t(false)});
})();
