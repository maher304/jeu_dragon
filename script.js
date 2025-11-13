let xp = 0;
let health = 100;
let gold = 50;
let currentWeapon = 0;
let fighting;
let monsterHealth;
let inventory = ["stick"];

const button1 = document.querySelector('#button1');
const button2 = document.querySelector("#button2");
const button3 = document.querySelector("#button3");
const text = document.querySelector("#text");
const xpText = document.querySelector("#xpText");
const healthText = document.querySelector("#healthText");
const goldText = document.querySelector("#goldText");
const monsterStats = document.querySelector("#monsterStats");
const monsterName = document.querySelector("#monsterName");
const monsterHealthText = document.querySelector("#monsterHealth");

// 🎨 CANVAS
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const weapons = [
  { name: 'stick', power: 5 },
  { name: 'dagger', power: 30 },
  { name: 'claw hammer', power: 50 },
  { name: 'sword', power: 100 }
];

const monsters = [
  { name: "slime", level: 2, health: 15 },
  { name: "fanged beast", level: 8, health: 60 },
  { name: "dragon", level: 20, health: 300 }
];

const locations = [
  {
    name: "town square",
    "button text": ["Go to store", "Go to cave", "Fight dragon"],
    "button functions": [goStore, goCave, fightDragon],
    text: "You are in the town square. You see a sign that says \"Store\"."
  },
  {
    name: "store",
    "button text": ["Buy 10 health (10 gold)", "Buy weapon (30 gold)", "Go to town square"],
    "button functions": [buyHealth, buyWeapon, goTown],
    text: "You enter the store."
  },
  {
    name: "cave",
    "button text": ["Fight slime", "Fight fanged beast", "Go to town square"],
    "button functions": [fightSlime, fightBeast, goTown],
    text: "You enter the cave. You see some monsters."
  },
  {
    name: "fight",
    "button text": ["Attack", "Dodge", "Run"],
    "button functions": [attack, dodge, goTown],
    text: "You are fighting a monster."
  },
  {
    name: "kill monster",
    "button text": ["Go to town square", "Go to town square", "Go to town square"],
    "button functions": [goTown, goTown, goTown],
    text: 'The monster screams "Arg!" as it dies. You gain experience points and find gold.'
  },
  {
    name: "lose",
    "button text": ["REPLAY?", "REPLAY?", "REPLAY?"],
    "button functions": [restart, restart, restart],
    text: "You die. ☠️"
  },
  { 
    name: "win", 
    "button text": ["REPLAY?", "REPLAY?", "REPLAY?"], 
    "button functions": [restart, restart, restart], 
    text: "You defeat the dragon! YOU WIN THE GAME! 🎉"
  }
];

// INITIALISATION
button1.onclick = goStore;
button2.onclick = goCave;
button3.onclick = fightDragon;

// ----------------------
// 🔄 UPDATE LOCATION
// ----------------------
function update(location) {
  monsterStats.style.display = "none";
  button1.innerText = location["button text"][0];
  button2.innerText = location["button text"][1];
  button3.innerText = location["button text"][2];

  button1.onclick = location["button functions"][0];
  button2.onclick = location["button functions"][1];
  button3.onclick = location["button functions"][2];

  text.innerHTML = location.text;
}

// ----------------------
// LIEUX
// ----------------------
function goTown() {
  update(locations[0]);
  hideCanvas(); // cacher le graphique
}

function goStore() {
  update(locations[1]);
  hideCanvas();
}

function goCave() {
  update(locations[2]);
  hideCanvas();
}

// ----------------------
// MAGASIN
// ----------------------
function buyHealth() {
  if (gold >= 10) {
    gold -= 10;
    health += 10;
    goldText.innerText = gold;
    healthText.innerText = health;
  } else {
    text.innerText = "You do not have enough gold to buy health.";
  }
}

