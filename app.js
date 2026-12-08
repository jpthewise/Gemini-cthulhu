const investigators = [
  {
    name: "Edward", hp: 11, maxHp: 14, san: 72,
    skills: [
      { name: "Trouver Objet Caché", val: 65 },
      { name: "Bibliothèque", val: 70 },
      { name: "Persuasion", val: 55 },
      { name: "Armes de poing", val: 50 },
      { name: "Psychologie", val: 60 },
      { name: "Discrétion", val: 45 },
      { name: "Mythe de Cthulhu", val: 12 },
      { name: "Esquive", val: 40 }
    ]
  },
  {
    name: "Margaret", hp: 12, maxHp: 12, san: 85,
    skills: [
      { name: "Médecine", val: 75 },
      { name: "Premiers Soins", val: 80 },
      { name: "Bibliothèque", val: 65 },
      { name: "Charme", val: 60 },
      { name: "Psychologie", val: 70 },
      { name: "Mythe de Cthulhu", val: 8 }
    ]
  },
  {
    name: "Dr. Harker", hp: 10, maxHp: 14, san: 90,
    skills: [
      { name: "Occultisme", val: 80 },
      { name: "Mythe de Cthulhu", val: 24 },
      { name: "Histoire", val: 75 },
      { name: "Bibliothèque", val: 85 },
      { name: "Langue (Latin)", val: 60 },
      { name: "Esquive", val: 30 }
    ]
  }
];

let activeIdx = 0;
let modifier = 0;
let isSecretMode = false;

function selectInvestigator(idx) {
  activeIdx = idx;
  document.querySelectorAll('.player-card').forEach((card, i) => {
    card.classList.toggle('active', i === idx);
  });
  updateVitalsUI();
  renderSkills();
}

function updateVitalsUI() {
  const inv = investigators[activeIdx];
  document.getElementById('activeHpText').textContent = `${inv.hp}/${inv.maxHp}`;
  document.getElementById('activeHpBar').style.width = `${(inv.hp / inv.maxHp) * 100}%`;
  document.getElementById('activeSanText').textContent = `${inv.san}%`;
  document.getElementById('activeSanBar').style.width = `${inv.san}%`;
  document.getElementById(`p${activeIdx}-hp`).textContent = `${inv.hp}/${inv.maxHp}`;
  document.getElementById(`p${activeIdx}-san`).textContent = `${inv.san}%`;
  document.getElementById('drawerInvestigatorTitle').textContent = `Compétences — ${inv.name}`;
}

function adjustStat(type, delta) {
  const inv = investigators[activeIdx];
  if (type === 'hp') inv.hp = Math.max(0, Math.min(inv.maxHp, inv.hp + delta));
  else inv.san = Math.max(0, Math.min(99, inv.san + delta));
  updateVitalsUI();
}
function setMode(btn) {
  document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  isSecretMode = btn.textContent.trim() === 'Gardien';
}

function setNav(btn) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  btn.classList.add('active');
}

function updateDiceLabel() {
  const sides = document.getElementById('diceSelect').value;
  document.getElementById('diceFaceText').textContent = sides;
  document.getElementById('resultTypeLabel').textContent = `1d${sides}`;
}

function changeMod(delta) {
  modifier += delta;
  document.getElementById('modValue').textContent = `${modifier >= 0 ? '+' : '-'} ${Math.abs(modifier)}`;
}

function rollDice(skillTarget = null, skillName = null) {
  const sides = skillTarget ? 100 : parseInt(document.getElementById('diceSelect').value, 10);
  if (skillTarget) { document.getElementById('diceSelect').value = "100"; updateDiceLabel(); }

  const poly = document.getElementById('dicePoly');
  poly.classList.remove('rolling');
  void poly.offsetWidth;
  poly.classList.add('rolling');

  const raw = Math.floor(Math.random() * sides) + 1;
  const total = skillTarget ? raw : Math.max(1, raw + modifier);

  document.getElementById('resultNumber').textContent = total;
  document.getElementById('resultTypeLabel').textContent = skillName ? `${skillName} (${skillTarget}%)` : `1d${sides}`;

  const outcomeEl = document.getElementById('resultOutcome');
  if (skillTarget !== null) {
    if (raw === 1) { outcomeEl.textContent = "Réussite Critique !"; outcomeEl.style.color = "#38e8ff"; }
    else if ((raw >= 96 && skillTarget < 50) || raw === 100) { outcomeEl.textContent = "Maladresse !"; outcomeEl.style.color = "#ff4d6d"; }
    else if (raw <= Math.floor(skillTarget / 5)) { outcomeEl.textContent = "Réussite Extrême"; outcomeEl.style.color = "#38e8ff"; }
    else if (raw <= Math.floor(skillTarget / 2)) { outcomeEl.textContent = "Réussite Majeure"; outcomeEl.style.color = "#a5f3fc"; }
    else if (raw <= skillTarget) { outcomeEl.textContent = "Réussite Normale"; outcomeEl.style.color = "#4ade80"; }
    else { outcomeEl.textContent = "Échec"; outcomeEl.style.color = "#f87171"; }
  } else {
    outcomeEl.textContent = isSecretMode ? "Jet secret (Gardien)" : "Jet libre";
    outcomeEl.style.color = "#a5f3fc";
  }

  const list = document.getElementById('historyList');
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const who = isSecretMode ? "Le Gardien" : investigators[activeIdx].name;
  const label = skillName ? `${skillName} (1d100)` : `1d${sides}`;
  const li = document.createElement('li');
  li.className = 'history-item';
  li.innerHTML = `<div><span class="history-who">${who}</span> lance ${label} &rarr; <span class="history-roll">${total}</span></div><span class="history-time">${time}</span>`;
  list.prepend(li);
}

function toggleSkillsDrawer(open) {
  document.getElementById('drawerBackdrop').classList.toggle('open', open);
  document.getElementById('skillsDrawer').classList.toggle('open', open);
  if (open) renderSkills();
}

function renderSkills() {
  const query = document.getElementById('skillSearch').value.toLowerCase();
  const list = document.getElementById('skillsList');
  list.innerHTML = '';
  investigators[activeIdx].skills.filter(s => s.name.toLowerCase().includes(query)).forEach(skill => {
    const btn = document.createElement('button');
    btn.className = 'skill-item';
    btn.innerHTML = `<span class="skill-name">${skill.name}</span><span class="skill-val">${skill.val}%</span>`;
    btn.onclick = () => { toggleSkillsDrawer(false); rollDice(skill.val, skill.name); };
    list.appendChild(btn);
  });
}

renderSkills();
