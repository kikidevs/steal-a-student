import { makeBlock, makeConveyor, makeStudent } from "./game/entities.js";

const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");
const announcementBanner = document.querySelector("#announcementBanner");
const selectedLabel = document.querySelector("#selectedLabel");
const moneyLabel = document.querySelector("#moneyLabel");
const aiLabel = document.querySelector("#aiLabel");
const shopToggleButton = document.querySelector("#shopToggleButton");
const rebirthButton = document.querySelector("#rebirthButton");
const rebirthStatus = document.querySelector("#rebirthStatus");
const aiShopPanel = document.querySelector("#aiShopPanel");
const aiShopCloseButton = document.querySelector("#aiShopCloseButton");
const aiShopShowButton = document.querySelector("#aiShopShowButton");
const aiShopLog = document.querySelector("#aiShopLog");
const shopPanel = document.querySelector("#shopPanel");
const shopMoneyLabel = document.querySelector("#shopMoneyLabel");
const luckShopButton = document.querySelector("#luckShopButton");
const shopLuckStatus = document.querySelector("#shopLuckStatus");
const adminShopButton = document.querySelector("#adminShopButton");
const shopAdminStatus = document.querySelector("#shopAdminStatus");
const adminControls = document.querySelector("#adminControls");
const adminRaritySelect = document.querySelector("#adminRaritySelect");
const adminGoldToggle = document.querySelector("#adminGoldToggle");
const adminLuckyBlockToggle = document.querySelector("#adminLuckyBlockToggle");
const adminSpawnStudentButton = document.querySelector("#adminSpawnStudentButton");
const adminMoneyInput = document.querySelector("#adminMoneyInput");
const adminGiveMoneyButton = document.querySelector("#adminGiveMoneyButton");
const actionPanel = document.querySelector("#actionPanel");
const actionTitle = document.querySelector("#actionTitle");
const actionText = document.querySelector("#actionText");
const buyStudentButton = document.querySelector("#buyStudentButton");
const studentRosterCount = document.querySelector("#studentRosterCount");
const studentRosterList = document.querySelector("#studentRosterList");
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
let announcementTimer = 0;
let discoEventCheckTimer = 0;
let discoEventTimer = 0;
let schoolEventTimer = 0;
let schoolMutationTimer = 0;
let playerMoney = 100;
let hasDoubleLuck = false;
let hasAdminPanel = false;
let rebirthCount = 0;

const studentSpawnDelay = 3;
const studentPrice = 25;
const rebirthPrice = 1000;
const rebirthStartingMoney = 25;
const doubleLuckPrice = 10000;
const adminPanelPrice = 50000;
const maxStudentsPerBase = 5;
const goldVariantChance = 0.25;
const luckyBlockChance = 0.1;
const luckyBlockOpenDelay = 5;
const discoBallLuckyBlockPrice = 500000;
const ogDiscoGuyIncomeRate = 2500000;
const discoEventChance = 0.01;
const discoEventDuration = 60;
const discoMutationMultiplier = 5;
const schoolEventDuration = 60;
const schoolMutationInterval = 10;
const bookMutationMultiplier = 5;
const studentOwnerOffset = { x: -46, y: 22 };
const stealRange = 64;
const laserDuration = 60;
const laserDurationPerRebirth = 10;
const laserCooldownDuration = 10;
const laserButtonOffset = { x: 0, y: -88 };
const laserButtonRadius = 32;
const aiRecoveryDelay = 2;
const aiShopDecisionDelay = 4;
const aiRebirthChance = 0.35;
const wallPadding = 22;

const studentRarities = [
  { id: "common", label: "Common", chance: 75, color: "#94a3b8", price: 15, incomeRate: 1 },
  { id: "uncommon", label: "Uncommon", chance: 10, color: "#22c55e", price: 25, incomeRate: 18 },
  { id: "rare", label: "Rare", chance: 5, color: "#3b82f6", price: 40, incomeRate: 45 },
  { id: "epic", label: "Epic", chance: 2, color: "#a855f7", price: 65, incomeRate: 68 },
  { id: "legendary", label: "Legendary", chance: 1, color: "#f59e0b", price: 100, incomeRate: 500 },
  { id: "mythic", label: "Mythic", chance: 0.5, color: "#ef4444", price: 175, incomeRate: 12500 },
  { id: "secret", label: "Secret", chance: 0.1, color: "#111827", price: 10000, incomeRate: 500000 }
];

const rarityRank = {
  common: 1,
  uncommon: 2,
  rare: 3,
  epic: 4,
  legendary: 5,
  mythic: 6,
  secret: 7,
  "og-disco": 8
};

const luckyBlockRewardChances = [
  { rarityId: "common", chance: 50 },
  { rarityId: "uncommon", chance: 20 },
  { rarityId: "rare", chance: 15 },
  { rarityId: "epic", chance: 5 },
  { rarityId: "legendary", chance: 9 },
  { rarityId: "mythic", chance: 1 }
];

const scene = {
  spawn: { x: 150, y: 328, size: 76, color: "#22c55e", name: "Spawn Point" },
  exit: { x: 1060, y: 328, size: 92, color: "#ef4444", name: "Exit Area" },
  base: { x: 260, y: 600, size: 132, color: "#f97316", name: "Student Base", ownerId: "player", laserActive: false, laserTimer: 0, laserCooldown: 0 },
  aiBases: [
    { x: 1040, y: 600, size: 132, color: "#a855f7", name: "Rival Base A", ownerId: "ai-1", laserActive: false, laserTimer: 0, laserCooldown: 0 },
    { x: 1040, y: 145, size: 132, color: "#ec4899", name: "Rival Base B", ownerId: "ai-2", laserActive: false, laserTimer: 0, laserCooldown: 0 },
    { x: 260, y: 145, size: 132, color: "#14b8a6", name: "Rival Base C", ownerId: "ai-3", laserActive: false, laserTimer: 0, laserCooldown: 0 },
    { x: 640, y: 600, size: 132, color: "#f43f5e", name: "Rival Base D", ownerId: "ai-4", laserActive: false, laserTimer: 0, laserCooldown: 0 }
  ],
  aiPlayers: [],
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
  announcementTimer = 0;
  discoEventCheckTimer = 0;
  discoEventTimer = 0;
  schoolEventTimer = 0;
  schoolMutationTimer = 0;
  playerMoney = 100;
  hasDoubleLuck = false;
  hasAdminPanel = false;
  rebirthCount = 0;
  resetBaseLasers();
  scene.aiPlayers = [
    makeAiPlayer("ai-1", "Rival Red", 940, 510, "#a855f7", scene.aiBases[0]),
    makeAiPlayer("ai-2", "Rival Pink", 910, 235, "#ec4899", scene.aiBases[1]),
    makeAiPlayer("ai-3", "Rival Teal", 360, 235, "#14b8a6", scene.aiBases[2]),
    makeAiPlayer("ai-4", "Rival Rose", 700, 510, "#f43f5e", scene.aiBases[3])
  ];
  scene.conveyor = Array.from({ length: 12 }, (_, index) =>
    makeConveyor(nextId++, 200 + index * 68, 350)
  );
  scene.objects = [makeBlock(nextId++, 740, 470)];
  spawnStudent();
  selected = scene.player;
  syncProperties();
}

function spawnStudent(options = {}) {
  const spawnSpot = getStudentSpawnSpot();
  const student = prepareStudent(makeStudent(nextId++, spawnSpot.x, spawnSpot.y), options);
  scene.objects.push(student);
  if (!options.skipAnnouncement) announceHighRaritySpawn(student);
  return student;
}

function prepareStudent(student, options = {}) {
  const rarity = options.rarityId ? getRarityById(options.rarityId) : rollStudentRarity();
  const isDiscoBallLuckyBlock = Boolean(options.isDiscoBallLuckyBlock);
  const isGold = typeof options.isGold === "boolean" ? options.isGold : Math.random() < goldVariantChance;
  const isLuckyBlock = isDiscoBallLuckyBlock || (typeof options.isLuckyBlock === "boolean" ? options.isLuckyBlock : Math.random() < luckyBlockChance);
  const hasDiscoMutation = isDiscoBallLuckyBlock || (typeof options.hasDiscoMutation === "boolean" ? options.hasDiscoMutation : isDiscoEventActive());
  const hasBookMutation = Boolean(options.hasBookMutation);
  const priceMultiplier = (isGold ? 2 : 1) * (hasDiscoMutation ? discoMutationMultiplier : 1);
  const incomeMultiplier = priceMultiplier * (hasBookMutation ? bookMutationMultiplier : 1);
  const namePrefix = `${hasBookMutation ? "Book " : ""}${hasDiscoMutation ? "Disco " : ""}${isGold ? "Gold " : ""}`;
  return {
    ...student,
    name: isDiscoBallLuckyBlock ? "Disco Ball Lucky Block" : isLuckyBlock ? `${namePrefix}${rarity.label} Lucky Block` : `${namePrefix}${rarity.label} ${student.name}`,
    color: isDiscoBallLuckyBlock ? "#d946ef" : hasDiscoMutation ? "#06b6d4" : isGold ? "#facc15" : isLuckyBlock ? "#f59e0b" : rarity.color,
    price: isDiscoBallLuckyBlock ? discoBallLuckyBlockPrice : rarity.price * priceMultiplier,
    incomeRate: isDiscoBallLuckyBlock ? 0 : rarity.incomeRate * incomeMultiplier,
    rarity: rarity.id,
    rarityLabel: rarity.label,
    isGold,
    isLuckyBlock,
    isDiscoBallLuckyBlock,
    isOgDiscoGuy: false,
    hasDiscoMutation,
    hasBookMutation,
    isOpeningLuckyBlock: false,
    luckyBlockOpenTimer: 0,
    state: "wild",
    ownerId: null,
    stolenFromOwnerId: null,
    earnTimer: 0,
    baseSlot: 0
  };
}

