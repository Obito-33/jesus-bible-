
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const API = "https://bible.helloao.org/api/";
const $ = id => document.getElementById(id);

let translations = [];
let books = [];
let verses = [];
let pageIndex = 0;
let activeTranslation = "engwebp";
let tamilTranslation = null;
let tamilTab = "original";
let activeStory = null;

const explanations = {
  "PSA:23:1": {
    modern: "கர்த்தர் என் மேய்ப்பராக இருக்கிறார். எனக்குத் தேவையானதை அவர் பார்த்துக்கொள்வார்.",
    detail: "மேய்ப்பன் தனது ஆடுகளைப் பாதுகாத்து, உணவளித்து, சரியான பாதையில் அழைத்துச் செல்கிறார். அதுபோல தேவன் நம்மை வழிநடத்தி, நம்முடைய வாழ்க்கையில் நம்முடன் இருப்பார் என்பதை இந்த வசனம் உணர்த்துகிறது."
  },
  "JHN:3:16": {
    modern: "தேவன் உலகத்தில் உள்ள மக்களை மிகவும் நேசித்ததால், தம்முடைய ஒரே குமாரனை நமக்காகக் கொடுத்தார்.",
    detail: "இந்த வசனம் தேவனுடைய அன்பையும், இயேசு கிறிஸ்துவின் மூலம் கிடைக்கும் நித்திய ஜீவனையும் எடுத்துக்காட்டுகிறது."
  },
  "PRO:3:5": {
    modern: "உன் முழு இருதயத்தோடும் கர்த்தரை நம்பு. உன் சொந்த அறிவை மட்டுமே நம்பி இருக்காதே.",
    detail: "நாம் எல்லாவற்றையும் புரிந்துகொள்ள முடியாவிட்டாலும், தேவனை நம்பி அவருடைய வழிகாட்டுதலை நாட வேண்டும் என்பதே இந்த வசனத்தின் கருத்து."
  }
};

function getTranslationName(t) {
  return t.name || t.translationName || t.id || t.abbreviation || "Bible translation";
}

function getLanguage(t) {
  const language = t.language;
  if (typeof language === "string") return language;
  if (language && typeof language === "object") {
    return [language.name, language.id, language.code].filter(Boolean).join(" ");
  }
  return t.languageName || t.languageId || "";
}

async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not load Bible data: " + response.status);
  return response.json();
}

function setStatus(message) {
  $("readerStatus").textContent = message;
}

function fillSelect(select, items, valueFn, labelFn) {
  select.innerHTML = "";
  items.forEach(item => {
    const option = document.createElement("option");
    option.value = valueFn(item);
    option.textContent = labelFn(item);
    select.appendChild(option);
  });
}

// BIBLE TRANSLATIONS

async function initBible() {
  try {
    const data = await getJSON(API + "available_translations.json");
    translations = data.translations || [];

    const english = translations.find(t =>
      String(t.id).toLowerCase() === "engwebp"
    ) || translations.find(t =>
      getLanguage(t).toLowerCase().includes("english")
    );

    const tamil = translations.find(t =>
      getLanguage(t).toLowerCase().includes("tamil")
    );

    activeTranslation = english?.id || translations[0]?.id;
    tamilTranslation = tamil?.id || null;

    const sorted = [...translations].sort((a, b) =>
      getTranslationName(a).localeCompare(getTranslationName(b))
    );

    fillSelect(
      $("translationSelect"),
      sorted,
      t => t.id,
      t => `${getTranslationName(t)} · ${getLanguage(t)}`
    );

    $("translationSelect").value = activeTranslation;

    await loadBooks();
    await loadChapter();

  } catch (error) {
    setStatus("Bible API could not load. Check your internet connection and refresh.");
    console.error(error);
  }
}

async function loadBooks() {
  activeTranslation = $("translationSelect").value;

  try {
    const data = await getJSON(API + activeTranslation + "/books.json");
    books = data.books || [];

    fillSelect(
      $("bookSelect"),
      books,
      book => book.id,
      book => book.commonName || book.name
    );

    await updateChapters();

  } catch (error) {
    setStatus("Could not load books for this translation.");
    console.error(error);
  }
}

async function updateChapters() {
  const book = books.find(b => b.id === $("bookSelect").value);
  if (!book) return;

  const count = Number(book.numberOfChapters || 1);
  const chapters = Array.from({ length: count }, (_, i) => i + 1);

  fillSelect(
    $("chapterSelect"),
    chapters,
    n => n,
    n => "Chapter " + n
  );
}

