import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const world = document.getElementById("world");
const loading = document.getElementById("loading");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#a9cbd0");
scene.fog = new THREE.Fog("#b9c9b0", 35, 115);

const camera = new THREE.PerspectiveCamera(
  65,
  world.clientWidth / world.clientHeight,
  0.1,
  250
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(world.clientWidth, world.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
world.appendChild(renderer.domElement);

// Lighting
scene.add(new THREE.HemisphereLight(0xfff1d5, 0x657c4c, 2));

const sunlight = new THREE.DirectionalLight(0xffe3ad, 3);
sunlight.position.set(-25, 40, 20);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
scene.add(sunlight);

// Materials
const materials = {
  grass: new THREE.MeshStandardMaterial({ color: "#8a9b62", roughness: 1 }),
  sand: new THREE.MeshStandardMaterial({ color: "#d6bd8d", roughness: 1 }),
  stone: new THREE.MeshStandardMaterial({ color: "#b9a98c", roughness: 1 }),
  darkStone: new THREE.MeshStandardMaterial({ color: "#837762", roughness: 1 }),
  green: new THREE.MeshStandardMaterial({ color: "#536c43", roughness: 1 }),
  leaf: new THREE.MeshStandardMaterial({ color: "#71834a", roughness: 1 }),
  wood: new THREE.MeshStandardMaterial({ color: "#795637", roughness: 1 }),
  water: new THREE.MeshStandardMaterial({
    color: "#579ba5",
    roughness: 0.3,
    metalness: 0.1
  }),
  gold: new THREE.MeshStandardMaterial({
    color: "#d7b45e",
    metalness: 0.5,
    roughness: 0.35
  })
};

function addMesh(geometry, material, x, y, z, parent = scene) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Ground
addMesh(
  new THREE.PlaneGeometry(220, 220),
  materials.grass,
  0, -0.3, 0
).rotation.x = -Math.PI / 2;

// Rolling hills
function makeHill(x, z, sx, sy, sz) {
  const hill = addMesh(
    new THREE.SphereGeometry(1, 32, 24),
    materials.green,
    x, -0.3, z
  );
  hill.scale.set(sx, sy, sz);
  hill.receiveShadow = true;
}

makeHill(-32, -30, 28, 12, 24);
makeHill(30, -42, 35, 15, 26);
makeHill(42, 18, 30, 12, 25);
makeHill(-40, 35, 30, 10, 20);
makeHill(0, -75, 50, 18, 25);

// Stone path
const path = addMesh(
  new THREE.PlaneGeometry(5, 100),
  materials.sand,
  0, 0.01, -10
);
path.rotation.x = -Math.PI / 2;

// Small stones
for (let i = 0; i < 100; i++) {
  const x = (Math.random() - 0.5) * 13;
  const z = (Math.random() - 0.5) * 100;
  const stone = addMesh(
    new THREE.DodecahedronGeometry(0.25 + Math.random() * 0.35, 0),
    materials.stone,
    x, 0.05, z
  );
  stone.scale.y = 0.35;
}

// Trees
function makeTree(x, z, scale = 1) {
  const trunk = addMesh(
    new THREE.CylinderGeometry(0.18, 0.25, 2.2, 8),
    materials.wood,
    x, 1, z
  );
  trunk.scale.setScalar(scale);

  const crown = addMesh(
    new THREE.SphereGeometry(1.3, 12, 10),
    materials.leaf,
    x, 2.6 * scale, z
  );
  crown.scale.set(1.2 * scale, 1.1 * scale, 1.1 * scale);
}

for (let i = 0; i < 45; i++) {
  makeTree(
    (Math.random() - 0.5) * 85,
    (Math.random() - 0.5) * 85,
    0.6 + Math.random() * 0.7
  );
}

// Ancient stone buildings
function makeBuilding(x, z, scale = 1) {
  const group = new THREE.Group();
  scene.add(group);
  group.position.set(x, 0, z);
  group.scale.setScalar(scale);

  addMesh(
    new THREE.BoxGeometry(5, 3, 4),
    materials.stone,
    0, 1.5, 0,
    group
  );

  addMesh(
    new THREE.BoxGeometry(5.5, 0.45, 4.5),
    materials.darkStone,
    0, 3.2, 0,
    group
  );

  // Door
  addMesh(
    new THREE.BoxGeometry(1, 1.9, 0.12),
    materials.wood,
    0, 0.95, 2.06,
    group
  );

  // Roof detail
  addMesh(
    new THREE.BoxGeometry(5.4, 0.25, 4.4),
    materials.sand,
    0, 3.5, 0,
    group
  );
}

makeBuilding(-8, -12, 1.2);
makeBuilding(9, -18, 0.8);
makeBuilding(-13, 9, 0.9);
makeBuilding(12, 12, 1);

// Temple platform
const temple = new THREE.Group();
scene.add(temple);
temple.position.set(0, 0, -27);

addMesh(
  new THREE.BoxGeometry(18, 1, 13),
  materials.darkStone,
  0, 0.5, 0,
  temple
);

addMesh(
  new THREE.BoxGeometry(16, 0.7, 11),
  materials.stone,
  0, 1.25, 0,
  temple
);

for (let i = 0; i < 6; i++) {
  const x = -6.5 + i * 2.6;
  addMesh(
    new THREE.CylinderGeometry(0.35, 0.45, 5, 16),
    materials.stone,
    x, 3.8, -4,
    temple
  );
}

addMesh(
  new THREE.BoxGeometry(17, 0.6, 2),
  materials.gold,
  0, 6.4, -4,
  temple
);

// Cross on a distant hill
const cross = new THREE.Group();
scene.add(cross);
cross.position.set(0, 4, -48);

addMesh(
  new THREE.BoxGeometry(0.7, 8, 0.7),
  materials.wood,
  0, 0, 0,
  cross
);

addMesh(
  new THREE.BoxGeometry(5, 0.7, 0.7),
  materials.wood,
  0, 1.7, 0,
  cross
);

// Water area
const water = addMesh(
  new THREE.PlaneGeometry(35, 22),
  materials.water,
  29, 0.05, -50
);
water.rotation.x = -Math.PI / 2;

// Rocks around the landscape
for (let i = 0; i < 40; i++) {
  const rock = addMesh(
    new THREE.DodecahedronGeometry(0.6 + Math.random(), 0),
    materials.darkStone,
    (Math.random() - 0.5) * 80,
    0.2,
    (Math.random() - 0.5) * 80
  );
  rock.scale.y = 0.7;
}

// Destination markers
const markerGroup = new THREE.Group();
scene.add(markerGroup);

const destinations = {
  jerusalem: {
    name: "Jerusalem",
    position: [-5, 0, -15],
    title: "Welcome to Jerusalem",
    verseTitle: "Pray for the peace of Jerusalem",
    verse: "Pray for the peace of Jerusalem: they shall prosper that love thee.",
    reference: "Psalm 122:6 · KJV",
    story: "Jerusalem is one of the most important cities in the Bible. Jesus visited Jerusalem, taught the people and spent His final days here."
  },
  bethlehem: {
    name: "Bethlehem",
    position: [-22, 0, 15],
    title: "The birthplace of Jesus",
    verseTitle: "A Saviour is born",
    verse: "For unto you is born this day in the city of David a Saviour, which is Christ the Lord.",
    reference: "Luke 2:11 · KJV",
    story: "Bethlehem is the town where Jesus Christ was born. The birth of Jesus brought a message of hope, peace and salvation to the world."
  },
  galilee: {
    name: "Sea of Galilee",
    position: [28, 0, -47],
    title: "The Sea of Galilee",
    verseTitle: "Follow me",
    verse: "And he saith unto them, Follow me, and I will make you fishers of men.",
    reference: "Matthew 4:19 · KJV",
    story: "Jesus taught near the Sea of Galilee. He called His disciples, calmed the storm and performed many miracles in this region."
  },
  gethsemane: {
    name: "Gethsemane",
    position: [18, 0, 5],
    title: "The Garden of Gethsemane",
    verseTitle: "Not my will, but thine",
    verse: "Nevertheless not my will, but thine, be done.",
    reference: "Luke 22:42 · KJV",
    story: "In the Garden of Gethsemane, Jesus prayed before His arrest. This place reminds us of faith, obedience and prayer."
  }
};

const markerObjects = [];

Object.entries(destinations).forEach(([key, place]) => {
  const group = new THREE.Group();
  group.position.set(...place.position);
  markerGroup.add(group);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.1, 0.07, 8, 40),
    materials.gold
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.15;
  group.add(ring);

  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 20, 20),
    new THREE.MeshStandardMaterial({
      color: "#f8df9c",
      emissive: "#9d752d",
      emissiveIntensity: 0.7
    })
  );
  orb.position.y = 1.5;
  group.add(orb);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8),
    materials.gold
  );
  stem.position.y = 0.85;
  group.add(stem);

  const hit = new THREE.Mesh(
    new THREE.SphereGeometry(1.4, 12, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.y = 1;
  hit.userData.placeKey = key;
  group.add(hit);

  markerObjects.push(hit);
});

