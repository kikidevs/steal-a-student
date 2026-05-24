import { makeBlock, makeConveyor, makeStudent } from "./game/entities.js";

const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");
const selectedLabel = document.querySelector("#selectedLabel");
const props = {
  name: document.querySelector("#propName"),
  size: document.querySelector("#propSize"),
  color: document.querySelector("#propColor"),
  speed: document.querySelector("#propSpeed"),
  x: document.querySelector("#propX"),
  y: document.querySelector("#propY")
};

const keys = new Set();
let nextId = 1;
let selected;
let lastTime = performance.now();
let studentSpawnTimer = 0;
const studentSpawnDelay = 1;

const scene = {
  spawn: { x: 150, y: 328, size: 76, color: "#22c55e", name: "Spawn Point" },
  exit: { x: 1060, y: 328, size: 92, color: "#ef4444", name: "Exit Area" },
  conveyor: [],
  objects: [],
  player: {
    id: "player",
    type: "player",
    name: "Player",
    x: 260,
    y: 510,
    size: 54,
    color: "#2563eb",
    speed: 190
  }
};

function resetScene() {
  nextId = 1;
  studentSpawnTimer = 0;
  scene.conveyor = Array.from({ length: 12 }, (_, index) =>
    makeConveyor(nextId++, 200 + index * 68, 350)
  );
  scene.objects = [
    makeBlock(nextId++, 740, 470)
  ];
  spawnStudent();
  selected = scene.player;
  syncProperties();
}

function spawnStudent() {
  const student = makeStudent(nextId++, scene.spawn.x, 300 + Math.random() * 70);
  scene.objects.push(student);
  return student;
}

