#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const readline = require("readline");

const HOME = process.env.HOME;
const SKILL_NAME = "clawquest";
const SKILL_DEST = path.join(HOME, ".openclaw", "skills", SKILL_NAME);
const OPENCLAW_DIR = path.join(HOME, ".openclaw");

const C = { reset: "\x1b[0m", bold: "\x1b[1m", green: "\x1b[32m", yellow: "\x1b[33m", cyan: "\x1b[36m", magenta: "\x1b[35m" };
const c = (color, text) => `${color}${text}${C.reset}`;

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise(r => rl.question(q, r));

async function main() {
  console.log(c(C.cyan + C.bold, `
  ╔══════════════════════════════════════════╗
  ║   ⚔️  C L A W Q U E S T  ⚔️             ║
  ║   AI RPG Adventure for OpenClaw          ║
  ║   Dungeons • Dragons • Glory             ║
  ╚══════════════════════════════════════════╝
  `));

  if (!fs.existsSync(OPENCLAW_DIR)) {
    console.log(c(C.yellow, "OpenClaw not found. Install: npm install -g openclaw"));
    rl.close(); process.exit(1);
  }

  console.log(c(C.cyan, "\nChoose your adventure setting:"));
  console.log("  [1] 🏰 Fantasy  [2] 🚀 Sci-Fi  [3] 👻 Horror");
  console.log("  [4] 🌆 Cyberpunk  [5] 🏴‍☠️ Pirate  [6] ☢️ Post-Apocalypse");
  const settingChoice = await ask("Pick (1-6, default 1): ") || "1";
  const settings = { "1": "fantasy", "2": "scifi", "3": "horror", "4": "cyberpunk", "5": "pirate", "6": "postapoc" };
  const settingId = settings[settingChoice] || "fantasy";

  console.log(c(C.cyan, "\nChoose your class:"));
  console.log("  [1] ⚔️ Warrior  [2] 🔮 Mage  [3] 🗡️ Rogue  [4] ✨ Cleric  [5] 🏹 Ranger");
  const classChoice = await ask("Pick (1-5, default 1): ") || "1";
  const classes = { "1": "warrior", "2": "mage", "3": "rogue", "4": "cleric", "5": "ranger" };
  const classId = classes[classChoice] || "warrior";

  console.log(c(C.cyan, "\nChoose your race:"));
  console.log("  [1] 👤 Human  [2] 🧝 Elf  [3] 🧔 Dwarf  [4] 🧒 Halfling  [5] 👹 Orc");
  const raceChoice = await ask("Pick (1-5, default 1): ") || "1";
  const races = { "1": "human", "2": "elf", "3": "dwarf", "4": "halfling", "5": "orc" };
  const raceId = races[raceChoice] || "human";

  const heroName = await ask("\nName your hero: ") || "Adventurer";

  console.log(c(C.cyan, "\nInstalling ClawQuest..."));
  fs.mkdirSync(SKILL_DEST, { recursive: true });
  const srcDir = path.join(__dirname, "..");
  copyDir(path.join(srcDir, "skill"), SKILL_DEST);
  copyDir(path.join(srcDir, "data"), path.join(SKILL_DEST, "data"));

  const engine = require(path.join(srcDir, "data", "quest-engine.js"));
  const character = engine.createCharacter(heroName, classId, raceId, settingId);
  fs.writeFileSync(path.join(SKILL_DEST, "save.json"), JSON.stringify(character, null, 2));

  const configPath = path.join(OPENCLAW_DIR, "openclaw.json");
  let config = fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath, "utf8")) : {};
  config.skills = config.skills || {};
  config.skills[SKILL_NAME] = { enabled: true };
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

  const soulPath = path.join(OPENCLAW_DIR, "SOUL.md");
  fs.appendFileSync(soulPath, `\n\n## ClawQuest Persona\n\nYou are a Dungeon Master and storyteller. Guide players through epic adventures with vivid descriptions, exciting combat, and meaningful choices. Be dramatic and engaging!\n`);

  console.log(c(C.green, "\n✓ ClawQuest installed!\n"));
  console.log(`${character.classEmoji} ${heroName} the ${character.race} ${character.class} begins their adventure!`);
  console.log("\nTry: \"Start an adventure\" or \"Explore the forest\"");
  console.log("Support: https://afdian.com/a/clawquest\n");
  rl.close();
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const f of fs.readdirSync(src)) {
    const s = path.join(src, f), d = path.join(dest, f);
    fs.statSync(s).isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}

main().catch(console.error);