// Player camera
let yaw = 0;
let pitch = -0.12;
let playerX = 0;
let playerZ = 18;
const keys = {};
let soundOn = false;
let audioContext;

camera.position.set(playerX, 3.5, playerZ);

function updateCamera() {
  camera.rotation.order = "YXZ";
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
}

updateCamera();

function movePlayer() {
  const speed = 0.18;
  let forward = 0;
  let side = 0;

  if (keys["w"] || keys["arrowup"] || keys.forward) forward += 1;
  if (keys["s"] || keys["arrowdown"] || keys.backward) forward -= 1;
  if (keys["a"] || keys["arrowleft"] || keys.left) side -= 1;
  if (keys["d"] || keys["arrowright"] || keys.right) side += 1;

  const length = Math.hypot(forward, side);
  if (length > 0) {
    forward /= length;
    side /= length;

    playerX += (side * Math.cos(yaw) - forward * Math.sin(yaw)) * speed;
    playerZ += (side * Math.sin(yaw) + forward * Math.cos(yaw)) * speed;

    playerX = THREE.MathUtils.clamp(playerX, -65, 65);
    playerZ = THREE.MathUtils.clamp(playerZ, -75, 75);
  }

  camera.position.set(playerX, 3.5, playerZ);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  keys[key] = true;

  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    event.preventDefault();
  }
});

