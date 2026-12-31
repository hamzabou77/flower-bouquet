import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const host=document.querySelector('#stage');
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(34,1,.1,100);
camera.position.set(0,1.0,13.2);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
host.appendChild(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;controls.dampingFactor=.06;controls.enablePan=false;
controls.minDistance=8.5;controls.maxDistance=17;controls.target.set(0,-.65,0);controls.autoRotate=true;controls.autoRotateSpeed=.48;
scene.add(new THREE.HemisphereLight(0xffeee6,0x29121c,2.1));
const key=new THREE.DirectionalLight(0xffe4cc,3.2);key.position.set(-4,7,7);scene.add(key);
const fill=new THREE.PointLight(0xffb2b9,42,16);fill.position.set(4,1,4);scene.add(fill);
const rim=new THREE.PointLight(0xffd6a0,48,14);rim.position.set(-4,2,-3);scene.add(rim);
const bouquet=new THREE.Group();scene.add(bouquet);
const material=(c,r=.42,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:THREE.DoubleSide});
const green=material(0x244a32,.55),leafLight=material(0x426b43,.52),veinMat=material(0x9baf78,.6);
const gold=material(0xd8b477,.25,.48),paper=material(0x681b31,.62),paperLight=material(0x8b3048,.48),paperBack=material(0x3a101e,.7);
const rosePalettes=[
 [0x5c1028,0x781a36,0x982b49,0xb9435d],
 [0xe9d8c4,0xf4e7d8,0xfff1e3,0xd8bfa9],
 [0x76152f,0x982443,0xb73555,0xd45b72],
 [0xdcc7b1,0xf0dfce,0xffeee0,0xc6a98f]
];
function petalGeometry(length,width,cupping=.22){
 const rows=12,cols=12,verts=[],uv=[],idx=[];
 for(let i=0;i<=rows;i++){
  const v=i/rows;
  const w=Math.pow(Math.sin(Math.PI*v),.72)*width*(.78+.22*v);
  for(let j=0;j<=cols;j++){
   const u=j/cols*2-1;
   const x=u*w;
   const y=v*length;
   const z=cupping*(u*u)*Math.sin(Math.PI*v)+.045*Math.sin(v*Math.PI);
   verts.push(x,y,z);uv.push(j/cols,v);
  }
 }
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const a=i*(cols+1)+j,b=a+cols+1;idx.push(a,b,a+1,b,b+1,a+1);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
const petalGeoCache=new Map();
function petalGeo(l,w,c){const k=[l,w,c].join('|');if(!petalGeoCache.has(k))petalGeoCache.set(k,petalGeometry(l,w,c));return petalGeoCache.get(k);}
function makeRose(x,y,z,scale,palette,seed=0){
 const flower=new THREE.Group();flower.position.set(x,y,z);flower.scale.setScalar(scale);
 const center= new THREE.Mesh(new THREE.SphereGeometry(.115,20,16),material(palette[0],.38));center.scale.set(1,.8,1);flower.add(center);
 // Three overlapping, cupped petal rings; petals face outward and gently lift at the rim.
 const rings=[{n:6,r:.055,l:.34,w:.19,tilt:.52},{n:9,r:.14,l:.43,w:.22,tilt:.30},{n:12,r:.25,l:.49,w:.245,tilt:.12}];
 rings.forEach((ring,ri)=>{
  for(let i=0;i<ring.n;i++){
   const a=(i/ring.n)*Math.PI*2+seed+ri*.31;
   const mesh=new THREE.Mesh(petalGeo(ring.l,ring.w,.24),material(palette[Math.min(ri+1,3)],.42));
   mesh.position.set(Math.cos(a)*ring.r,Math.sin(a)*ring.r*.42,.035+ri*.035);
   mesh.rotation.z=a-Math.PI/2;mesh.rotation.x=-ring.tilt;mesh.rotation.y=Math.cos(a)*.12;
   flower.add(mesh);
  }
 });
 // Small curled inner petals make the centre read as a rose, not a flat rosette.
 for(let i=0;i<5;i++){
  const a=i*2.4+seed;const p=new THREE.Mesh(petalGeo(.23,.105,.18),material(palette[0],.36));
  p.position.set(Math.cos(a)*.045,Math.sin(a)*.025,.16);p.rotation.z=a-Math.PI/2;p.rotation.x=-.45;flower.add(p);
 }
 const calyx=new THREE.Mesh(new THREE.ConeGeometry(.18,.3,7),green);calyx.position.z=-.12;calyx.rotation.x=Math.PI;flower.add(calyx);
 return flower;
}
function addLeaf(x,y,z,angle,size=1){
 const g=new THREE.Group();g.position.set(x,y,z);g.rotation.z=angle;
 const leaf=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),leafLight);leaf.scale.set(.13*size,.42*size,.045*size);g.add(leaf);
 const vein=new THREE.Mesh(new THREE.CylinderGeometry(.008*size,.008*size,.68*size,6),veinMat);vein.position.z=.045*size;g.add(vein);bouquet.add(g);
}
// A balanced, forward-facing cluster: five roses, with the rear flowers still visible while rotating.
const flowers=[
 [-1.05,.95,.20,1.02,rosePalettes[0]],
 [0,.1,.72,.96,rosePalettes[1]],
 [1.05,.92,.18,1.02,rosePalettes[2]],
 [-.48,1.72,-.35,.83,rosePalettes[3]],
 [.55,1.72,-.38,.83,rosePalettes[0]]
];
flowers.forEach((f,i)=>bouquet.add(makeRose(...f,i*.61)));
// Stems and foliage are kept behind the flower heads, with no dark spikes through the petals.
flowers.forEach((f,i)=>{
 const [x,y,z,s]=f;const stem=new THREE.Mesh(new THREE.CylinderGeometry(.018,.027,2.75,10),green);
 stem.position.set(x*.42,-1.65,z-.08);stem.rotation.z=-x*.09;bouquet.add(stem);
 addLeaf(x*.42-.28,-1.45,z+.02,-.8,.9);addLeaf(x*.42+.24,-1.9,z+.03,.72,.85);
});
// Soft, folded wrapping: curved paper panels flare around the bouquet rather than a hard cone.
function makeWrapPanel(start,end,mat,offset=0){
 const shape=new THREE.Shape();shape.moveTo(-.58,-3.55);shape.quadraticCurveTo(-1.48,-2.05,-1.72,-.62);shape.quadraticCurveTo(-.1,-.22,1.48,-.72);shape.quadraticCurveTo(1.15,-2.55,.58,-3.55);shape.closePath();
 const geo=new THREE.ShapeGeometry(shape,32);const mesh=new THREE.Mesh(geo,mat);mesh.position.set(0,0,-.38+offset);mesh.rotation.z=start;mesh.scale.set(end,1,1);bouquet.add(mesh);
}
makeWrapPanel(-.12,1,paperBack,-.13);makeWrapPanel(.03,1,paper,.02);makeWrapPanel(.15,.86,paperLight,.12);
// Fine gold fold lines on the wrapper.
for(let i=-4;i<=4;i++){
 const x=i*.19;const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(x*.55,-3.48,.16),new THREE.Vector3(x*.8,-2.5,.17),new THREE.Vector3(x,-1.2,.17),new THREE.Vector3(x*.78,-.52,.16)]);
 bouquet.add(new THREE.Mesh(new THREE.TubeGeometry(curve,24,.009,5,false),gold));
}
// Ribbon knot and two soft loops.
const knot=new THREE.Mesh(new THREE.SphereGeometry(.16,20,16),gold);knot.position.set(0,-2.15,.34);knot.scale.set(1.2,.75,.65);bouquet.add(knot);
for(const s of [-1,1]){
 const pts=[];for(let i=0;i<=50;i++){const a=i/50*Math.PI*2;pts.push(new THREE.Vector3(s*(.13+.55*Math.cos(a)),-2.13+.22*Math.sin(a),.36));}
 const curve=new THREE.CatmullRomCurve3(pts);bouquet.add(new THREE.Mesh(new THREE.TubeGeometry(curve,60,.045,8,false),gold));
 const tail=new THREE.Mesh(new THREE.PlaneGeometry(.34,1.05),paperLight);tail.position.set(s*.34,-2.78,.28);tail.rotation.z=s*-.18;bouquet.add(tail);
}
// Warm, restrained floating sparkles.
const sparkles=new THREE.Group();scene.add(sparkles);const sparkleMat=new THREE.MeshBasicMaterial({color:0xffdfad});
for(let i=0;i<75;i++){const a=Math.random()*Math.PI*2,r=2.2+Math.random()*2.1,y=-1.5+Math.random()*5.2;const star=new THREE.Mesh(new THREE.OctahedronGeometry(.018+Math.random()*.025),sparkleMat);star.position.set(Math.cos(a)*r,y,Math.sin(a)*r);star.userData.phase=Math.random()*6.28;sparkles.add(star);}
function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(host);resize();let time=0,boost=0;
function animate(){requestAnimationFrame(animate);time+=.012;controls.update();bouquet.position.y=Math.sin(time*.7)*.035;bouquet.rotation.z=Math.sin(time*.35)*.012;sparkles.children.forEach(s=>s.scale.setScalar(.7+.3*Math.sin(time*2+s.userData.phase)+boost));boost*=.94;renderer.render(scene,camera);}
animate();
document.querySelector('#spin').addEventListener('click',()=>{controls.autoRotate=!controls.autoRotate;document.querySelector('#spin').classList.toggle('active',controls.autoRotate);});
document.querySelector('#replay').addEventListener('click',()=>{boost=1.8;});