$("translationSelect").addEventListener("change", async () => {
  setStatus("Loading translation...");
  await loadBooks();
  await loadChapter();
});

$("bookSelect").addEventListener("change", async () => {
  await updateChapters();
  await loadChapter();
});

$("chapterSelect").addEventListener("change", loadChapter);
$("loadChapter").addEventListener("click", loadChapter);

function getVerseText(verse) {
  if (typeof verse.text === "string") return verse.text;

  if (Array.isArray(verse.content)) {
    return verse.content.map(part => {
      if (typeof part === "string") return part;
      if (part.text) return part.text;
      if (part.type === "line_break") return "\n";
      return "";
    }).join("");
  }

  return "";
}

async function loadChapter() {
  const bookId = $("bookSelect").value;
  const chapter = $("chapterSelect").value;
  activeTranslation = $("translationSelect").value;

  if (!bookId || !chapter) return;

  setStatus("Loading chapter...");

  try {
    const data = await getJSON(
      `${API}${activeTranslation}/${bookId}/${chapter}.simple.json`
    );

    const content = data.chapter?.content || [];

    verses = content
      .filter(item => item.type === "verse")
      .map(item => ({
        number: item.number,
        text: getVerseText(item)
      }))
      .filter(item => item.text.trim());

    if (!verses.length) {
      throw new Error("No verses found.");
    }

    pageIndex = 0;

    const bookName =
      books.find(b => b.id === bookId)?.commonName || bookId;

    $("bookHeading").textContent =
      `${bookName.toUpperCase()} · CHAPTER ${chapter}`;

    setStatus(`${verses.length} verses loaded.`);
    renderBook();
    updateTamilPanel();

  } catch (error) {
    setStatus("Unable to load this chapter. Try another translation or chapter.");
    console.error(error);
  }
}

// REALISTIC-STYLE DIGITAL BIBLE BOOK

const VERSES_PER_PAGE = 6;

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function makeVerseHTML(items) {
  if (!items.length) {
    return "<p>Turn the page to continue reading.</p>";
  }

  return items.map(v =>
    `<p class="verse-line"><sup>${v.number}</sup>${escapeHTML(v.text)}</p>`
  ).join("");
}

function renderBook() {
  const bookName =
    books.find(b => b.id === $("bookSelect").value)?.commonName || "Bible";

  const start = pageIndex * VERSES_PER_PAGE;
  const left = verses.slice(start, start + VERSES_PER_PAGE);
  const right = verses.slice(start + VERSES_PER_PAGE, start + VERSES_PER_PAGE * 2);

  $("pageLeftTitle").textContent = bookName;
  $("pageRightTitle").textContent = bookName;

  $("pageLeftText").innerHTML = makeVerseHTML(left);
  $("pageRightText").innerHTML = makeVerseHTML(right);

  $("leftNumber").textContent = start + 1;
  $("rightNumber").textContent =
    Math.min(start + VERSES_PER_PAGE + 1, verses.length);

  $("pageCounter").textContent =
    `Pages ${pageIndex * 2 + 1}–${pageIndex * 2 + 2}`;

  $("previousPage").disabled = pageIndex === 0;
  $("nextPage").disabled =
    start + VERSES_PER_PAGE * 2 >= verses.length;

  $("previousPage").style.opacity = pageIndex === 0 ? ".4" : "1";
  $("nextPage").style.opacity =
    $("nextPage").disabled ? ".4" : "1";
}

function turnPage(direction) {
  const max = Math.max(
    0,
    Math.ceil(verses.length / (VERSES_PER_PAGE * 2)) - 1
  );

  const next = Math.max(0, Math.min(max, pageIndex + direction));
  if (next === pageIndex) return;

  const flip = $("pageFlip");
  flip.classList.remove("turn");
  void flip.offsetWidth;
  flip.classList.add("turn");

  setTimeout(() => {
    pageIndex = next;
    renderBook();
    flip.classList.remove("turn");
  }, 300);
}

$("nextPage").addEventListener("click", () => turnPage(1));
$("previousPage").addEventListener("click", () => turnPage(-1));

// TAMIL ORIGINAL, MODERN TAMIL AND DETAILED MEANING

