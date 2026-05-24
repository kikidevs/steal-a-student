# Steal-a-Student

A beginner-friendly Roblox-style web prototype. This first version is a static HTML, CSS, and JavaScript game so it can run locally without a build step and deploy to free static hosting.

## Local Test

From the project folder:

```powershell
python -m http.server 5173
```

Then open:

```text
http://localhost:5173
```

If you have Node/npm installed later, you can install dependencies and use Vite:

```powershell
npm install
npm run dev
```

## Major Files

- `index.html` defines the app layout, toolbox, canvas, HUD, and properties panel.
- `src/main.js` controls gameplay, rendering, player movement, object selection, conveyor movement, and property editing.
- `src/game/entities.js` contains small factory functions for students, blocks, and conveyor tiles.
- `src/styles/main.css` controls the Roblox-inspired colorful interface and responsive app layout.
- `docs/deployment.md` explains how to publish the prototype for free.

## Current Gameplay

- Move the player with WASD or arrow keys.
- Click objects to select them.
- Use the toolbox to add students, blocks, or conveyor tiles.
- Edit name, size, color, speed, and position in the properties panel.
- Student NPCs spawn at the green spawn area every second, ride the conveyor, and leave through the red exit area.
