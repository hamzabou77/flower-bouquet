import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const host = document.querySelector('#stage');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x100a11, 0.035);
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(0, 2.0, 13.7);
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
host.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = .055; controls.enablePan = false;
controls.minDistance = 8; controls.maxDistance = 19; controls.target.set(0,-.45,0);
controls.autoRotate = true; controls.autoRotateSpeed = .7;

scene.add(new THREE.HemisphereLight(0xffe8dc,0x21101b,2.0));
const key = new THREE.DirectionalLight(0xffe3c2,3.4); key.position.set(-4,7,8); scene.add(key);
const rim = new THREE.PointLight(0xff7f9b,65,18); rim.position.set(4,2,3); scene.add(rim);
const fill = new THREE.PointLight(0xffd59a,45,16); fill.position.set(-4,-1,4); scene.add(fill);
const bouquet = new THREE.Group(); scene.add(bouquet);
const mat=(color,roughness=.38,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness,side:THREE.DoubleSide});
const burgs=[0x4c1026,0x721a37,0x9e2948,0xc34c68];
const champ=[0x9d8069,0xc4a98e,0xe6d1b8,0xffead7];
const green=mat(0x25452f,.55), gold=mat(0xd6a95f,.24,.72), wrap=mat(0x5b142b,.42,.12), wrapHi=mat(0x9c3b55,.34,.1);