function updateTamilPanel() {
  const bookId = $("bookSelect").value;
  const chapter = $("chapterSelect").value;
  const key = `${bookId}:${chapter}:1`;
  const explanation = explanations[key];

  const firstVerse = verses[0]?.text || "";

  if (tamilTab === "original") {
    const selected = translations.find(t => t.id === activeTranslation);
    const isTamil = getLanguage(selected || {})
      .toLowerCase().includes("tamil");

    $("tamilContent").textContent = isTamil
      ? firstVerse
      : tamilTranslation
        ? "To read the original Tamil Bible, select a Tamil translation above."
        : "Tamil translation is not available in the API list.";
  }

  if (tamilTab === "modern") {
    $("tamilContent").textContent = explanation
      ? explanation.modern
      : "இந்த வசனத்திற்கான நவீன தமிழ் விளக்கம் இன்னும் சேர்க்கப்படவில்லை.";
  }

  if (tamilTab === "explanation") {
    $("tamilContent").textContent = explanation
      ? explanation.detail
      : "இந்த வசனத்திற்கான விரிவான விளக்கம் இன்னும் சேர்க்கப்படவில்லை.";
  }
}

document.querySelectorAll(".tamil-tabs button").forEach(button => {
  button.addEventListener("click", () => {
    tamilTab = button.dataset.tab;

    document.querySelectorAll(".tamil-tabs button").forEach(b =>
      b.classList.toggle("active", b === button)
    );

    updateTamilPanel();
  });
});

// VOICE LISTENING

function speakText(text, language) {
  if (!("speechSynthesis" in window)) {
    alert("Speech is not supported in this browser.");
    return;
  }

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language;
  utterance.rate = 0.88;

  speechSynthesis.speak(utterance);
}

$("listenBtn").addEventListener("click", () => {
  const text = verses.map(v => `${v.number}. ${v.text}`).join(". ");
  speakText(text, $("voiceSelect").value);
});

$("stopListen").addEventListener("click", () => {
  speechSynthesis.cancel();
});

$("listenTamil").addEventListener("click", () => {
  speakText($("tamilContent").textContent, "ta-IN");
});

// DAILY BIBLE VERSE

const dailyVerses = [
  ["The Lord is my shepherd; I shall not want.", "Psalm 23:1 · KJV"],
  ["I can do all things through Christ which strengtheneth me.", "Philippians 4:13 · KJV"],
  ["Be still, and know that I am God.", "Psalm 46:10 · KJV"],
  ["With God all things are possible.", "Matthew 19:26 · KJV"],
  ["The Lord is my light and my salvation; whom shall I fear?", "Psalm 27:1 · KJV"]
];

let dailyIndex = new Date().getDate() % dailyVerses.length;

function showDailyVerse() {
  $("dailyVerse").textContent = dailyVerses[dailyIndex][0];
  $("dailyReference").textContent = dailyVerses[dailyIndex][1];
}

showDailyVerse();

$("newVerse").addEventListener("click", () => {
  dailyIndex = (dailyIndex + 1) % dailyVerses.length;
  showDailyVerse();
});

// BIBLE STORY EXPERIENCE

const stories = {
  jesus: {
    title: "The Life of Jesus",
    description: "Discover the birth, teachings, miracles, compassion, crucifixion and resurrection of Jesus Christ. His life teaches love, forgiveness, faith and hope.",
    reference: "Luke 2 · Matthew 5–7 · John 19–20",
    icon: "✝",
    className: "art-jesus"
  },
  moses: {
    title: "Moses and the Red Sea",
    description: "Moses led the Israelites out of Egypt. When they reached the sea, God made a way through the waters. This story reminds us to trust God even when the way seems impossible.",
    reference: "Exodus 14",
    icon: "🌊",
    className: "art-moses"
  },
  noah: {
    title: "Noah's Ark",
    description: "Noah followed God's instructions and built an ark. The story teaches obedience, faith and God's covenant, remembered by the rainbow.",
    reference: "Genesis 6–9",
    icon: "🕊️",
    className: "art-noah"
  },
  david: {
    title: "David and Goliath",
    description: "David faced Goliath with faith in God. His courage reminds us that strength is not only measured by size or power.",
    reference: "1 Samuel 17",
    icon: "🪨",
    className: "art-david"
  }
};

document.querySelectorAll(".story-card").forEach(card => {
  card.addEventListener("click", () => {
    activeStory = stories[card.dataset.story];
    if (!activeStory) return;

    $("storyName").textContent = activeStory.title;
    $("storyDescription").textContent = activeStory.description;
    $("storyReference").textContent = activeStory.reference;
    $("storyScene").className = "story-scene " + activeStory.className;
    $("storyScene").textContent = activeStory.icon;

    $("storyViewer").classList.add("open");
    $("storyViewer").scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });
});

