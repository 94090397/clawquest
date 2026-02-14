const rpgData = require("./rpg-data.json");

// Create new character
function createCharacter(name, classId, raceId, settingId = "fantasy") {
  const charClass = rpgData.classes[classId] || rpgData.classes.warrior;
  const race = rpgData.races[raceId] || rpgData.races.human;
  const setting = rpgData.settings[settingId] || rpgData.settings.fantasy;

  return {
    name,
    class: charClass.name,
    classEmoji: charClass.emoji,
    race: race.name,
    raceEmoji: race.emoji,
    raceBonus: race.bonus,
    setting: setting.name,
    settingEmoji: setting.emoji,

    level: 1,
    xp: 0,
    xpToNext: 100,

    hp: charClass.hp,
    maxHp: charClass.hp,
    attack: charClass.attack,
    defense: charClass.defense,
    special: charClass.special,

    gold: 50,
    inventory: ["Health Potion"],
    equipped: null,

    questsCompleted: 0,
    monstersSlain: 0,
    currentLocation: "tavern",

    createdAt: Date.now()
  };
}

// Combat
function combat(character, enemyName = null) {
  const enemies = rpgData.enemies[character.setting.toLowerCase()] || rpgData.enemies.fantasy;
  const enemy = enemyName
    ? enemies.find(e => e.name.toLowerCase() === enemyName.toLowerCase()) || enemies[0]
    : enemies[Math.floor(Math.random() * enemies.length)];

  const log = [];
  let playerHp = character.hp;
  let enemyHp = enemy.hp;

  while (playerHp > 0 && enemyHp > 0) {
    // Player attacks
    const playerDmg = Math.max(1, character.attack - Math.floor(enemyHp / 20));
    enemyHp -= playerDmg;
    log.push(`You strike ${enemy.emoji} ${enemy.name} for ${playerDmg} damage!`);

    if (enemyHp <= 0) break;

    // Enemy attacks
    const enemyDmg = Math.max(1, enemy.attack - character.defense);
    playerHp -= enemyDmg;
    log.push(`${enemy.emoji} ${enemy.name} hits you for ${enemyDmg} damage!`);
  }

  const won = playerHp > 0;
  const xpGained = won ? enemy.xp : Math.floor(enemy.xp / 4);

  character.hp = Math.max(1, playerHp);
  if (won) {
    character.xp += xpGained;
    character.monstersSlain++;
    checkLevelUp(character);
  }

  return {
    won,
    enemy,
    log: log.slice(0, 6),
    xpGained,
    character
  };
}

// Check level up
function checkLevelUp(character) {
  while (character.xp >= character.xpToNext) {
    character.xp -= character.xpToNext;
    character.level++;
    character.xpToNext = Math.floor(character.xpToNext * 1.5);
    character.maxHp += 10;
    character.hp = character.maxHp;
    character.attack += 2;
    character.defense += 1;
  }
}

// Explore location
function explore(character) {
  const locations = Object.entries(rpgData.locations);
  const events = rpgData.events;

  const event = events[Math.floor(Math.random() * events.length)];
  const location = rpgData.locations[character.currentLocation];

  return {
    location,
    event,
    text: `${location.emoji} ${location.name}: ${event.emoji} ${event.text}`
  };
}

// Get random quest
function getQuest(character) {
  const quests = [
    { title: "Clear the Dungeon", target: "Defeat 3 monsters", reward: "100 XP, 50 Gold" },
    { title: "Find the Lost Artifact", target: "Explore 5 locations", reward: "150 XP, Rare Item" },
    { title: "Defeat the Boss", target: "Slay the Dragon", reward: "300 XP, Legendary Weapon" }
  ];
  return quests[Math.floor(Math.random() * quests.length)];
}

module.exports = {
  createCharacter,
  combat,
  explore,
  getQuest,
  checkLevelUp,
  rpgData
};
