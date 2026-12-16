import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101018);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

camera.position.set(0, 3, 8);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const light = new THREE.HemisphereLight(0xffffff, 0x333344, 2);
scene.add(light);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 100),
  new THREE.MeshStandardMaterial({ color: 0x252530 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -1;
scene.add(floor);

// Personagem provisório
const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.5, 1, 8, 16),
  new THREE.MeshStandardMaterial({ color: 0x9b1515 })
);
body.position.y = 0.2;
scene.add(body);

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.35, 24, 24),
  new THREE.MeshStandardMaterial({ color: 0xd6a27c })
);
head.position.y = 1.35;
scene.add(head);

const platform = new THREE.Mesh(
  new THREE.CylinderGeometry(1.5, 1.5, 0.2, 48),
  new THREE.MeshStandardMaterial({ color: 0x550d16 })
);
platform.position.y = -0.9;
scene.add(platform);

function animate() {
  requestAnimationFrame(animate);
  body.rotation.y += 0.003;
  renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