$("closeStory").addEventListener("click", () => {
  $("storyViewer").classList.remove("open");
});

$("storyListen").addEventListener("click", () => {
  if (!activeStory) return;

  speakText(
    activeStory.title + ". " +
    activeStory.description + ". Bible reference: " +
    activeStory.reference,
    "en-US"
  );
});

// MOBILE MENU

$("menuBtn").addEventListener("click", () => {
  document.querySelector(".header nav").classList.toggle("show");
});

document.querySelectorAll(".header nav a").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelector(".header nav").classList.remove("show");
  });
});

$("year").textContent = new Date().getFullYear();

// ---------------- 3D BIBLE WORLD ----------------

const worldElement = $("world3d");

const scene = new THREE.Scene();
scene.background = new THREE.Color("#b6d0ce");
scene.fog = new THREE.Fog("#b6d0ce", 38, 130);

const camera = new THREE.PerspectiveCamera(
  60,
  worldElement.clientWidth / worldElement.clientHeight,
  0.1,
  250
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(worldElement.clientWidth, worldElement.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

worldElement.appendChild(renderer.domElement);

// LIGHTING

scene.add(new THREE.HemisphereLight(0xffedcf, 0x64794f, 2));

const sunLight = new THREE.DirectionalLight(0xffe3b4, 3);
sunLight.position.set(-25, 40, 20);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
scene.add(sunLight);

// MATERIALS

const mat = (color, roughness = 1, metalness = 0) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness
  });

const grassMat = mat("#859a68");
const stoneMat = mat("#b9a98d");
const sandMat = mat("#d6bf96");
const woodMat = mat("#745339");
const leafMat = mat("#617a4b");

const waterMat = new THREE.MeshStandardMaterial({
  color: "#579eaa",
  roughness: 0.25,
  metalness: 0.12
});

const goldMat = mat("#d4b36d", 0.35, 0.5);

// CREATE 3D OBJECT

function mesh(geometry, material, x, y, z, parent = scene) {
  const object = new THREE.Mesh(geometry, material);

  object.position.set(x, y, z);
  object.castShadow = true;
  object.receiveShadow = true;

  parent.add(object);
  return object;
}

// LAND

const ground = mesh(
  new THREE.PlaneGeometry(220, 220),
  grassMat,
  0, -0.25, 0
);

ground.rotation.x = -Math.PI / 2;

// HILLS

function hill(x, z, sx, sy, sz, color = "#758b5c") {
  const h = mesh(
    new THREE.SphereGeometry(1, 32, 24),
    mat(color),
    x, -0.3, z
  );

  h.scale.set(sx, sy, sz);
}

hill(-35, -30, 30, 13, 24);
hill(32, -45, 35, 15, 26);
hill(42, 18, 30, 12, 24);
hill(-40, 38, 30, 11, 22);
hill(0, -85, 50, 18, 28);

// STONE PATH

const path = mesh(
  new THREE.PlaneGeometry(5, 100),
  sandMat,
  0, 0.01, -10
);

path.rotation.x = -Math.PI / 2;

// OLIVE TREES

function createTree(x, z, scale = 1) {
  const trunk = mesh(
    new THREE.CylinderGeometry(.16, .25, 2.4, 10),
    woodMat,
    x, 1.1 * scale, z
  );

  trunk.scale.setScalar(scale);

  const crown = mesh(
    new THREE.IcosahedronGeometry(1.25, 2),
    leafMat,
    x, 2.65 * scale, z
  );

  crown.scale.set(
    1.25 * scale,
    1.05 * scale,
    1.15 * scale
  );
}

for (let i = 0; i < 55; i++) {
  const x = (Math.random() - 0.5) * 95;
  const z = (Math.random() - 0.5) * 95;

  createTree(x, z, 0.65 + Math.random() * 0.55);
}

// ANCIENT STONE BUILDINGS

function createBuilding(x, z, scale = 1) {
  const group = new THREE.Group();

  group.position.set(x, 0, z);
  group.scale.setScalar(scale);
  scene.add(group);

  mesh(
    new THREE.BoxGeometry(5, 3.2, 4.5),
    stoneMat, 0, 1.6, 0, group
  );

  mesh(
    new THREE.BoxGeometry(5.5, 0.4, 4.9),
    sandMat, 0, 3.3, 0, group
  );

  mesh(
    new THREE.BoxGeometry(1.1, 2, 0.14),
    woodMat, 0, 1, 2.31, group
  );

  mesh(
    new THREE.BoxGeometry(5.5, 0.2, 4.9),
    stoneMat, 0, 3.6, 0, group
  );
}