function makePetal(material, angle, radius, lift, width, length, twist=0){
  const geo=new THREE.SphereGeometry(1,18,14);
  const mesh=new THREE.Mesh(geo,material);
  mesh.position.set(Math.cos(angle)*radius, lift, Math.sin(angle)*radius);
  mesh.scale.set(width, length, .105);
  mesh.rotation.z=-.32 + Math.sin(angle)*.12;
  mesh.rotation.y=-angle+Math.PI/2+twist;
  return mesh;
}
function makeRose(x,y,z,scale,colors,seed=0){
  const g=new THREE.Group(); g.position.set(x,y,z); g.scale.setScalar(scale);
  const centerMat=mat(colors[0],.3);
  const core=new THREE.Mesh(new THREE.SphereGeometry(.18,20,16),centerMat);core.scale.set(1,.8,.8);g.add(core);
  for(let layer=0;layer<5;layer++){
    const count=layer===0?7:layer===1?10:12;
    const r=.10+layer*.19, lift=.06+layer*.025, w=.20+layer*.035, len=.25+layer*.025;
    const m=mat(colors[Math.min(layer,colors.length-1)],.3);
    for(let i=0;i<count;i++){
      const a=(i/count)*Math.PI*2+layer*.48+seed;
      const p=makePetal(m,a,r,lift,w,len,layer*.035);
      p.rotation.x=.18+layer*.07; p.rotation.z+=Math.cos(a)*.28;g.add(p);
    }
  }
  // Small curled inner petals create a visible rose spiral.
  for(let i=0;i<9;i++){
    const a=i*2.4+seed, r=.035+i*.018;
    const p=makePetal(mat(colors[2]||colors[1],.27),a,r,.19+i*.009,.105,.17,.25);
    p.rotation.x=.3;g.add(p);
  }
  return g;
}
function leaf(x,y,z,angle,s=1){
  const geo=new THREE.SphereGeometry(1,14,10);const m=new THREE.Mesh(geo,green);
  m.position.set(x,y,z);m.scale.set(.14*s,.43*s,.055*s);m.rotation.z=angle;m.rotation.y=angle*.4;bouquet.add(m);
  const vein=new THREE.Mesh(new THREE.CylinderGeometry(.009*s,.009*s,.65*s,5),mat(0x9aaf79,.65));vein.position.set(x,y,z+.045);vein.rotation.z=angle;bouquet.add(vein);
}
// Bouquet stems and leaves
for(let i=0;i<7;i++){
 const a=i*2.399, x=Math.cos(a)*(.3+i*.055), z=Math.sin(a)*(.3+i*.055);
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,3.5,8),green);stem.position.set(x,-2.35,z);stem.rotation.z=-x*.13;bouquet.add(stem);
 leaf(x-.28,-1.7,z+.08,-.7,.8);leaf(x+.25,-2.1,z+.1,.7,.72);
}
// Five sculpted roses, staggered like a florist's hand-tied bouquet.
const positions=[[-1.45,1.25,.1,1.02,burgs],[-.48,1.85,.45,.96,champ],[.65,1.75,.3,1.02,burgs],[1.55,1.05,.15,.9,champ],[0,.95,.8,.88,burgs],[-.95,.45,.3,.73,champ],[.95,.48,.35,.74,burgs]];
positions.forEach((p,i)=>bouquet.add(makeRose(...p,i*.73)));
// Pleated cone-shaped wrapping paper.
const cone=new THREE.Mesh(new THREE.CylinderGeometry(.62,1.55,3.35,64,24,true),wrap);cone.position.set(0,-2.25,0);cone.rotation.x=.04;bouquet.add(cone);
for(let i=0;i<32;i++){
 const a=i*Math.PI*2/32;
 const pts=[];for(let j=0;j<=20;j++){const t=j/20;const r=1.56*(1-t)+.62*t+.045*Math.sin(a*16);pts.push(new THREE.Vector3(Math.cos(a)*r,-3.92+3.35*t,Math.sin(a)*r));}
 const curve=new THREE.CatmullRomCurve3(pts);const line=new THREE.Mesh(new THREE.TubeGeometry(curve,24,.012,4,false),wrapHi);bouquet.add(line);
}
// Rear fan-shaped wrapper petals.
for(let i=0;i<13;i++){
 const a=-1.2+i*.2;const leafMesh=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),i%2?wrap:wrapHi);
 leafMesh.position.set(Math.sin(a)*1.55, .9+Math.cos(a)*.2,-.45);leafMesh.scale.set(.28,1.28,.09);leafMesh.rotation.z=-a*.65;bouquet.add(leafMesh);
}
// Satin bow: two sculpted loops and flowing ribbon tails.
function ribbonCurve(points,radius,material){const c=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const mesh=new THREE.Mesh(new THREE.TubeGeometry(c,64,radius,10,false),material);bouquet.add(mesh);}
for(const s of [-1,1]){
 const pts=[];for(let i=0;i<=60;i++){const t=i/60*Math.PI*2;pts.push([s*(.18+.82*Math.sin(t)), -2.12+.24*Math.sin(2*t), .75+.18*Math.cos(t)]);}ribbonCurve(pts,.075,gold);
 const tail=[[s*.15,-2.15,.78],[s*.5,-2.55,.82],[s*.85,-3.0,.78],[s*1.0,-3.45,.72],[s*.82,-3.72,.75]];ribbonCurve(tail,.095,gold);
}
const knot=new THREE.Mesh(new THREE.SphereGeometry(.22,20,16),mat(0xf0cf8c,.22,.65));knot.position.set(0,-2.12,.85);knot.scale.set(1,.8,.55);bouquet.add(knot);
// Sparkle particles around the bouquet.
const starGroup=new THREE.Group();scene.add(starGroup);const starMat=new THREE.MeshBasicMaterial({color:0xffe5ad});
for(let i=0;i<100;i++){
 const a=Math.random()*Math.PI*2, r=2.0+Math.random()*2.2, y=-1.5+Math.random()*5.8;
 const star=new THREE.Mesh(new THREE.OctahedronGeometry(.025+Math.random()*.035,0),starMat);
 star.position.set(Math.cos(a)*r,y,Math.sin(a)*r);star.userData.phase=Math.random()*Math.PI*2;starGroup.add(star);
}
// Delicate glowing heart-shaped trail behind the flowers.
const heartPts=[];for(let i=0;i<=180;i++){const t=i/180*Math.PI*2;const x=.16*16*Math.pow(Math.sin(t),3);const y=.16*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));heartPts.push(new THREE.Vector3(x*.52,y*.52+1.0,-1.5));}
const heart=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(heartPts),220,.012,5,false),new THREE.MeshBasicMaterial({color:0xffc58c,transparent:true,opacity:.42}));scene.add(heart);

function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(host);resize();
let t=0, sparkleBoost=0;
function animate(){requestAnimationFrame(animate);t+=.012;controls.update();bouquet.rotation.y=Math.sin(t*.32)*.035;bouquet.position.y=Math.sin(t*.8)*.045;
 starGroup.children.forEach(s=>{const pulse=.55+.45*Math.sin(t*2.2+s.userData.phase);s.scale.setScalar(pulse*(1+sparkleBoost*.8));s.material=starMat;});
 sparkleBoost*=.94;renderer.render(scene,camera);}
animate();
document.querySelector('#spin').addEventListener('click',()=>{controls.autoRotate=!controls.autoRotate;document.querySelector('#spin').classList.toggle('active',controls.autoRotate);});
document.querySelector('#replay').addEventListener('click',()=>{sparkleBoost=2.2;bouquet.rotation.y+=Math.PI*.22;});
