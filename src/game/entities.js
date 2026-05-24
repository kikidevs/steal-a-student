export function makeStudent(id, x, y) {
  return {
    id,
    type: "student",
    name: `Student ${id}`,
    x,
    y,
    size: 42,
    color: pick(["#ffcc4d", "#60a5fa", "#f472b6", "#34d399", "#fb7185"]),
    speed: 52
  };
}

export function makeBlock(id, x, y) {
  return {
    id,
    type: "block",
    name: `Block ${id}`,
    x,
    y,
    size: 52,
    color: "#8b5cf6",
    speed: 0
  };
}

export function makeConveyor(id, x, y) {
  return {
    id,
    type: "conveyor",
    name: `Conveyor ${id}`,
    x,
    y,
    size: 64,
    color: "#38bdf8",
    speed: 70
  };
}

function pick(values) {
  return values[Math.floor(Math.random() * values.length)];
}