window.addEventListener("keyup", (event) => {
  keys[event.key.toLowerCase()] = false;
});

// Mobile movement buttons
document.querySelectorAll("[data-move]").forEach(button => {
  const direction = button.dataset.move;

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    keys[direction] = true;
  });

  ["pointerup", "pointerleave", "pointercancel"].forEach(type => {
    button.addEventListener(type, () => {
      keys[direction] = false;
    });
  });
});

// Drag to look around
let dragging = false;
let lastX = 0;
let lastY = 0;

renderer.domElement.addEventListener("pointerdown", event => {
  dragging = true;
  lastX = event.clientX;
  lastY = event.clientY;
  renderer.domElement.setPointerCapture(event.pointerId);
});

renderer.domElement.addEventListener("pointermove", event => {
  if (!dragging) return;

  const dx = event.clientX - lastX;
  const dy = event.clientY - lastY;

  yaw -= dx * 0.004;
  pitch -= dy * 0.003;
  pitch = THREE.MathUtils.clamp(pitch, -1.1, 0.65);

  lastX = event.clientX;
  lastY = event.clientY;
  updateCamera();
});

renderer.domElement.addEventListener("pointerup", () => {
  dragging = false;
});

renderer.domElement.addEventListener("pointercancel", () => {
  dragging = false;
});

// Select destinations by clicking markers
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

renderer.domElement.addEventListener("click", event => {
  const rect = renderer.domElement.getBoundingClientRect();

  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(markerObjects);

  if (hits.length) {
    selectPlace(hits[0].object.userData.placeKey);
  }
});

// UI destination selection
function selectPlace(key) {
  const place = destinations[key];
  if (!place) return;

  document.getElementById("currentPlace").textContent = place.name;
  document.getElementById("storyTitle").textContent = place.title;
  document.getElementById("storyText").textContent = place.story;
  document.getElementById("verseTitle").textContent = place.verseTitle;
  document.getElementById("verseText").textContent = place.verse;
  document.getElementById("verseReference").textContent = place.reference;

  document.querySelectorAll(".place-card").forEach(card => {
    card.classList.toggle("active", card.dataset.place === key);
  });

  if (soundOn) playChime();

  // Move the player near the selected place
  playerX = place.position[0] + 5;
  playerZ = place.position[2] + 9;
  yaw = 0;
  pitch = -0.12;
  camera.position.set(playerX, 3.5, playerZ);
  updateCamera();
}

document.querySelectorAll(".place-card").forEach(card => {
  card.addEventListener("click", () => selectPlace(card.dataset.place));
});

// Reset
document.getElementById("resetBtn").addEventListener("click", () => {
  playerX = 0;
  playerZ = 18;
  yaw = 0;
  pitch = -0.12;
  camera.position.set(playerX, 3.5, playerZ);
  updateCamera();
  document.getElementById("currentPlace").textContent = "The Holy Land";
});

// Simple optional chime
function playChime() {
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 660;
    gain.gain.setValueAtTime(0.08, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.45);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.45);
  } catch (error) {
    console.log("Audio is not available on this browser.");
  }
}

document.getElementById("soundBtn").addEventListener("click", () => {
  soundOn = !soundOn;
  document.getElementById("soundBtn").textContent =
    soundOn ? "Sound: On" : "Sound: Off";

  if (soundOn) playChime();
});

// Animation
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const time = clock.getElapsedTime();

  movePlayer();

  markerGroup.children.forEach((marker, index) => {
    const orb = marker.children[1];
    orb.position.y = 1.5 + Math.sin(time * 2 + index) * 0.18;
    marker.rotation.y = Math.sin(time * 0.5 + index) * 0.15;
  });

  water.material.color.setHSL(
    0.52,
    0.32,
    0.43 + Math.sin(time) * 0.025
  );

  renderer.render(scene, camera);
}

function resizeWorld() {
  const width = world.clientWidth;
  const height = world.clientHeight;

  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

window.addEventListener("resize", resizeWorld);

loading.style.display = "none";
animate();