function rollStudentRarity() {
  let roll = Math.random() * 100;
  for (const rarity of studentRarities) {
    roll -= getRarityChance(rarity);
    if (roll <= 0) return rarity;
  }
  return studentRarities[0];
}

function getRarityChance(rarity) {
  if (isDoubleLuckActive() && ["epic", "legendary", "mythic", "secret"].includes(rarity.id)) {
    return rarity.chance * 2;
  }
  return rarity.chance;
}

function isDoubleLuckActive() {
  return hasDoubleLuck || scene.aiPlayers.some((ai) => ai.hasDoubleLuck);
}

function getRarityById(rarityId) {
  return studentRarities.find((rarity) => rarity.id === rarityId) ?? studentRarities[0];
}

function revealLuckyBlockIfNeeded(student) {
  if (!student?.isLuckyBlock) return;
  if (student.isDiscoBallLuckyBlock) {
    revealDiscoBallLuckyBlock(student);
    return;
  }
  const rarity = rollLuckyBlockRewardRarity();
  const isGold = Math.random() < goldVariantChance;
  const hasDiscoMutation = Boolean(student.hasDiscoMutation);
  const hasBookMutation = Boolean(student.hasBookMutation);
  const priceMultiplier = (isGold ? 2 : 1) * (hasDiscoMutation ? discoMutationMultiplier : 1);
  const incomeMultiplier = priceMultiplier * (hasBookMutation ? bookMutationMultiplier : 1);
  student.name = `${hasBookMutation ? "Book " : ""}${hasDiscoMutation ? "Disco " : ""}${isGold ? "Gold " : ""}${rarity.label} Student ${student.id}`;
  student.color = hasDiscoMutation ? "#06b6d4" : isGold ? "#facc15" : rarity.color;
  student.price = rarity.price * priceMultiplier;
  student.incomeRate = rarity.incomeRate * incomeMultiplier;
  student.rarity = rarity.id;
  student.rarityLabel = rarity.label;
  student.isGold = isGold;
  student.hasDiscoMutation = hasDiscoMutation;
  student.hasBookMutation = hasBookMutation;
  student.isLuckyBlock = false;
  student.isOpeningLuckyBlock = false;
  student.luckyBlockOpenTimer = 0;
}

function revealDiscoBallLuckyBlock(student) {
  const becomesOgDiscoGuy = Math.random() < 0.01;
  const hasBookMutation = Boolean(student.hasBookMutation);
  if (becomesOgDiscoGuy) {
    student.name = `${hasBookMutation ? "Book " : ""}OG Disco Guy ${student.id}`;
    student.color = "#f472b6";
    student.price = discoBallLuckyBlockPrice;
    student.incomeRate = ogDiscoGuyIncomeRate * (hasBookMutation ? bookMutationMultiplier : 1);
    student.rarity = "og-disco";
    student.rarityLabel = "OG Disco Guy";
    student.isOgDiscoGuy = true;
  } else {
    const rarity = getRarityById("secret");
    student.name = `${hasBookMutation ? "Book " : ""}Disco Secret Student ${student.id}`;
    student.color = "#06b6d4";
    student.price = rarity.price * discoMutationMultiplier;
    student.incomeRate = rarity.incomeRate * discoMutationMultiplier * (hasBookMutation ? bookMutationMultiplier : 1);
    student.rarity = rarity.id;
    student.rarityLabel = rarity.label;
    student.isOgDiscoGuy = false;
  }
  student.isGold = false;
  student.hasDiscoMutation = true;
  student.hasBookMutation = hasBookMutation;
  student.isLuckyBlock = false;
  student.isDiscoBallLuckyBlock = false;
  student.isOpeningLuckyBlock = false;
  student.luckyBlockOpenTimer = 0;
  showAnnouncement(`${student.rarityLabel} opened from the Disco Ball!`);
}

function startLuckyBlockOpening(student) {
  if (!student?.isLuckyBlock) return;
  student.isOpeningLuckyBlock = true;
  student.luckyBlockOpenTimer = luckyBlockOpenDelay;
  student.earnTimer = 0;
}

function rollLuckyBlockRewardRarity() {
  let roll = Math.random() * 100;
  for (const reward of luckyBlockRewardChances) {
    roll -= reward.chance;
    if (roll <= 0) return getRarityById(reward.rarityId);
  }
  return getRarityById("common");
}

function makeAiPlayer(id, name, x, y, color, base) {
  return {
    id,
    type: "ai",
    name,
    x,
    y,
    size: 54,
    color,
    speed: 165,
    money: 100,
    hasDoubleLuck: false,
    hasAdminPanel: false,
    rebirthCount: 0,
    shopTimer: Math.random() * aiShopDecisionDelay,
    shopOpenTimer: 0,
    lastShopAction: "Waiting to shop",
    base,
    targetStudent: null,
    recoveryTimer: 0,
    targetX: x,
    targetY: y
  };
}

function getStudentSpawnSpot() {
  const firstConveyorTile = scene.conveyor[0];
  return {
    x: firstConveyorTile?.x ?? scene.spawn.x,
    y: firstConveyorTile?.y ?? scene.spawn.y
  };
}

