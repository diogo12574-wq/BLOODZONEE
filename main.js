import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mount = document.getElementById('scene');
let scene, camera, renderer, clock, avatar, rotate = true;
const isMobile = window.matchMedia('(max-width: 700px)').matches;

function makeMaterial(color, roughness=0.8, metalness=0) {
  return new THREE.MeshStandardMaterial({color, roughness, metalness});
}
function addBox(parent, x,y,z, sx,sy,sz, color, material=null) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz), material || makeMaterial(color));
  mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
function buildScene() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x82909b);
  scene.fog = new THREE.Fog(0x82909b, 15, 58);
  camera = new THREE.PerspectiveCamera(38, innerWidth/innerHeight, .1, 100);
  camera.position.set(0, 2.6, 9.5);
  renderer = new THREE.WebGLRenderer({antialias: !isMobile, alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.35 : 1.8));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = !isMobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  mount.appendChild(renderer.domElement);

  const hemi = new THREE.HemisphereLight(0xdde9ff, 0x333b40, 2.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe0c2, 3.1); sun.position.set(-5,9,6); sun.castShadow=true; scene.add(sun);
  const redLight = new THREE.PointLight(0xd62c38, 18, 13); redLight.position.set(3,2,1); scene.add(redLight);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(100,100), makeMaterial(0x343b3d));
  ground.rotation.x=-Math.PI/2; ground.position.y=-.03; ground.receiveShadow=true; scene.add(ground);
  // Platform and industrial lobby structures
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(2.7,3.1,.22,48), makeMaterial(0x252b32,.55,.35));
  platform.position.set(0,.1,0); platform.receiveShadow=true; platform.castShadow=true; scene.add(platform);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.5,.035,8,80), new THREE.MeshStandardMaterial({color:0xe13b45,emissive:0x76151c,emissiveIntensity:1.4}));
  ring.rotation.x=Math.PI/2; ring.position.y=.23; scene.add(ring);

  // Rear hangar
  addBox(scene,0,2.2,-7,13,4.4,.6,0x303740);
  addBox(scene,-4.2,1.4,-6.6,3.2,2.8,.2,0x171d24);
  addBox(scene,4.2,1.4,-6.6,3.2,2.8,.2,0x171d24);
  addBox(scene,0,4.5,-6.8,13,.18,.8,0x171d24);
  for(let i=-5;i<=5;i+=2.5){
    const beam=addBox(scene,i,2.2,-6.25,.12,4.2,.12,0x69727c);
  }
  // Crates and warning lights
  for(let i=0;i<6;i++){
    const x=(i%3)*1.25-4.6, z=-2.5-Math.floor(i/3)*1.15;
    addBox(scene,x,.48,z,.95,.95,.95,i%2?0x424b52:0x343d45);
    const stripe=addBox(scene,x,.98,z,.98,.06,.98,0xb52d36);
  }
  for(let i=0;i<5;i++){
    const pole=addBox(scene,-6.2+i*3.1,2.1,-3.8,.08,4,.08,0x20262d);
    const lamp=new THREE.PointLight(0xff3d47,7,5); lamp.position.set(-6.2+i*3.1,3.8,-3.8); scene.add(lamp);
  }
  avatar = createAvatar();
  scene.add(avatar);
  // Background silhouettes
  for(let i=0;i<14;i++){
    const h=2+Math.random()*4;
    const b=addBox(scene,(Math.random()-.5)*27,h/2,-12-Math.random()*12,1.2,h,1.2,0x4c555b);
    b.material=makeMaterial(0x4c555b);
  }
  clock=new THREE.Clock();
}
function createAvatar(){
  const group=new THREE.Group();
  const dark=makeMaterial(0x202832,.75), armor=makeMaterial(0x39444d,.6), red=makeMaterial(0xa92330,.5), skin=makeMaterial(0xb98d75);
  const torso= new THREE.Mesh(new THREE.CapsuleGeometry(.42,.72,5,10),armor); torso.position.y=1.55; torso.castShadow=true; group.add(torso);
  const chest=addBox(group,0,1.62,.34,.62,.55,.18,0x26313b, dark);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),skin); head.position.y=2.35; head.castShadow=true; group.add(head);
  const helmet=new THREE.Mesh(new THREE.SphereGeometry(.3,16,10,0,Math.PI*2,0,Math.PI*.62),dark); helmet.position.y=2.43; helmet.castShadow=true; group.add(helmet);
  const visor=addBox(group,0,2.36,.245,.39,.09,.08,0x9b2733,makeMaterial(0x9b2733,.3,.25));
  for(const side of [-1,1]){
    const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.58,4,8),armor); arm.position.set(side*.55,1.58,0); arm.rotation.z=side*-.12; arm.castShadow=true; group.add(arm);
    const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.67,4,8),dark); leg.position.set(side*.22,.55,0); leg.castShadow=true; group.add(leg);
    const shoulder=addBox(group,side*.53,1.9,0,.36,.28,.34,0xa72b35,red); shoulder.rotation.z=side*.12;
  }
  const belt=addBox(group,0,1.08,0,.72,.16,.45,0x151b21,dark);
  group.position.set(.25,.22,0);
  return group;
}
function animate(){
  requestAnimationFrame(animate);
  const t=clock.getElapsedTime();
  if(avatar && rotate){ avatar.rotation.y=Math.sin(t*.28)*.18; avatar.position.y=.22+Math.sin(t*1.3)*.025; }
  renderer.render(scene,camera);
}
function resize(){
  if(!camera||!renderer)return;
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight);
}
buildScene(); animate(); addEventListener('resize',resize);

const toast=document.getElementById('toast');
let toastTimer;
function notify(message){
  toast.textContent=message; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove('show'),2300);
}
function showPage(page){
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
  document.querySelectorAll('.content > section').forEach(s=>s.classList.add('hidden'));
  const target=document.getElementById('page-'+page);
  if(target) target.classList.remove('hidden');
}
document.querySelectorAll('.nav-btn').forEach(btn=>btn.addEventListener('click',()=>showPage(btn.dataset.page)));
document.getElementById('playBtn').addEventListener('click',()=>notify('Partidas online estarão disponíveis em uma próxima versão.'));
document.getElementById('modeBtn').addEventListener('click',()=>notify('Battle Royale é o modo disponível no protótipo.'));
document.getElementById('selectCharacter').addEventListener('click',()=>notify('Operador Zero selecionado.'));
const modal=document.getElementById('modal');
document.getElementById('settingsBtn').addEventListener('click',()=>modal.classList.remove('hidden'));
document.getElementById('closeModal').addEventListener('click',()=>modal.classList.add('hidden'));
modal.addEventListener('click',e=>{if(e.target===modal)modal.classList.add('hidden')});
document.getElementById('quality').addEventListener('change',e=>{
  const q=e.target.value;
  renderer.setPixelRatio(Math.min(devicePixelRatio,q==='Baixa'?0.8:q==='Alta'?1.5:1.1));
  notify('Qualidade visual: '+q);
});
document.getElementById('volume').addEventListener('input',e=>{});