function buyWeapon() {
  if (currentWeapon < weapons.length - 1) {
    if (gold >= 30) {
      gold -= 30;
      currentWeapon++;
      goldText.innerText = gold;
      let newWeapon = weapons[currentWeapon].name;
      text.innerText = "You now have a " + newWeapon + ".";
      inventory.push(newWeapon);
      text.innerText += " Inventory: " + inventory;
    } else {
      text.innerText = "You do not have enough gold to buy a weapon.";
    }
  } else {
    text.innerText = "You already have the most powerful weapon!";
    button2.innerText = "Sell weapon for 15 gold";
    button2.onclick = sellWeapon;
  }
}

function sellWeapon() {
  if (inventory.length > 1) {
    gold += 15;
    goldText.innerText = gold;
    let sold = inventory.shift();
    text.innerText = "You sold a " + sold + ". Inventory: " + inventory;
  } else {
    text.innerText = "Don't sell your only weapon!";
  }
}

// ----------------------
// COMBAT
// ----------------------
function fightSlime() {
  fighting = 0;
  goFight();
}

function fightBeast() {
  fighting = 1;
  goFight();
}

function fightDragon() {
  fighting = 2;
  goFight();
}

function goFight() {
  update(locations[3]);
  monsterHealth = monsters[fighting].health;

  monsterStats.style.display = "block";
  monsterName.innerText = monsters[fighting].name;
  monsterHealthText.innerText = monsterHealth;

  renderFight(); // 🎨 afficher les dessins
}

// ATTAQUE
function attack() {
  text.innerText = "The " + monsters[fighting].name + " attacks. You attack with your " + weapons[currentWeapon].name + ".";

  health -= getMonsterAttackValue(monsters[fighting].level);

  if (isMonsterHit()) {
    monsterHealth -= weapons[currentWeapon].power + Math.floor(Math.random() * xp) + 1;
  } else {
    text.innerText += " You miss.";
  }

  healthText.innerText = health;
  monsterHealthText.innerText = monsterHealth;

  renderFight(); // 🔁 rafraîchir le canvas

  if (health <= 0) {
    lose();
  } else if (monsterHealth <= 0) {
    if (fighting === 2) winGame();
    else defeatMonster();
  }

  if (Math.random() <= .1 && inventory.length !== 1) {
    text.innerText += " Your " + inventory.pop() + " breaks.";
    currentWeapon--;
  }
}

// DEGATS DU MONSTRE
function getMonsterAttackValue(level) {
  const hit = (level * 5) - (Math.floor(Math.random() * xp));
  return hit > 0 ? hit : 0;
}

// CHANCE DE TOUCHER
function isMonsterHit() {
  return Math.random() > .2 || health < 20;
}

// ESQUIVER
function dodge() {
  text.innerText = "You dodge the attack!";
}

// MONSTRE TUÉ
function defeatMonster() {
  gold += Math.floor(monsters[fighting].level * 6.7);
  xp += monsters[fighting].level;

  goldText.innerText = gold;
  xpText.innerText = xp;

  update(locations[4]);
  hideCanvas();
}

// PERDRE / GAGNER
function lose() {
  update(locations[5]);
  hideCanvas();
}

function winGame() {
  update(locations[6]);
  hideCanvas();
}

// RESTART
function restart() {
  xp = 0;
  health = 100;
  gold = 50;
  currentWeapon = 0;
  inventory = ["stick"];

  xpText.innerText = xp;
  healthText.innerText = health;
  goldText.innerText = gold;

  goTown();
}

// ------------------------------
// 🎨 GRAPHISME 2D SIMPLE
// ------------------------------
function drawPlayer() {
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(80, 100, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(70, 120, 20, 40);
}

function drawMonster(type) {
  ctx.fillStyle = type === "dragon" ? "red" : "green";
  ctx.beginPath();
  ctx.arc(400, 100, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(385, 130, 30, 50);
}

function renderFight() {
  canvas.style.display = "block";
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawPlayer();
  drawMonster(monsters[fighting].name);
}

function hideCanvas() {
  canvas.style.display = "none";
}