function drawGround() {
  if (isDiscoEventActive()) {
    drawDiscoGround();
    return;
  }
  if (isSchoolEventActive()) {
    drawSchoolGround();
    return;
  }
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

function drawDiscoGround() {
  const colors = ["#f472b6", "#22d3ee", "#a3e635", "#facc15", "#c084fc", "#fb7185"];
  const tile = 96;
  const shift = Math.floor(performance.now() / 180);
  for (let x = 0; x < canvas.width; x += tile) {
    for (let y = 0; y < canvas.height; y += tile) {
      ctx.fillStyle = colors[(x / tile + y / tile + shift) % colors.length];
      ctx.fillRect(x, y, tile, tile);
    }
  }
  ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
  for (let x = 0; x < canvas.width; x += 48) ctx.fillRect(x, 0, 2, canvas.height);
  for (let y = 0; y < canvas.height; y += 48) ctx.fillRect(0, y, canvas.width, 2);
}

function drawSchoolGround() {
  ctx.fillStyle = "#f3e8d3";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#c08457";
  for (let y = 0; y < canvas.height; y += 64) {
    ctx.fillRect(0, y, canvas.width, 4);
  }
  ctx.strokeStyle = "rgba(92, 50, 20, 0.18)";
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 72) {
    ctx.strokeRect(x, 0, 72, canvas.height);
  }

  const shelfColors = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#14b8a6"];
  for (let y = 34; y < canvas.height; y += 160) {
    ctx.fillStyle = "#7c2d12";
    ctx.fillRect(0, y, canvas.width, 20);
    ctx.fillRect(0, y + 84, canvas.width, 14);
    for (let x = 20; x < canvas.width; x += 34) {
      const bookHeight = 42 + ((x + y) % 26);
      ctx.fillStyle = shelfColors[Math.floor((x + y) / 34) % shelfColors.length];
      ctx.fillRect(x, y + 42 - bookHeight * 0.35, 22, bookHeight);
      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.fillRect(x + 4, y + 48 - bookHeight * 0.35, 3, Math.max(16, bookHeight - 12));
    }
  }

  ctx.fillStyle = "rgba(255, 248, 220, 0.72)";
  ctx.fillRect(canvas.width / 2 - 150, canvas.height / 2 - 42, 300, 84);
  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 5;
  ctx.strokeRect(canvas.width / 2 - 150, canvas.height / 2 - 42, 300, 84);
  ctx.fillStyle = "#78350f";
  ctx.font = "900 32px Arial";
  ctx.textAlign = "center";
  ctx.fillText("LIBRARY", canvas.width / 2, canvas.height / 2 + 10);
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

function drawBase(zone) {
  drawZone(zone);
  ctx.save();
  if (zone.laserActive) {
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 6;
    ctx.setLineDash([14, 8]);
    ctx.strokeRect(zone.x - zone.size / 2 - 8, zone.y - zone.size / 2 - 8, zone.size + 16, zone.size + 16);
    ctx.setLineDash([]);
  }
  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.fillRect(zone.x - 44, zone.y - 16, 88, 34);
  ctx.fillStyle = "#7c2d12";
  ctx.font = "800 14px Arial";
  ctx.textAlign = "center";
  ctx.fillText("BASE", zone.x, zone.y + 6);
  drawLaserButton(zone);
  ctx.restore();
}

function drawLaserButton(zone) {
  const button = getLaserButtonPosition(zone);
  const onCooldown = !zone.laserActive && zone.laserCooldown > 0;
  ctx.fillStyle = zone.laserActive ? "#22d3ee" : onCooldown ? "#f97316" : "#475569";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(button.x, button.y, laserButtonRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 11px Arial";
  ctx.textAlign = "center";
  ctx.fillText(zone.laserActive ? "LASER ON" : onCooldown ? "COOLDOWN" : "LASER", button.x, button.y + 4);
  if (zone.laserActive) {
    ctx.fillText(`${Math.ceil(zone.laserTimer)}s`, button.x, button.y + 20);
  } else if (onCooldown) {
    ctx.fillText(`${Math.ceil(zone.laserCooldown)}s`, button.x, button.y + 20);
  }
}

function drawBlockyCharacter(entity) {
  if (entity.isLuckyBlock) {
    drawLuckyBlock(entity);
    return;
  }
  const s = entity.size;
  ctx.save();
  ctx.translate(entity.x, entity.y);
  ctx.fillStyle = "rgba(15, 23, 42, 0.18)";
  ctx.fillRect(-s * 0.42, s * 0.42, s * 0.84, 10);
  drawRarityModel(entity, s);
  if (entity.hasDiscoMutation) {
    ctx.strokeStyle = getDiscoColor();
    ctx.lineWidth = 4;
    ctx.strokeRect(-s * 0.36, -s * 0.2, s * 0.72, s * 0.66);
  }
  if (entity.hasBookMutation) drawBookMutationBadge(s);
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
  if (entity.state === "following" || entity.state === "working") {
    ctx.fillStyle = entity.state === "working" ? (entity.isGold ? "#ca8a04" : getRarityStrokeColor(entity.rarity)) : getOwnerColor(entity.ownerId);
    ctx.font = "800 11px Arial";
    ctx.fillText(entity.state === "working" ? `+$${getStudentIncomeForOwner(entity)}/s` : getOwnerLabel(entity.ownerId), 0, s * 1.02);
  }
  if (entity.type === "student") {
    ctx.fillStyle = entity.hasDiscoMutation ? getDiscoColor() : entity.isGold ? "#b45309" : getRarityStrokeColor(entity.rarity);
    ctx.font = "900 11px Arial";
    ctx.fillText(`${entity.hasBookMutation ? "BOOK " : ""}${entity.hasDiscoMutation ? "DISCO " : ""}${entity.isGold ? "GOLD " : ""}${entity.rarityLabel?.toUpperCase() ?? "COMMON"}`, 0, -s * 0.93);
  }
  if (entity.state === "working") {
    ctx.strokeStyle = getOwnerColor(entity.ownerId);
    ctx.lineWidth = 3;
    ctx.strokeRect(-s * 0.38, -s * 0.64, s * 0.76, s * 1.54);
  }
  drawSelection(entity, -s * 0.65, -s * 0.72, s * 1.3, s * 1.6);
  ctx.restore();
}

function drawRarityModel(entity, s) {
  if (entity.isOgDiscoGuy) {
    const accent = getDiscoColor();
    ctx.fillStyle = "#111827";
    ctx.fillRect(-s * 0.34, -s * 0.18, s * 0.68, s * 0.62);
    ctx.fillStyle = accent;
    ctx.fillRect(-s * 0.28, -s * 0.1, s * 0.56, s * 0.12);
    ctx.fillRect(-s * 0.12, -s * 0.18, s * 0.24, s * 0.62);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.strokeRect(-s * 0.36, -s * 0.2, s * 0.72, s * 0.66);
    ctx.fillStyle = "#f472b6";
    ctx.beginPath();
    ctx.arc(0, -s * 0.64, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-s * 0.14, -s * 0.65, s * 0.08, s * 0.08);
    ctx.fillRect(s * 0.06, -s * 0.65, s * 0.08, s * 0.08);
    return;
  }
  const rarity = entity.rarity ?? "common";
  const accent = entity.hasDiscoMutation ? getDiscoColor() : entity.isGold ? "#facc15" : getRarityStrokeColor(rarity);
  ctx.fillStyle = entity.color;
  ctx.fillRect(-s * 0.32, -s * 0.16, s * 0.64, s * 0.58);
  ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
  ctx.fillRect(-s * 0.28, -s * 0.12, s * 0.18, s * 0.5);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(-s * 0.32, -s * 0.16, s * 0.64, s * 0.58);

  if (rarity === "uncommon") {
    ctx.fillStyle = "#14532d";
    ctx.fillRect(-s * 0.48, -s * 0.04, s * 0.16, s * 0.42);
    ctx.fillRect(s * 0.32, -s * 0.04, s * 0.16, s * 0.42);
  }
  if (rarity === "rare") {
    ctx.fillStyle = accent;
    ctx.fillRect(-s * 0.28, -s * 0.66, s * 0.56, s * 0.1);
    ctx.fillRect(s * 0.04, -s * 0.62, s * 0.34, s * 0.08);
  }
  if (rarity === "epic") {
    ctx.fillStyle = accent;
    ctx.fillRect(-s * 0.58, -s * 0.22, s * 0.26, s * 0.2);
    ctx.fillRect(s * 0.32, -s * 0.22, s * 0.26, s * 0.2);
    ctx.fillRect(-s * 0.12, -s * 0.48, s * 0.24, s * 0.12);
  }
  if (rarity === "legendary") {
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-s * 0.3, -s * 0.72, s * 0.6, s * 0.12);
    ctx.fillRect(-s * 0.24, -s * 0.86, s * 0.12, s * 0.16);
    ctx.fillRect(-s * 0.04, -s * 0.9, s * 0.12, s * 0.2);
    ctx.fillRect(s * 0.16, -s * 0.86, s * 0.12, s * 0.16);
  }
  if (rarity === "mythic") {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -s * 0.1, s * 0.58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.fillRect(-s * 0.08, -s * 0.52, s * 0.16, s * 0.16);
  }
  if (rarity === "secret") {
    ctx.fillStyle = "#020617";
    ctx.fillRect(-s * 0.36, -s * 0.22, s * 0.72, s * 0.68);
    ctx.strokeStyle = entity.hasDiscoMutation ? getDiscoColor() : "#ffffff";
    ctx.lineWidth = 4;
    ctx.strokeRect(-s * 0.38, -s * 0.24, s * 0.76, s * 0.72);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-s * 0.16, -s * 0.02, s * 0.08, s * 0.08);
    ctx.fillRect(s * 0.08, -s * 0.02, s * 0.08, s * 0.08);
  }
}

function drawBookMutationBadge(s) {
  ctx.save();
  ctx.fillStyle = "#fef3c7";
  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 2;
  ctx.fillRect(s * 0.2, -s * 0.74, s * 0.28, s * 0.22);
  ctx.strokeRect(s * 0.2, -s * 0.74, s * 0.28, s * 0.22);
  ctx.beginPath();
  ctx.moveTo(s * 0.34, -s * 0.74);
  ctx.lineTo(s * 0.34, -s * 0.52);
  ctx.stroke();
  ctx.restore();
}

