# Steal-a-Student

A beginner-friendly Roblox-style web prototype. This version is a static HTML, CSS, and JavaScript game so it can run locally without a build step and deploy to free static hosting.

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
- `src/main.js` controls gameplay, 2D canvas rendering, player movement, object selection, conveyor movement, AI behavior, stealing, money, and property editing.
- `src/game/entities.js` contains small factory functions for students, blocks, and conveyor tiles.
- `src/styles/main.css` controls the Roblox-inspired colorful interface and responsive app layout.
- `docs/deployment.md` explains how to publish the prototype for free.

## Current Gameplay

- Move the player with WASD or arrow keys.
- The player and rival AIs stay inside the black map wall boundaries.
- Click objects to select them.
- Use the toolbox to add students, blocks, or conveyor tiles.
- Use the School Event and Disco Event toolbox buttons to manually trigger those events while testing.
- Use the top Shop button to open the shop UI.
- The main controls are grouped in a clean top control bar, with player stats in the HUD and detailed rival shop activity in the AI Shops panel.
- Press the top Shop button to see the 2x Luck upgrade. It costs $10,000 from student money and doubles Epic, Legendary, and Mythic spawn odds.
- Buy the Admin Panel from the shop for $50,000 to unlock custom student spawning and money controls.
- Use the Rebirth button when you have $1,000. Rebirth removes your students, restarts you with $25, increases your rebirth count, and adds 1 extra student slot. Each rebirth raises your student income forever: 1 rebirth is 2x, 2 rebirths is 3x, 3 rebirths is 4x, and it keeps going.
- Each rebirth also adds 10 seconds to that owner's laser shield timer.
- There are four rival AI players, each with its own base and the same systems. Rival AI players can also rebirth when they have $1,000 and decide they want to. They lose their students, restart with $25, gain 1 extra student slot, and get the same growing income multiplier.
- Rival AI players have their own shop logic too. The AI Shops panel shows when a rival opens its shop, what it buys, and what it is saving for. You can close the AI Shops panel and reopen it with the Show AI Shops button. If they save enough money, they can buy 2x Luck or the Admin Panel from the same shop list. 2x Luck improves rare conveyor spawns because the conveyor is shared.
- Edit name, size, color, speed, and position in the properties panel.
- Student NPCs spawn at the green spawn area every 3 seconds, ride the conveyor, and disappear when they reach the red exit area.
- Students roll a rarity: Common, Uncommon, Rare, Epic, Legendary, Mythic, or Secret. Higher rarities cost more, look stronger, and make more money, with Secret as the best.
- Legendary, Mythic, and Secret spawns show an announcement banner so the player and AIs know a high rarity appeared.
- Student models change by rarity, while Lucky Blocks keep their winged block model.
- Rarity chances are Common 75%, Uncommon 10%, Rare 5%, Epic 2%, Legendary 1%, Mythic 0.5%, and Secret 0.1%. Any leftover roll becomes Common.
- Income rates are Common $1/s, Uncommon $18/s, Rare $45/s, Epic $68/s, Legendary $500/s, Mythic $12,500/s, and Secret $500,000/s. Gold, Disco, and rebirth multipliers stack on top.
- Secret students cost $10,000. Gold Secret students cost $20,000 and earn double.
- Every rarity has a 25% chance to become Gold. Gold variants cost double and earn double for their rarity.
- Every spawn has a 10% chance to become a Lucky Block. Lucky Blocks draw as a winged block model. When bought, they pulse and flap for 5 seconds before revealing into a random student rarity: Common 50%, Uncommon 20%, Rare 15%, Epic 5%, Legendary 9%, and Mythic 1%.
- Every second has a 1% chance to start a 1-minute Disco event. During Disco, the map becomes a moving dance floor and wild/new students can get the Disco mutation. Disco students cost and earn 5x more. If a Lucky Block has Disco mutation, the student it reveals keeps that mutation.
- When a Disco event starts, a special Disco Ball Lucky Block spawns on the conveyor and announces itself. It costs $500,000, uses a disco ball with wings model, and AIs heavily prioritize buying it when they can afford it. After purchase, it opens in 5 seconds with a 99% chance for Disco Secret and a 1% chance for OG Disco Guy. OG Disco Guy earns $2,500,000 per second.
- The School Event lasts 60 seconds, changes the map to a library background, and gives one random student or Lucky Block the Book mutation every 10 seconds. Book students earn 5x money. Lucky Blocks with the Book mutation pass it to the student they reveal.
- Working students pay money once every second.
- Each base starts with 5 student slots, and every rebirth adds 1 more slot for that owner.
- Use the Your Students panel to see all students in your base. Each student has a Sell button that removes it, gives you cash, and frees 1 base slot.
- Rival AI sells a low-value working student when its base is full, freeing space for new students.
- Click a wild student or a student being carried to buy it. Player-bought students teleport straight into your base. Stolen students follow you like before, so you still have to bring them back to your base. Once a bought student is in a base, it cannot be bought anymore.
- Rival AI players can buy wild or carried students too. They choose better affordable students by rarity, gold status, and income instead of always grabbing the closest conveyor student. When an AI buys a student, the student follows that AI back to its base. When a carried student is bought away from a rival, that rival gets paid and can keep buying from the conveyor.
- If a rival loses every student and runs out of cash, it recovers enough money to buy from the conveyor again.
- Rivals prioritize buying wild conveyor students before chasing carried-student buybacks.
- Click a rival-owned student in a base to steal it. Rivals prioritize stealing base students from you and from each other too.
- Touch a rival while they are carrying a student stolen from your base to recover that student. Rival AIs can also touch any player or AI stealing from their base to get their student back.
- Step on your base laser button to activate a 60-second laser shield. Active lasers stop others from stealing students from that base. When a shield ends, that base has a 10-second cooldown before the laser can be activated again, and rivals follow the same rule.