createBuilding(-9, -10, 1.2);
createBuilding(10, -18, 0.85);
createBuilding(-14, 10, 0.9);
createBuilding(13, 13, 1.05);
createBuilding(-27, 20, 0.7);

// TEMPLE COURTYARD

const temple = new THREE.Group();
temple.position.set(0, 0, -28);
scene.add(temple);

mesh(
  new THREE.BoxGeometry(19, 1, 14),
  mat("#827963"),
  0, 0.5, 0,
  temple
);

mesh(
  new THREE.BoxGeometry(17, 0.5, 12),
  stoneMat,
  0, 1.2, 0,
  temple
);

for (let i = 0; i < 6; i++) {
  mesh(
    new THREE.CylinderGeometry(0.32, 0.42, 5, 18),
    stoneMat,
    -6.5 + i * 2.6,
    3.8,
    -4,
    temple
  );
}

mesh(
  new THREE.BoxGeometry(18, 0.55, 2),
  goldMat,
  0, 6.5, -4,
  temple
);

// DISTANT CROSS

const crossGroup = new THREE.Group();
crossGroup.position.set(0, 4, -52);
scene.add(crossGroup);

mesh(
  new THREE.BoxGeometry(0.65, 8, 0.65),
  woodMat,
  0, 0, 0,
  crossGroup
);

mesh(
  new THREE.BoxGeometry(4.8, 0.65, 0.65),
  woodMat,
  0, 1.7, 0,
  crossGroup
);

// SEA OF GALILEE

const lake = mesh(
  new THREE.PlaneGeometry(42, 28),
  waterMat,
  31, 0.03, -53
);

lake.rotation.x = -Math.PI / 2;

// ROCKS

for (let i = 0; i < 45; i++) {
  const rock = mesh(
    new THREE.DodecahedronGeometry(
      0.4 + Math.random() * 0.7,
      1
    ),
    mat("#938b77"),
    (Math.random() - 0.5) * 90,
    0.1,
    (Math.random() - 0.5) * 90
  );

  rock.scale.y = 0.65;
}

// DESTINATIONS

const markers = new THREE.Group();
scene.add(markers);

const markerHits = [];

const places = {
  jerusalem: {
    name: "Jerusalem",
    pos: [-5, 0, -15],
    description: "Jerusalem is central to the story of Jesus. He taught here, visited the temple and spent His final days in this city.",
    verse: "“Pray for the peace of Jerusalem.” — Psalm 122:6"
  },

  bethlehem: {
    name: "Bethlehem",
    pos: [-22, 0, 16],
    description: "Bethlehem is remembered as the birthplace of Jesus Christ, the Saviour announced in the Gospel of Luke.",
    verse: "“For unto you is born this day… a Saviour.” — Luke 2:11"
  },

  galilee: {
    name: "Sea of Galilee",
    pos: [30, 0, -48],
    description: "Jesus taught near this lake, called His disciples and performed miracles. It is an important setting in the Gospels.",
    verse: "“Follow me, and I will make you fishers of men.” — Matthew 4:19"
  },

  gethsemane: {
    name: "Gethsemane",
    pos: [18, 0, 7],
    description: "Jesus prayed in the Garden of Gethsemane before His arrest. The garden reminds readers of prayer and obedience.",
    verse: "“Not my will, but thine, be done.” — Luke 22:42"
  }
};