function drawLuckyBlock(entity) {
  if (entity.isDiscoBallLuckyBlock) {
    drawDiscoBallLuckyBlock(entity);
    return;
  }
  const s = entity.size;
  const openingProgress = entity.isOpeningLuckyBlock ? 1 - entity.luckyBlockOpenTimer / luckyBlockOpenDelay : 0;
  const pulse = entity.isOpeningLuckyBlock ? Math.sin(performance.now() / 120) * 3 : 0;
  const flap = entity.isOpeningLuckyBlock ? Math.sin(performance.now() / 90) * 0.12 : 0;
  ctx.save();
  ctx.translate(entity.x, entity.y);
  ctx.fillStyle = "rgba(15, 23, 42, 0.18)";
  ctx.fillRect(-s * 0.55, s * 0.48, s * 1.1, 10);

  if (entity.isOpeningLuckyBlock) {
    ctx.fillStyle = "rgba(250, 204, 21, 0.2)";
    ctx.beginPath();
    ctx.arc(0, 0, s * (0.85 + openingProgress * 0.45), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#fef3c7";
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-s * 0.45, -s * 0.12);
  ctx.lineTo(-s * 1.04, -s * (0.44 + flap));
  ctx.lineTo(-s * 0.88, s * (0.06 - flap));
  ctx.lineTo(-s * 0.48, s * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(s * 0.45, -s * 0.12);
  ctx.lineTo(s * 1.04, -s * (0.44 + flap));
  ctx.lineTo(s * 0.88, s * (0.06 - flap));
  ctx.lineTo(s * 0.48, s * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = entity.isGold ? "#facc15" : entity.color;
  ctx.fillRect(-s * 0.42 - pulse, -s * 0.42 - pulse, s * 0.84 + pulse * 2, s * 0.84 + pulse * 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
  ctx.fillRect(-s * 0.42 - pulse, -s * 0.42 - pulse, s * 0.84 + pulse * 2, s * 0.18);
  ctx.strokeStyle = entity.hasDiscoMutation ? getDiscoColor() : entity.isGold ? "#b45309" : getRarityStrokeColor(entity.rarity);
  ctx.lineWidth = 4;
  ctx.strokeRect(-s * 0.42 - pulse, -s * 0.42 - pulse, s * 0.84 + pulse * 2, s * 0.84 + pulse * 2);
  if (entity.hasBookMutation) drawBookMutationBadge(s);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 ${Math.max(20, s * 0.58)}px Arial`;
  ctx.textAlign = "center";
  ctx.fillText("?", 0, s * 0.18);

  ctx.fillStyle = "#0f172a";
  ctx.font = "700 13px Arial";
  ctx.fillText(entity.name, 0, -s * 0.72);
  ctx.fillStyle = entity.hasDiscoMutation ? getDiscoColor() : entity.isGold ? "#b45309" : getRarityStrokeColor(entity.rarity);
  ctx.font = "900 11px Arial";
  ctx.fillText(`${entity.hasBookMutation ? "BOOK " : ""}${entity.hasDiscoMutation ? "DISCO " : ""}${entity.isGold ? "GOLD " : ""}${entity.rarityLabel?.toUpperCase() ?? "COMMON"} LUCKY BLOCK`, 0, -s * 0.93);

  if (entity.isOpeningLuckyBlock) {
    ctx.fillStyle = "#7c2d12";
    ctx.font = "900 11px Arial";
    ctx.fillText(`OPENING ${Math.ceil(entity.luckyBlockOpenTimer)}s`, 0, s * 1.1);
  }

  if (entity.state === "following" || entity.state === "working") {
    ctx.fillStyle = entity.state === "working" ? (entity.isGold ? "#ca8a04" : getRarityStrokeColor(entity.rarity)) : getOwnerColor(entity.ownerId);
    ctx.font = "800 11px Arial";
    ctx.fillText(entity.state === "working" ? `+$${getStudentIncomeForOwner(entity)}/s` : getOwnerLabel(entity.ownerId), 0, s * 0.84);
  }
  if (entity.state === "working") {
    ctx.strokeStyle = getOwnerColor(entity.ownerId);
    ctx.lineWidth = 3;
    ctx.strokeRect(-s * 0.5, -s * 0.52, s, s * 1.28);
  }
  drawSelection(entity, -s * 1.05, -s * 0.62, s * 2.1, s * 1.5);
  ctx.restore();
}

function drawDiscoBallLuckyBlock(entity) {
  const s = entity.size;
  const openingProgress = entity.isOpeningLuckyBlock ? 1 - entity.luckyBlockOpenTimer / luckyBlockOpenDelay : 0;
  const pulse = entity.isOpeningLuckyBlock ? Math.sin(performance.now() / 90) * 4 : 0;
  const flap = Math.sin(performance.now() / 100) * 0.14;
  const discoColor = getDiscoColor();
  ctx.save();
  ctx.translate(entity.x, entity.y);
  ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
  ctx.fillRect(-s * 0.62, s * 0.5, s * 1.24, 12);

  if (entity.isOpeningLuckyBlock) {
    ctx.fillStyle = "rgba(244, 114, 182, 0.22)";
    ctx.beginPath();
    ctx.arc(0, 0, s * (0.9 + openingProgress * 0.55), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#f8fafc";
  ctx.strokeStyle = discoColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-s * 0.5, -s * 0.08);
  ctx.lineTo(-s * 1.14, -s * (0.42 + flap));
  ctx.lineTo(-s * 0.92, s * (0.12 - flap));
  ctx.lineTo(-s * 0.46, s * 0.18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(s * 0.5, -s * 0.08);
  ctx.lineTo(s * 1.14, -s * (0.42 + flap));
  ctx.lineTo(s * 0.92, s * (0.12 - flap));
  ctx.lineTo(s * 0.46, s * 0.18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#cbd5e1";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.48 + pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const tileSize = s * 0.18;
  const tiles = [
    [-0.24, -0.26, "#f472b6"],
    [0, -0.3, "#22d3ee"],
    [0.22, -0.22, "#facc15"],
    [-0.3, 0, "#a3e635"],
    [-0.06, -0.02, "#c084fc"],
    [0.18, 0.02, "#f472b6"],
    [-0.16, 0.22, "#22d3ee"],
    [0.12, 0.24, "#a3e635"]
  ];
  for (const [x, y, color] of tiles) {
    ctx.fillStyle = color;
    ctx.fillRect(s * x - tileSize / 2, s * y - tileSize / 2, tileSize, tileSize);
  }
  if (entity.hasBookMutation) drawBookMutationBadge(s);

  ctx.fillStyle = "#0f172a";
  ctx.font = "900 12px Arial";
  ctx.textAlign = "center";
  ctx.fillText(entity.name, 0, -s * 0.76);
  ctx.fillStyle = discoColor;
  ctx.font = "900 11px Arial";
  ctx.fillText("DISCO BALL LUCKY BLOCK", 0, -s * 0.98);

  if (entity.isOpeningLuckyBlock) {
    ctx.fillStyle = "#831843";
    ctx.font = "900 11px Arial";
    ctx.fillText(`OPENING ${Math.ceil(entity.luckyBlockOpenTimer)}s`, 0, s * 1.1);
  }

  if (entity.state === "following" || entity.state === "working") {
    ctx.fillStyle = entity.state === "working" ? discoColor : getOwnerColor(entity.ownerId);
    ctx.font = "800 11px Arial";
    ctx.fillText(entity.state === "working" ? `+$${getStudentIncomeForOwner(entity)}/s` : getOwnerLabel(entity.ownerId), 0, s * 0.84);
  }
  if (entity.state === "working") {
    ctx.strokeStyle = getOwnerColor(entity.ownerId);
    ctx.lineWidth = 3;
    ctx.strokeRect(-s * 0.55, -s * 0.58, s * 1.1, s * 1.36);
  }
  drawSelection(entity, -s * 1.12, -s * 0.68, s * 2.24, s * 1.58);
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
  keepInsideWalls(player);

  updateBaseLasers(delta);
  updateDiscoEvent(delta);
  updateSchoolEvent(delta);
  updateAnnouncement(delta);
  if (selected?.type === "student") syncActionPanel();
  updateAiPlayers(delta);
  recoverStolenStudents();

  studentSpawnTimer += delta;
  if (studentSpawnTimer >= studentSpawnDelay) {
    studentSpawnTimer = 0;
    spawnStudent();
  }

  for (const entity of scene.objects) {
    if (entity.type !== "student") continue;

    if (entity.isOpeningLuckyBlock) {
      entity.luckyBlockOpenTimer = Math.max(0, entity.luckyBlockOpenTimer - delta);
      if (entity.luckyBlockOpenTimer <= 0) {
        revealLuckyBlockIfNeeded(entity);
        syncProperties();
      }
    }

    if (entity.state === "wild") {
      const onConveyor = Math.abs(entity.y - 350) < 70 && entity.x > 120 && entity.x < scene.exit.x;
      if (onConveyor) entity.x += entity.speed * delta;
    }

    if (entity.state === "following") {
      const owner = getStudentOwner(entity);
      if (!owner) continue;
      moveToward(entity, owner.x + studentOwnerOffset.x, owner.y + studentOwnerOffset.y, Math.max(entity.speed, 150) * delta);
      if (isInsideZone(entity, owner.base)) {
        if (isBaseFull(entity.ownerId)) continue;
        entity.baseSlot = getBaseWorkerCount(entity.ownerId);
        entity.state = "working";
        placeStudentInBase(entity, owner.base);
        syncProperties();
      }
    }

    if (entity.state === "working") {
      const owner = getStudentOwner(entity);
      if (!owner) continue;
      placeStudentInBase(entity, owner.base);
      if (entity.isOpeningLuckyBlock) continue;
      entity.earnTimer += delta;
      if (entity.earnTimer >= 1) {
        const payouts = Math.floor(entity.earnTimer);
        entity.earnTimer -= payouts;
        addMoneyToOwner(owner, getStudentIncomeForOwner(entity) * payouts);
        syncHud();
      }
    }
  }

  scene.objects = scene.objects.filter((entity) => {
    if (entity.type !== "student") return true;
    if (entity.state !== "wild") return true;
    const exitLeftEdge = scene.exit.x - scene.exit.size / 2;
    return entity.x < exitLeftEdge;
  });

  if (selected && ![scene.player, ...scene.aiPlayers, ...scene.objects, ...scene.conveyor].includes(selected)) {
    selected = scene.player;
    syncProperties();
  }

  if (selected === player) syncProperties(false);
}

function announceHighRaritySpawn(student) {
  if (!["legendary", "mythic", "secret"].includes(student.rarity)) return;
  const prefix = `${student.hasDiscoMutation ? "Disco " : ""}${student.isGold ? "Gold " : ""}`;
  showAnnouncement(`${prefix}${student.rarityLabel} has spawned!`);
}

function showAnnouncement(message, duration = 4) {
  announcementBanner.textContent = message;
  announcementBanner.hidden = false;
  announcementTimer = duration;
}

function updateAnnouncement(delta) {
  if (announcementTimer <= 0) return;
  announcementTimer = Math.max(0, announcementTimer - delta);
  if (announcementTimer === 0) announcementBanner.hidden = true;
}

function updateDiscoEvent(delta) {
  if (discoEventTimer > 0) {
    discoEventTimer = Math.max(0, discoEventTimer - delta);
  }
  discoEventCheckTimer += delta;
  if (discoEventCheckTimer < 1) return;
  const checks = Math.floor(discoEventCheckTimer);
  discoEventCheckTimer -= checks;
  for (let index = 0; index < checks; index += 1) {
    if (!isDiscoEventActive() && Math.random() < discoEventChance) {
      startDiscoEvent();
      break;
    }
  }
}

function startDiscoEvent() {
  discoEventTimer = discoEventDuration;
  mutateWildStudentsForDisco();
  spawnDiscoBallLuckyBlock();
  syncHud();
}

function spawnDiscoBallLuckyBlock() {
  const discoBall = spawnStudent({
    rarityId: "secret",
    isGold: false,
    isLuckyBlock: true,
    isDiscoBallLuckyBlock: true,
    hasDiscoMutation: true,
    skipAnnouncement: true
  });
  showAnnouncement("DISCO BALL LUCKY BLOCK HAS SPAWNED!", 6);
  return discoBall;
}

function mutateWildStudentsForDisco() {
  for (const student of scene.objects) {
    if (student.type === "student" && student.state === "wild") applyDiscoMutation(student);
  }
}

function applyDiscoMutation(student) {
  if (!student || student.hasDiscoMutation) return;
  student.hasDiscoMutation = true;
  student.name = `Disco ${student.name}`;
  student.color = "#06b6d4";
  student.price *= discoMutationMultiplier;
  student.incomeRate *= discoMutationMultiplier;
}

function startSchoolEvent() {
  schoolEventTimer = schoolEventDuration;
  schoolMutationTimer = schoolMutationInterval;
  showAnnouncement("SCHOOL EVENT STARTED: Book mutations every 10 seconds!", 5);
  giveRandomBookMutation();
  syncHud();
}

function updateSchoolEvent(delta) {
  if (!isSchoolEventActive()) return;
  schoolEventTimer = Math.max(0, schoolEventTimer - delta);
  schoolMutationTimer -= delta;
  if (schoolMutationTimer <= 0) {
    schoolMutationTimer += schoolMutationInterval;
    giveRandomBookMutation();
  }
  if (schoolEventTimer === 0) {
    schoolMutationTimer = 0;
    showAnnouncement("SCHOOL EVENT ENDED!", 4);
  }
  syncHud();
}

function giveRandomBookMutation() {
  const candidates = scene.objects.filter((entity) => entity.type === "student" && !entity.hasBookMutation);
  if (candidates.length === 0) {
    showAnnouncement("SCHOOL EVENT: No students to give books yet!", 3);
    return null;
  }
  const student = candidates[Math.floor(Math.random() * candidates.length)];
  applyBookMutation(student);
  showAnnouncement(`SCHOOL EVENT: ${student.name} got the Book mutation!`, 5);
  if (selected === student) syncProperties();
  return student;
}

function applyBookMutation(student) {
  if (!student || student.hasBookMutation) return;
  student.hasBookMutation = true;
  student.name = `Book ${student.name}`;
  if (!student.isLuckyBlock) student.incomeRate *= bookMutationMultiplier;
}

function isDiscoEventActive() {
  return discoEventTimer > 0;
}

function isSchoolEventActive() {
  return schoolEventTimer > 0;
}

function getDiscoColor() {
  const colors = ["#f472b6", "#22d3ee", "#a3e635", "#facc15", "#c084fc"];
  return colors[Math.floor(performance.now() / 130) % colors.length];
}

function render(now) {
  const delta = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  update(delta);
  drawGround();
  drawZone(scene.spawn);
  drawZone(scene.exit);
  drawBase(scene.base);
  scene.aiBases.forEach(drawBase);
  scene.conveyor.forEach(drawConveyor);
  scene.objects.forEach((entity) =>
    entity.type === "student" ? drawBlockyCharacter(entity) : drawObject(entity)
  );
  scene.aiPlayers.forEach(drawBlockyCharacter);
  drawBlockyCharacter(scene.player);
  requestAnimationFrame(render);
}

function syncProperties(writeInputs = true) {
  selectedLabel.textContent = `Selected: ${selected.name}`;
  syncHud();
  syncActionPanel();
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

function syncHud() {
  const eventStatus = `${isDiscoEventActive() ? ` | DISCO ${Math.ceil(discoEventTimer)}s` : ""}${isSchoolEventActive() ? ` | SCHOOL ${Math.ceil(schoolEventTimer)}s` : ""}`;
  moneyLabel.textContent = `Money: $${Math.floor(playerMoney)} | Students: ${getBaseWorkerCount("player")}/${getBaseCapacity("player")} | Income: ${getPlayerIncomeMultiplier()}x${eventStatus}`;
  syncStudentRoster();
  const neededForRebirth = Math.max(0, rebirthPrice - Math.floor(playerMoney));
  rebirthButton.disabled = playerMoney < rebirthPrice;
  rebirthButton.textContent = playerMoney >= rebirthPrice ? `Rebirth $${rebirthPrice}` : `Need $${neededForRebirth}`;
  rebirthStatus.textContent = `Rebirths: ${rebirthCount} | ${getPlayerIncomeMultiplier()}x money`;
  shopMoneyLabel.textContent = `$${Math.floor(playerMoney)}`;
  const neededForDoubleLuck = Math.max(0, doubleLuckPrice - Math.floor(playerMoney));
  const neededForAdminPanel = Math.max(0, adminPanelPrice - Math.floor(playerMoney));
  luckShopButton.disabled = hasDoubleLuck || playerMoney < doubleLuckPrice;
  luckShopButton.querySelector("strong").textContent = hasDoubleLuck ? "Owned" : `$${doubleLuckPrice}`;
  if (hasDoubleLuck) {
    shopLuckStatus.textContent = "2x Luck active: Epic, Legendary, Mythic, and Secret spawn odds are doubled.";
  } else if (neededForDoubleLuck > 0) {
    shopLuckStatus.textContent = `Need $${neededForDoubleLuck} more from students to buy 2x Luck.`;
  } else {
    shopLuckStatus.textContent = "Ready to buy: 2x Luck will double Epic, Legendary, Mythic, and Secret odds.";
  }
  adminShopButton.disabled = hasAdminPanel || playerMoney < adminPanelPrice;
  adminShopButton.querySelector("strong").textContent = hasAdminPanel ? "Owned" : `$${adminPanelPrice}`;
  adminControls.hidden = !hasAdminPanel;
  if (hasAdminPanel) {
    shopAdminStatus.textContent = "Admin panel active: spawn any rarity, make it gold, and give yourself money.";
  } else if (neededForAdminPanel > 0) {
    shopAdminStatus.textContent = `Need $${neededForAdminPanel} more to unlock the admin panel.`;
  } else {
    shopAdminStatus.textContent = "Ready to buy: unlock custom student spawning and money controls.";
  }
  aiLabel.textContent = scene.aiPlayers
    .map((ai) => `${ai.name.replace("Rival ", "")}: $${Math.floor(ai.money)} ${getBaseWorkerCount(ai.id)}/${getBaseCapacity(ai.id)}`)
    .join(" | ");
  syncAiShopLog();
}

function syncActionPanel() {
  const isBuyCandidate = selected?.type === "student" && selected.state !== "working" && selected.ownerId !== "player";
  const isStealCandidate = selected?.type === "student" && selected.state === "working" && selected.ownerId && selected.ownerId !== "player" && !isOwnerBaseProtected(selected.ownerId);
  const canBuy = canPlayerBuy(selected);
  const canSteal = canPlayerSteal(selected);
  actionPanel.hidden = !isBuyCandidate && !isStealCandidate;
  buyStudentButton.hidden = !isBuyCandidate && !isStealCandidate;
  if (!isBuyCandidate && !isStealCandidate) return;
  actionTitle.textContent = selected.name;
  if (isBuyCandidate) {
    actionText.textContent = isBaseFull("player") ? "Your base is full. Sell a student to make space." : selected.isLuckyBlock ? "Buy this Lucky Block. It opens after 5 seconds in your base." : "Click Buy to send this student straight to your base.";
    buyStudentButton.textContent = `Buy $${selected.price}`;
    buyStudentButton.disabled = !canBuy || playerMoney < selected.price;
    return;
  }
  actionText.textContent = isBaseFull("player") ? "Your base is full. Sell a student to make space before stealing." : `Steal this student from ${getOwnerLabel(selected.ownerId)}'s base. Bring it back to your base to earn money.`;
  buyStudentButton.textContent = "Steal Student";
  buyStudentButton.disabled = isBaseFull("player");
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
  if (type === "student") {
    const spawnSpot = getStudentSpawnSpot();
    scene.objects.push(prepareStudent(makeStudent(nextId++, spawnSpot.x, spawnSpot.y)));
  }
  if (type === "block") scene.objects.push(makeBlock(nextId++, 610, 500));
  if (type === "conveyor") scene.conveyor.push(makeConveyor(nextId++, 520, 350));
  selected = [...scene.objects, ...scene.conveyor].at(-1);
  syncProperties();
}

function getHitTarget(x, y) {
  const all = [...scene.objects.slice().reverse(), scene.player, ...scene.aiPlayers.slice().reverse(), ...scene.conveyor.slice().reverse()];
  return all.find((entity) => {
    const half = entity.size / 2;
    return x >= entity.x - half && x <= entity.x + half && y >= entity.y - half && y <= entity.y + half;
  });
}

function buySelectedStudent() {
  if (!selected || selected.type !== "student") return;
  if (canPlayerBuy(selected)) {
    if (playerMoney < selected.price || isBaseFull("player")) return;
    playerMoney -= selected.price;
    payPreviousOwnerForCarriedStudent(selected, "player");
    claimStudentToBase(selected, "player");
    startLuckyBlockOpening(selected);
    syncProperties();
    return;
  }
  if (canPlayerSteal(selected)) {
    if (isBaseFull("player")) return;
    claimStudent(selected, "player");
    syncProperties();
  }
}

function sellPlayerStudent(student) {
  if (!canPlayerSell(student)) return;
  playerMoney += getStudentSellValue(student);
  scene.objects = scene.objects.filter((entity) => entity !== student);
  compactBaseSlots("player");
  if (selected === student) selected = scene.player;
  syncHud();
}

function buyDoubleLuck() {
  if (hasDoubleLuck || playerMoney < doubleLuckPrice) return;
  playerMoney -= doubleLuckPrice;
  hasDoubleLuck = true;
  shopPanel.hidden = false;
  syncHud();
}

function buyAdminPanel() {
  if (hasAdminPanel || playerMoney < adminPanelPrice) return;
  playerMoney -= adminPanelPrice;
  hasAdminPanel = true;
  shopPanel.hidden = false;
  syncHud();
}

function adminSpawnStudent() {
  if (!hasAdminPanel) return;
  const student = spawnStudent({
    rarityId: adminRaritySelect.value,
    isGold: adminGoldToggle.checked,
    isLuckyBlock: adminLuckyBlockToggle.checked
  });
  selected = student;
  syncProperties();
}

function adminGiveMoney() {
  if (!hasAdminPanel) return;
  const amount = Math.max(0, Math.floor(Number(adminMoneyInput.value) || 0));
  playerMoney += amount;
  syncHud();
}

function rebirthPlayer() {
  if (playerMoney < rebirthPrice) return;
  playerMoney = rebirthStartingMoney;
  rebirthCount += 1;
  scene.objects = scene.objects.filter((entity) => entity.type !== "student" || entity.ownerId !== "player");
  for (const ai of scene.aiPlayers) {
    if (ai.targetStudent?.ownerId === "player") ai.targetStudent = null;
  }
  selected = scene.player;
  compactBaseSlots("player");
  syncProperties();
}

function updateAiPlayers(delta) {
  for (const ai of scene.aiPlayers) {
    ai.shopOpenTimer = Math.max(0, ai.shopOpenTimer - delta);
    updateAiShop(ai, delta);
    recoverAiBuyingPower(ai, delta);
    sellAiStudentIfNeeded(ai);

    const stolenFromAi = getStolenStudentFromOwner(ai.id);
    const stealer = stolenFromAi ? getOwnerById(stolenFromAi.ownerId) : null;
    if (stolenFromAi && stealer) {
      moveAiToward(ai, stealer.x, stealer.y, ai.speed * delta);
      if (distanceBetween(ai, stealer) <= stealRange) {
        returnStudentToBase(stolenFromAi, ai.id);
        ai.targetStudent = null;
        if (selected === stolenFromAi) syncProperties();
      }
      continue;
    }

    const threatenedStudent = getStealableWorkerForOwner(ai.id);
    if (threatenedStudent && !ai.base.laserActive) {
      const button = getLaserButtonPosition(ai.base);
      moveAiToward(ai, button.x, button.y, ai.speed * delta);
      continue;
    }

    const carriedStudent = getFollowingStudentForOwner(ai.id);
    if (carriedStudent) {
      moveAiToward(ai, ai.base.x, ai.base.y, ai.speed * delta);
      continue;
    }

    const target = getAiTargetStudent(ai);
    if (target) {
      moveAiToward(ai, target.x, target.y + 34, ai.speed * delta);
      if (distanceBetween(ai, target) < stealRange && canAiClaimStudent(ai, target)) {
        if (canAiBuyStudent(ai, target)) {
          ai.money -= target.price;
          payPreviousOwnerForCarriedStudent(target, ai.id);
          claimStudent(target, ai.id);
          startLuckyBlockOpening(target);
        } else {
          claimStudent(target, ai.id);
        }
        if (selected === target) syncProperties();
      }
      continue;
    }

    if (distanceBetween(ai, { x: ai.targetX, y: ai.targetY }) < 18) {
      ai.targetX = 260 + Math.random() * 650;
      ai.targetY = 250 + Math.random() * 180;
    }
    moveAiToward(ai, ai.targetX, ai.targetY, ai.speed * 0.55 * delta);
  }
  syncAiShopLog();
}

function updateAiShop(ai, delta) {
  ai.shopTimer -= delta;
  if (ai.shopTimer > 0) return;
  ai.shopTimer = aiShopDecisionDelay + Math.random() * aiShopDecisionDelay;
  ai.shopOpenTimer = 2.25;
  ai.lastShopAction = "Opened shop and checked prices";

  if (ai.money >= rebirthPrice && Math.random() < aiRebirthChance) {
    ai.lastShopAction = `Rebirthed for ${getAiIncomeMultiplier(ai) + 1}x income`;
    rebirthAi(ai);
    return;
  }

  if (!ai.hasDoubleLuck && ai.money >= doubleLuckPrice) {
    ai.money -= doubleLuckPrice;
    ai.hasDoubleLuck = true;
    ai.lastShopAction = "Bought 2x Luck";
    syncHud();
    return;
  }

  if (!ai.hasAdminPanel && ai.money >= adminPanelPrice) {
    ai.money -= adminPanelPrice;
    ai.hasAdminPanel = true;
    ai.lastShopAction = "Bought Admin Panel";
    syncHud();
    return;
  }

  if (ai.money < rebirthPrice) {
    ai.lastShopAction = `Needs $${rebirthPrice - Math.floor(ai.money)} more for rebirth`;
  } else if (!ai.hasDoubleLuck) {
    ai.lastShopAction = `Saving for 2x Luck: $${Math.floor(ai.money)}/$${doubleLuckPrice}`;
  } else if (!ai.hasAdminPanel) {
    ai.lastShopAction = `Saving for Admin Panel: $${Math.floor(ai.money)}/$${adminPanelPrice}`;
  } else {
    ai.lastShopAction = "Owns every shop upgrade";
    syncHud();
  }
  syncHud();
}

function rebirthAi(ai) {
  ai.money = rebirthStartingMoney;
  ai.rebirthCount += 1;
  scene.objects = scene.objects.filter((entity) => entity.type !== "student" || entity.ownerId !== ai.id);
  ai.targetStudent = null;
  compactBaseSlots(ai.id);
  if (selected?.type === "student" && selected.ownerId === ai.id) {
    selected = scene.player;
    syncProperties();
    return;
  }
  syncHud();
}

function sellAiStudentIfNeeded(ai) {
  if (!isBaseFull(ai.id)) return;
  const student = getLowestValueWorkingStudent(ai.id);
  if (!student) return;
  ai.money += getStudentSellValue(student);
  scene.objects = scene.objects.filter((entity) => entity !== student);
  compactBaseSlots(ai.id);
  ai.targetStudent = null;
  if (selected === student) {
    selected = scene.player;
    syncProperties();
  }
  syncHud();
}

function recoverAiBuyingPower(ai, delta) {
  if (ai.money >= studentPrice || getOwnedStudentCount(ai.id) > 0) {
    ai.recoveryTimer = 0;
    return;
  }
  ai.recoveryTimer += delta;
  if (ai.recoveryTimer < aiRecoveryDelay) return;
  ai.money = studentPrice;
  ai.targetStudent = null;
  ai.recoveryTimer = 0;
  syncHud();
}

function getAiTargetStudent(ai) {
  if (isBaseFull(ai.id)) {
    ai.targetStudent = null;
    return null;
  }
  const stealTarget = scene.objects
    .filter((entity) => canAiStealStudent(ai, entity))
    .sort((a, b) => distanceBetween(ai, a) - distanceBetween(ai, b))[0];
  const wildBuyTarget = scene.objects
    .filter((entity) => canAiBuyWildStudent(ai, entity))
    .sort((a, b) => getAiStudentChoiceScore(ai, b) - getAiStudentChoiceScore(ai, a))[0];
  const carriedBuyTarget = scene.objects
    .filter((entity) => canAiBuyCarriedStudent(ai, entity))
    .sort((a, b) => getAiStudentChoiceScore(ai, b) - getAiStudentChoiceScore(ai, a))[0];
  ai.targetStudent = stealTarget ?? wildBuyTarget ?? carriedBuyTarget ?? null;
  return ai.targetStudent;
}

function getAiStudentChoiceScore(ai, student) {
  const rarityScore = (rarityRank[student.rarity] ?? 1) * 1000;
  const incomeScore = student.incomeRate * 80;
  const goldScore = student.isGold ? 650 : 0;
  const luckyBlockScore = student.isDiscoBallLuckyBlock ? 10000000 : student.isLuckyBlock ? 350 : 0;
  const affordabilityBonus = Math.max(0, ai.money - student.price) * 0.2;
  const distancePenalty = distanceBetween(ai, student) * 0.4;
  return rarityScore + incomeScore + goldScore + luckyBlockScore + affordabilityBonus - distancePenalty;
}

function claimStudent(student, ownerId) {
  const previousOwnerId = student.ownerId;
  const previousState = student.state;
  student.state = "following";
  student.ownerId = ownerId;
  student.stolenFromOwnerId = previousState === "working" && previousOwnerId && previousOwnerId !== ownerId ? previousOwnerId : null;
  student.earnTimer = 0;
  student.baseSlot = 0;
  student.speed = Math.max(student.speed, 150);
  for (const ai of scene.aiPlayers) {
    if (ai.targetStudent === student && ai.id !== ownerId) ai.targetStudent = null;
  }
}

function claimStudentToBase(student, ownerId) {
  const owner = getOwnerById(ownerId);
  if (!owner || isBaseFull(ownerId)) return;
  const previousOwnerId = student.ownerId;
  const previousState = student.state;
  student.state = "working";
  student.ownerId = ownerId;
  student.stolenFromOwnerId = previousState === "working" && previousOwnerId && previousOwnerId !== ownerId ? previousOwnerId : null;
  student.earnTimer = 0;
  student.baseSlot = getBaseWorkerCount(ownerId);
  student.speed = Math.max(student.speed, 150);
  placeStudentInBase(student, owner.base);
  for (const ai of scene.aiPlayers) {
    if (ai.targetStudent === student && ai.id !== ownerId) ai.targetStudent = null;
  }
  syncHud();
}

function payPreviousOwnerForCarriedStudent(student, buyerId) {
  if (student.state !== "following" || !student.ownerId || student.ownerId === buyerId) return;
  const previousOwner = getOwnerById(student.ownerId);
  if (previousOwner) addMoneyToOwner(previousOwner, student.price);
}

function recoverStolenStudents() {
  for (const student of scene.objects) {
    if (student.type !== "student" || student.state !== "following" || !student.stolenFromOwnerId) continue;
    const originalOwner = getOwnerById(student.stolenFromOwnerId);
    const stealer = getOwnerById(student.ownerId);
    if (!originalOwner || !stealer || originalOwner.id === stealer.id) continue;
    if (distanceBetween(originalOwner, stealer) > stealRange) continue;
    returnStudentToBase(student, originalOwner.id);
    clearAiTargetForStudent(student);
    if (selected === student) syncProperties();
  }
}

function returnStudentToBase(student, ownerId) {
  const owner = getOwnerById(ownerId);
  if (!owner) return;
  student.ownerId = ownerId;
  student.stolenFromOwnerId = null;
  student.state = "working";
  student.earnTimer = 0;
  student.baseSlot = getBaseWorkerCount(ownerId);
  placeStudentInBase(student, owner.base);
  syncHud();
}

function canPlayerSteal(student) {
  return student?.type === "student" && student.state === "working" && student.ownerId && student.ownerId !== "player" && !isOwnerBaseProtected(student.ownerId) && !isBaseFull("player");
}

function canPlayerBuy(student) {
  return student?.type === "student" && student.state !== "working" && student.ownerId !== "player" && !isBaseFull("player");
}

function canPlayerSell(student) {
  return student?.type === "student" && student.state === "working" && student.ownerId === "player";
}

function canAiClaimStudent(ai, student) {
  return canAiBuyStudent(ai, student) || canAiStealStudent(ai, student);
}

function canAiBuyStudent(ai, student) {
  return canAiBuyWildStudent(ai, student) || canAiBuyCarriedStudent(ai, student);
}

function canAiBuyWildStudent(ai, student) {
  return student?.type === "student" && student.state === "wild" && ai.money >= student.price && !isBaseFull(ai.id);
}

function canAiBuyCarriedStudent(ai, student) {
  return student?.type === "student" && student.state === "following" && student.ownerId !== ai.id && ai.money >= student.price && !isBaseFull(ai.id);
}

function canAiStealStudent(ai, student) {
  return student?.type === "student" && student.state === "working" && student.ownerId && student.ownerId !== ai.id && !isOwnerBaseProtected(student.ownerId) && !isBaseFull(ai.id);
}

function updateBaseLasers(delta) {
  for (const base of getAllBases()) {
    if (base.laserActive) {
      base.laserTimer = Math.max(0, base.laserTimer - delta);
      if (base.laserTimer === 0) {
        base.laserActive = false;
        base.laserCooldown = laserCooldownDuration;
      }
    } else if (base.laserCooldown > 0) {
      base.laserCooldown = Math.max(0, base.laserCooldown - delta);
    }
  }
  activateLaserIfOnButton(scene.player, scene.base);
  for (const ai of scene.aiPlayers) activateLaserIfOnButton(ai, ai.base);
}

function activateLaserIfOnButton(owner, base) {
  if (base.laserActive || base.laserCooldown > 0) return;
  if (distanceBetween(owner, getLaserButtonPosition(base)) > laserButtonRadius + owner.size / 2) return;
  base.laserActive = true;
  base.laserTimer = getLaserDurationForOwner(base.ownerId);
  base.laserCooldown = 0;
}

function getLaserDurationForOwner(ownerId) {
  if (ownerId === "player") return laserDuration + rebirthCount * laserDurationPerRebirth;
  const ai = scene.aiPlayers.find((rival) => rival.id === ownerId);
  return laserDuration + (ai?.rebirthCount ?? 0) * laserDurationPerRebirth;
}

function resetBaseLasers() {
  for (const base of getAllBases()) {
    base.laserActive = false;
    base.laserTimer = 0;
    base.laserCooldown = 0;
  }
}

function getAllBases() {
  return [scene.base, ...scene.aiBases];
}

function getLaserButtonPosition(base) {
  return {
    x: base.x + laserButtonOffset.x,
    y: base.y + laserButtonOffset.y
  };
}

function isOwnerBaseProtected(ownerId) {
  return Boolean(getBaseByOwnerId(ownerId)?.laserActive);
}

function getBaseByOwnerId(ownerId) {
  return getAllBases().find((base) => base.ownerId === ownerId) ?? null;
}

function getStealableWorkerForOwner(ownerId) {
  return scene.objects.find((entity) => entity.type === "student" && entity.state === "working" && entity.ownerId === ownerId);
}

function getFollowingStudentForOwner(ownerId) {
  return scene.objects.find((entity) => entity.type === "student" && entity.state === "following" && entity.ownerId === ownerId);
}

function getStolenStudentFromOwner(ownerId) {
  return scene.objects.find((entity) => entity.type === "student" && entity.state === "following" && entity.stolenFromOwnerId === ownerId);
}

function getOwnedStudentCount(ownerId) {
  return scene.objects.filter((entity) => entity.type === "student" && entity.ownerId === ownerId).length;
}

function getLowestValueWorkingStudent(ownerId) {
  return scene.objects
    .filter((entity) => entity.type === "student" && entity.state === "working" && entity.ownerId === ownerId)
    .sort((a, b) => getStudentSellValue(a) - getStudentSellValue(b))[0] ?? null;
}

function getStudentOwner(student) {
  return getOwnerById(student.ownerId);
}

function clearAiTargetForStudent(student) {
  for (const ai of scene.aiPlayers) {
    if (ai.targetStudent === student) ai.targetStudent = null;
  }
}

function getOwnerById(ownerId) {
  if (!ownerId) return null;
  if (ownerId === "player") {
    return { id: "player", x: scene.player.x, y: scene.player.y, base: scene.base };
  }
  return scene.aiPlayers.find((ai) => ai.id === ownerId) ?? null;
}

function addMoneyToOwner(owner, amount) {
  if (owner.id === "player") {
    playerMoney += amount;
    return;
  }
  owner.money += amount;
}

function moveToward(entity, targetX, targetY, distance) {
  const dx = targetX - entity.x;
  const dy = targetY - entity.y;
  const length = Math.hypot(dx, dy);
  if (length <= distance || length === 0) {
    entity.x = targetX;
    entity.y = targetY;
    return;
  }
  entity.x += (dx / length) * distance;
  entity.y += (dy / length) * distance;
}

function moveAiToward(ai, targetX, targetY, distance) {
  const boundedTarget = getInsideWallPosition(ai, targetX, targetY);
  moveToward(ai, boundedTarget.x, boundedTarget.y, distance);
  keepInsideWalls(ai);
}

function keepInsideWalls(entity) {
  const boundedPosition = getInsideWallPosition(entity, entity.x, entity.y);
  entity.x = boundedPosition.x;
  entity.y = boundedPosition.y;
}

function getInsideWallPosition(entity, x, y) {
  const margin = entity.size / 2 + wallPadding;
  return {
    x: clamp(x, margin, canvas.width - margin),
    y: clamp(y, margin, canvas.height - margin)
  };
}

function isInsideZone(entity, zone) {
  const half = zone.size / 2;
  return entity.x >= zone.x - half && entity.x <= zone.x + half && entity.y >= zone.y - half && entity.y <= zone.y + half;
}

function distanceBetween(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function getBaseWorkerCount(ownerId) {
  return scene.objects.filter((entity) => entity.type === "student" && entity.state === "working" && entity.ownerId === ownerId).length;
}

function isBaseFull(ownerId) {
  return getBaseWorkerCount(ownerId) >= getBaseCapacity(ownerId);
}

function getBaseCapacity(ownerId) {
  if (ownerId === "player") return maxStudentsPerBase + rebirthCount;
  const ai = scene.aiPlayers.find((rival) => rival.id === ownerId);
  return maxStudentsPerBase + (ai?.rebirthCount ?? 0);
}

function getStudentSellValue(student) {
  return Math.floor(student.price);
}

function getStudentIncomeForOwner(student) {
  return student.incomeRate * getIncomeMultiplierForOwner(student.ownerId);
}

function getIncomeMultiplierForOwner(ownerId) {
  if (ownerId === "player") return getPlayerIncomeMultiplier();
  const ai = scene.aiPlayers.find((rival) => rival.id === ownerId);
  return ai ? getAiIncomeMultiplier(ai) : 1;
}

function getPlayerIncomeMultiplier() {
  return rebirthCount + 1;
}

function getAiIncomeMultiplier(ai) {
  return ai.rebirthCount + 1;
}

function syncAiShopLog() {
  aiShopLog.innerHTML = scene.aiPlayers
    .map((ai) => {
      const openLabel = ai.shopOpenTimer > 0 ? "Open" : "Closed";
      const openClass = ai.shopOpenTimer > 0 ? " is-open" : "";
      const upgrades = [
        ai.hasDoubleLuck ? "2x Luck" : "No Luck",
        ai.hasAdminPanel ? "Admin" : "No Admin"
      ].join(" | ");
      return `
        <div class="ai-shop-card${openClass}">
          <div>
            <strong>${escapeHtml(ai.name)}</strong>
            <span>${openLabel}</span>
          </div>
          <p>${escapeHtml(ai.lastShopAction)}</p>
          <small>$${Math.floor(ai.money)} | ${getAiIncomeMultiplier(ai)}x | ${upgrades}</small>
        </div>
      `;
    })
    .join("");
}

function syncStudentRoster() {
  const students = getPlayerWorkingStudents();
  studentRosterCount.textContent = `${students.length}/${getBaseCapacity("player")}`;
  if (students.length === 0) {
    studentRosterList.innerHTML = `<p class="student-roster-empty">No students in your base yet.</p>`;
    return;
  }
  studentRosterList.innerHTML = students
    .map((student) => `
      <div class="student-roster-card">
        <div>
          <strong>${escapeHtml(student.name)}</strong>
          <span>${escapeHtml(student.rarityLabel ?? "Common")}${student.isGold ? " Gold" : ""}${student.hasDiscoMutation ? " Disco" : ""}${student.hasBookMutation ? " Book" : ""}</span>
        </div>
        <small>${student.isOpeningLuckyBlock ? `Opening in ${Math.ceil(student.luckyBlockOpenTimer)}s` : `Earns $${getStudentIncomeForOwner(student)}/s`} | Sell $${getStudentSellValue(student)}</small>
        <button type="button" data-sell-student-id="${student.id}">Sell</button>
      </div>
    `)
    .join("");
}

function getPlayerWorkingStudents() {
  return scene.objects
    .filter((entity) => entity.type === "student" && entity.state === "working" && entity.ownerId === "player")
    .sort((a, b) => a.baseSlot - b.baseSlot);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getRarityStrokeColor(rarityId) {
  if (rarityId === "common") return "#475569";
  if (rarityId === "uncommon") return "#15803d";
  if (rarityId === "rare") return "#1d4ed8";
  if (rarityId === "epic") return "#7e22ce";
  if (rarityId === "legendary") return "#b45309";
  if (rarityId === "mythic") return "#991b1b";
  if (rarityId === "secret") return "#020617";
  if (rarityId === "og-disco") return getDiscoColor();
  return "#475569";
}

function compactBaseSlots(ownerId) {
  scene.objects
    .filter((entity) => entity.type === "student" && entity.state === "working" && entity.ownerId === ownerId)
    .forEach((entity, index) => {
      entity.baseSlot = index;
    });
}

function placeStudentInBase(entity, base) {
  const slot = entity.baseSlot;
  const columns = 3;
  const spacing = 38;
  const column = slot % columns;
  const row = Math.floor(slot / columns);
  entity.x = base.x - spacing + column * spacing;
  entity.y = base.y - 18 + row * spacing;
}

function getOwnerColor(ownerId) {
  if (ownerId === "player") return "#2563eb";
  return scene.aiPlayers.find((ai) => ai.id === ownerId)?.color ?? "#64748b";
}

function getOwnerLabel(ownerId) {
  if (ownerId === "player") return "Yours";
  return "Rival";
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

document.querySelectorAll(".tool-button").forEach((button) => {
  button.addEventListener("click", () => {
    const tool = button.dataset.tool;
    if (tool === "reset") resetScene();
    else if (tool === "school-event") startSchoolEvent();
    else if (tool === "disco-event") startDiscoEvent();
    else addToolObject(tool);
  });
});

Object.values(props).forEach((input) => input.addEventListener("input", applyProperties));
shopToggleButton.addEventListener("click", () => {
  shopPanel.hidden = !shopPanel.hidden;
  shopToggleButton.textContent = shopPanel.hidden ? "Shop" : "Close Shop";
});
aiShopCloseButton.addEventListener("click", () => {
  aiShopPanel.hidden = true;
  aiShopShowButton.hidden = false;
});
aiShopShowButton.addEventListener("click", () => {
  aiShopPanel.hidden = false;
  aiShopShowButton.hidden = true;
});
luckShopButton.addEventListener("click", buyDoubleLuck);
adminShopButton.addEventListener("click", buyAdminPanel);
adminSpawnStudentButton.addEventListener("click", adminSpawnStudent);
adminGiveMoneyButton.addEventListener("click", adminGiveMoney);
rebirthButton.addEventListener("click", rebirthPlayer);
buyStudentButton.addEventListener("click", buySelectedStudent);
studentRosterList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-sell-student-id]");
  if (!button) return;
  const studentId = Number(button.dataset.sellStudentId);
  const student = scene.objects.find((entity) => entity.id === studentId);
  sellPlayerStudent(student);
  syncProperties();
});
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