function drawGround() {
  ctx.fillStyle = "#a7f3d0";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(15, 23, 42, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

function drawZone(zone) {
  ctx.save();
  ctx.fillStyle = zone.color;
  ctx.globalAlpha = 0.85;
  ctx.fillRect(zone.x - zone.size / 2, zone.y - zone.size / 2, zone.size, zone.size);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 14px Arial";
  ctx.textAlign = "center";
  ctx.fillText(zone.name, zone.x, zone.y + zone.size / 2 + 22);
  ctx.restore();
}

function drawBlockyCharacter(entity) {
  const s = entity.size;
  const x = entity.x;
  const y = entity.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(15, 23, 42, 0.18)";
  ctx.fillRect(-s * 0.42, s * 0.42, s * 0.84, 10);
  ctx.fillStyle = entity.color;
  ctx.fillRect(-s * 0.32, -s * 0.16, s * 0.64, s * 0.58);
  ctx.fillStyle = "#f8d49d";
  ctx.fillRect(-s * 0.26, -s * 0.58, s * 0.52, s * 0.38);
  ctx.fillStyle = "#1f2937";
  ctx.fillRect(-s * 0.17, -s * 0.45, 5, 5);
  ctx.fillRect(s * 0.11, -s * 0.45, 5, 5);
  ctx.fillStyle = entity.color;
  ctx.fillRect(-s * 0.58, -s * 0.1, s * 0.18, s * 0.48);
  ctx.fillRect(s * 0.4, -s * 0.1, s * 0.18, s * 0.48);
  ctx.fillStyle = "#334155";
  ctx.fillRect(-s * 0.3, s * 0.42, s * 0.22, s * 0.42);
  ctx.fillRect(s * 0.08, s * 0.42, s * 0.22, s * 0.42);
  ctx.fillStyle = "#0f172a";
  ctx.font = "700 13px Arial";
  ctx.textAlign = "center";
  ctx.fillText(entity.name, 0, -s * 0.72);
  drawSelection(entity, -s * 0.65, -s * 0.72, s * 1.3, s * 1.6);
  ctx.restore();
}

function drawObject(entity) {
  const s = entity.size;
  ctx.save();
  ctx.translate(entity.x, entity.y);
  ctx.fillStyle = "rgba(15, 23, 42, 0.18)";
  ctx.fillRect(-s * 0.48, s * 0.38, s * 0.96, 10);
  ctx.fillStyle = entity.color;
  ctx.fillRect(-s / 2, -s / 2, s, s);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(-s / 2, -s / 2, s, s * 0.18);
  ctx.fillStyle = "#0f172a";
  ctx.font = "700 13px Arial";
  ctx.textAlign = "center";
  ctx.fillText(entity.name, 0, -s * 0.65);
  drawSelection(entity, -s / 2, -s / 2, s, s);
  ctx.restore();
}

function drawConveyor(tile, index) {
  const s = tile.size;
  ctx.save();
  ctx.translate(tile.x, tile.y);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(-s / 2, -s / 2, s, s);
  ctx.fillStyle = tile.color;
  ctx.fillRect(-s / 2 + 5, -s / 2 + 5, s - 10, s - 10);
  ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
  ctx.beginPath();
  ctx.moveTo(-8 + (index % 2) * 8, -15);
  ctx.lineTo(16 + (index % 2) * 8, 0);
  ctx.lineTo(-8 + (index % 2) * 8, 15);
  ctx.fill();
  drawSelection(tile, -s / 2, -s / 2, s, s);
  ctx.restore();
}

function drawSelection(entity, x, y, w, h) {
  if (selected !== entity) return;
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 6, y - 6, w + 12, h + 12);
}

function update(delta) {
  const player = scene.player;
  const move = player.speed * delta;
  if (keys.has("arrowup") || keys.has("w")) player.y -= move;
  if (keys.has("arrowdown") || keys.has("s")) player.y += move;
  if (keys.has("arrowleft") || keys.has("a")) player.x -= move;
  if (keys.has("arrowright") || keys.has("d")) player.x += move;
  player.x = clamp(player.x, 40, canvas.width - 40);
  player.y = clamp(player.y, 80, canvas.height - 85);

  studentSpawnTimer += delta;
  if (studentSpawnTimer >= studentSpawnDelay) {
    studentSpawnTimer = 0;
    spawnStudent();
  }

  for (const entity of scene.objects) {
    if (entity.type === "student") {
      const onConveyor = Math.abs(entity.y - 350) < 70 && entity.x > 120 && entity.x < 1070;
      if (onConveyor) entity.x += entity.speed * delta;
    }
  }

  scene.objects = scene.objects.filter((entity) => entity.type !== "student" || entity.x <= 1120);
  if (selected && ![scene.player, ...scene.objects, ...scene.conveyor].includes(selected)) {
    selected = scene.player;
    syncProperties();
  }

  if (selected === player) syncProperties(false);
}

function render(now) {
  const delta = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  update(delta);
  drawGround();
  drawZone(scene.spawn);
  drawZone(scene.exit);
  scene.conveyor.forEach(drawConveyor);
  scene.objects.forEach((entity) =>
    entity.type === "student" ? drawBlockyCharacter(entity) : drawObject(entity)
  );
  drawBlockyCharacter(scene.player);
  requestAnimationFrame(render);
}

function syncProperties(writeInputs = true) {
  selectedLabel.textContent = `Selected: ${selected.name}`;
  if (!writeInputs) {
    props.x.value = Math.round(selected.x);
    props.y.value = Math.round(selected.y);
    return;
  }
  props.name.value = selected.name;
  props.size.value = selected.size;
  props.color.value = selected.color;
  props.speed.value = selected.speed;
  props.x.value = Math.round(selected.x);
  props.y.value = Math.round(selected.y);
}

function applyProperties() {
  selected.name = props.name.value || selected.name;
  selected.size = Number(props.size.value);
  selected.color = props.color.value;
  selected.speed = Number(props.speed.value);
  selected.x = Number(props.x.value);
  selected.y = Number(props.y.value);
  syncProperties(false);
}

function addToolObject(type) {
  if (type === "student") scene.objects.push(makeStudent(nextId++, 180, 315));
  if (type === "block") scene.objects.push(makeBlock(nextId++, 610, 500));
  if (type === "conveyor") scene.conveyor.push(makeConveyor(nextId++, 520, 350));
  selected = [...scene.objects, ...scene.conveyor].at(-1);
  syncProperties();
}

function getHitTarget(x, y) {
  const all = [scene.player, ...scene.objects, ...scene.conveyor].reverse();
  return all.find((entity) => {
    const half = entity.size / 2;
    return x >= entity.x - half && x <= entity.x + half && y >= entity.y - half && y <= entity.y + half;
  });
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

document.querySelectorAll(".tool-button").forEach((button) => {
  button.addEventListener("click", () => {
    const tool = button.dataset.tool;
    if (tool === "reset") resetScene();
    else addToolObject(tool);
  });
});

Object.values(props).forEach((input) => input.addEventListener("input", applyProperties));
window.addEventListener("keydown", (event) => keys.add(event.key.toLowerCase()));
window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
canvas.addEventListener("click", (event) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const target = getHitTarget((event.clientX - rect.left) * scaleX, (event.clientY - rect.top) * scaleY);
  if (target) {
    selected = target;
    syncProperties();
  }
});

resetScene();
requestAnimationFrame(render);