Object.entries(places).forEach(([id, place]) => {
  const group = new THREE.Group();
  group.position.set(...place.pos);
  markers.add(group);

  const ring = mesh(
    new THREE.TorusGeometry(1, 0.07, 8, 32),
    goldMat,
    0, 0.12, 0,
    group
  );

  ring.rotation.x = Math.PI / 2;

  const orb = mesh(
    new THREE.SphereGeometry(0.34, 20, 20),
    new THREE.MeshStandardMaterial({
      color: "#ffe2a0",
      emissive: "#9b762e",
      emissiveIntensity: 0.65
    }),
    0, 1.5, 0,
    group
  );

  mesh(
    new THREE.CylinderGeome

try {
    new THREE.CylinderGeometry(0.035, 0.035, 1, 8),
    goldMat,
    0, 0.8, 0,
    group
  );

  const hit = new THREE.Mesh(
    new THREE.SphereGeometry(1.4, 12, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );

  hit.position.y = 1;
  hit.userData.destination = id;
  group.add(hit);

  markerHits.push(hit);
});

// PLAYER AND CAMERA

let playerX = 0;
let playerZ = 18;
let yaw = 0;
let pitch = -0.12;

camera.position.set(playerX, 3.5, playerZ);
camera.rotation.order = "YXZ";

function updateLook() {
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
}

// MOVEMENT

function move() {
  let forward = 0;
  let sideways = 0;

  const speed = 0.19;

  if (keys.w || keys.arrowup || keys.forward) forward++;
  if (keys.s || keys.arrowdown || keys.backward) forward--;
  if (keys.a || keys.arrowleft || keys.left) sideways--;
  if (keys.d || keys.arrowright || keys.right) sideways++;

  const len = Math.hypot(forward, sideways);

  if (len) {
    forward /= len;
    sideways /= len;

    playerX += (
      sideways * Math.cos(yaw) -
      forward * Math.sin(yaw)
    ) * speed;

    playerZ += (
      sideways * Math.sin(yaw) +
      forward * Math.cos(yaw)
    ) * speed;
  }

  playerX = THREE.MathUtils.clamp(playerX, -70, 70);
  playerZ = THREE.MathUtils.clamp(playerZ, -85, 85);

  camera.position.set(playerX, 3.5, playerZ);
}

// KEYBOARD CONTROLS

window.addEventListener("keydown", e => {
  const key = e.key.toLowerCase();
  keys[key] = true;

  if (key.startsWith("arrow")) {
    e.preventDefault();
  }
});

window.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

// MOBILE MOVEMENT BUTTONS

document.querySelectorAll("[data-move]").forEach(button => {
  const direction = button.dataset.move;

  button.addEventListener("pointerdown", e => {
    e.preventDefault();
    keys[direction] = true;
  });

  ["pointerup", "pointerleave", "pointercancel"].forEach(type => {
    button.addEventListener(type, () => {
      keys[direction] = false;
    });
  });
});

// DRAG TO LOOK AROUND

let dragging = false;
let lastX = 0;
let lastY = 0;

renderer.domElement.addEventListener("pointerdown", e => {
  dragging = true;
  lastX = e.clientX;
  lastY = e.clientY;

  renderer.domElement.setPointerCapture(e.pointerId);
});

renderer.domElement.addEventListener("pointermove", e => {
  if (!dragging) return;

  yaw -= (e.clientX - lastX) * 0.004;
  pitch -= (e.clientY - lastY) * 0.003;

  pitch = THREE.MathUtils.clamp(pitch, -1, 0.6);

  lastX = e.clientX;
  lastY = e.clientY;

  updateLook();
});

renderer.domElement.addEventListener("pointerup", () => {
  dragging = false;
});

renderer.domElement.addEventListener("pointercancel", () => {
  dragging = false;
});

// SELECT DESTINATION

function selectDestination(id) {
  const place = places[id];
  if (!place) return;

  $("worldPlace").textContent = place.name;
  $("placeTitle").textContent = place.name;
  $("placeDescription").textContent = place.description;
  $("placeVerse").textContent = place.verse;

  document.querySelectorAll(".destination").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.destination === id
    );
  });

  playerX = place.pos[0] + 5;
  playerZ = place.pos[2] + 9;

  yaw = 0;
  pitch = -0.12;

  camera.position.set(playerX, 3.5, playerZ);
  updateLook();
}

document.querySelectorAll(".destination").forEach(button => {
  button.addEventListener("click", () => {
    selectDestination(button.dataset.destination);
  });
});

// CLICK 3D MARKERS

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

renderer.domElement.addEventListener("click", e => {
  if (dragging) return;

  const rect = renderer.domElement.getBoundingClientRect();

  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(markerHits);

  if (hits.length) {
    selectDestination(hits[0].object.userData.destination);
  }
});

// RESPONSIVE RESIZE

function resizeWorld() {
  const width = worldElement.clientWidth;
  const height = worldElement.clientHeight;

  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
}

window.addEventListener("resize", resizeWorld);

// ANIMATION LOOP

const clock = new THREE.Clock();

function animateWorld() {
  requestAnimationFrame(animateWorld);

  const time = clock.getElapsedTime();

  move();

  markers.children.forEach((group, i) => {
    const orb = group.children[1];
    orb.position.y = 1.5 + Math.sin(time * 2 + i) * 0.15;
  });

  lake.material.color.setHSL(
    0.52,
    0.34,
    0.44 + Math.sin(time) * 0.025
  );

  renderer.render(scene, camera);
}

updateLook();
animateWorld();

// START BIBLE

initBible();
