#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
DATA_DIR="$(dirname "$SCRIPT_DIR")/data"
SAVE_DIR="${HOME}/.openclaw/skills/clawquest"
SAVE_FILE="${SAVE_DIR}/save.json"
ACTION="${1:-status}"
ARG="${2:-}"

node -e "
const engine = require('${DATA_DIR}/quest-engine.js');
const fs = require('fs');
const action = '${ACTION}';
const arg = '${ARG}' || '';

let character = fs.existsSync('${SAVE_FILE}')
  ? JSON.parse(fs.readFileSync('${SAVE_FILE}', 'utf8'))
  : engine.createCharacter('Hero', 'warrior', 'human', 'fantasy');

let output = {};

switch (action) {
  case 'start':
    output = {
      type: 'start',
      text: character.classEmoji + ' ' + character.name + ' the ' + character.race + ' ' + character.class + '\\n' +
            'Setting: ' + character.settingEmoji + ' ' + character.setting + '\\n' +
            'HP: ' + character.hp + '/' + character.maxHp + ' | Attack: ' + character.attack + ' | Defense: ' + character.defense + '\\n' +
            'Special: ' + character.special + '\\n\\nYour adventure begins! What will you do?'
    };
    break;
  case 'status':
    output = {
      type: 'status',
      text: '📊 Character: ' + character.name + '\\n' +
            'Class: ' + character.classEmoji + ' ' + character.class + ' | Race: ' + character.raceEmoji + ' ' + character.race + '\\n' +
            'Level: ' + character.level + ' | XP: ' + character.xp + '/' + character.xpToNext + '\\n' +
            'HP: ' + character.hp + '/' + character.maxHp + ' | Gold: ' + character.gold + '\\n' +
            'Attack: ' + character.attack + ' | Defense: ' + character.defense + '\\n' +
            'Monsters Slain: ' + character.monstersSlain + ' | Quests: ' + character.questsCompleted
    };
    break;
  case 'explore':
    const exp = engine.explore(character);
    output = { type: 'explore', text: exp.text, explore: exp };
    break;
  case 'combat':
    const result = engine.combat(character, arg);
    fs.writeFileSync('${SAVE_FILE}', JSON.stringify(character, null, 2));
    output = {
      type: 'combat',
      text: '⚔️ Combat with ' + result.enemy.emoji + ' ' + result.enemy.name + '!\\n' +
            result.log.join('\\n') + '\\n' +
            (result.won ? '🎉 Victory! +' + result.xpGained + ' XP!' : '💀 You were defeated...'),
      combat: result
    };
    break;
  case 'rest':
    const healAmt = Math.min(30, character.maxHp - character.hp);
    character.hp += healAmt;
    fs.writeFileSync('${SAVE_FILE}', JSON.stringify(character, null, 2));
    output = { type: 'rest', text: '🏕️ You rest and recover ' + healAmt + ' HP. Current HP: ' + character.hp + '/' + character.maxHp };
    break;
  case 'quest':
    const q = engine.getQuest(character);
    output = { type: 'quest', text: '📜 Quest: ' + q.title + '\\nTarget: ' + q.target + '\\nReward: ' + q.reward, quest: q };
    break;
  default:
    output = { type: 'error', text: 'Unknown action' };
}

if (action !== 'combat' && action !== 'rest') {
  fs.writeFileSync('${SAVE_FILE}', JSON.stringify(character, null, 2));
}

console.log(JSON.stringify(output));
"
