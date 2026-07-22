/* =====================================================================
   CYKLO TOUR 2026 — DÁTA A LOGIKA
   =====================================================================
   TU UPRAVUJ VÝSLEDKY. Keď prebehne ďalšia etapa:
     1) nájdi etapu v poli STAGES (podľa čísla "n")
     2) prepni "status" z 'upcoming' na 'done'
     3) vyplň "finish" (poradie v cieli), "rest", "sprints" a "water"
   Body a poradie sa prepočítajú automaticky.
   ===================================================================== */

/* ---------- TÍMY A JAZDCI ---------- */
const TEAMS = [
  { id: 'slnecnicebike', name: 'SlnečniceBike',      color: '#f2b705', riders: ['Michaela Pavolková', 'Richard Pukáč'] },
  { id: 'cinrum',        name: 'CinRum',             color: '#e0245e', riders: ['Michal Pukáč', 'Adriána Pukáčová'] },
  { id: 'perniky',       name: 'Prešovskí perníci',  color: '#b5651d', riders: ['Patrik Poperník', 'Michaela Poperníková', 'Hanka Poperníková'] },
  { id: 'baterkare',     name: 'Baterkáre',          color: '#2e86de', riders: ['Jaroslav Leferovič', 'Iveta Leferovičová'] },
];

/* Mapa jazdec -> tím (odvodená) */
const RIDER_TEAM = {};
TEAMS.forEach(t => t.riders.forEach(r => RIDER_TEAM[r] = t));

/* ---------- BODOVANIE ---------- */
const STAGE_POINTS  = [25, 20, 16, 14, 12, 10, 8, 6, 4, 2]; // za umiestnenie v cieli
const REST_POINTS   = 1;                                     // pre "zvyšok" pelotónu
const SPRINT_POINTS = [5, 3, 2, 1];                          // špurtérska prémia
const WATER_POINTS  = [5, 3, 2, 1];                          // vodná prémia

/* ---------- ETAPY ---------- */
const STAGES = [
  {
    n: 1,
    date: '22. 7. 2026',
    title: 'Huta Różaniecka → Narol',
    type: 'Kopcovitá etapa',
    dist: '42 km',
    status: 'done',
    // Poradie v cieli (od prvého miesta)
    finish: [
      'Hanka Poperníková',
      'Patrik Poperník',
      'Michaela Poperníková',
      'Richard Pukáč',
      'Michaela Pavolková',
    ],
    // Zvyšok pelotónu (bez presného poradia)
    rest: ['Michal Pukáč', 'Adriána Pukáčová', 'Jaroslav Leferovič', 'Iveta Leferovičová'],
    // Špurtérske prémie počas etapy
    sprints: [
      { name: '1. špurtérska prémia', order: ['Michal Pukáč', 'Iveta Leferovičová', 'Adriána Pukáčová', 'Richard Pukáč'] },
      { name: '2. špurtérska prémia', order: ['Richard Pukáč', 'Michal Pukáč', 'Michaela Pavolková'] },
    ],
    // Vodná prémia
    water: { name: 'Vodná prémia', order: ['Michaela Pavolková', 'Jaroslav Leferovič', 'Patrik Poperník', 'Hanka Poperníková'] },
    photos: [], // sem doplň názvy súborov z priečinka images/, napr. 'etapa1-1.jpg'
  },
  {
    n: 2,
    date: '23. 7. 2026',
    title: 'Huta Różaniecka → Susiec',
    type: 'Rovinatá etapa',
    dist: '38 km',
    status: 'upcoming',
    finish: [], rest: [], sprints: [], water: null, photos: [],
  },
  {
    n: 3,
    date: '24. 7. 2026',
    title: 'Okruh Roztocze — Nowiny',
    type: 'Kopcovitá etapa',
    dist: '55 km',
    status: 'upcoming',
    finish: [], rest: [], sprints: [], water: null, photos: [],
  },
  {
    n: 4,
    date: '25. 7. 2026',
    title: 'Huta Różaniecka → Lubaczów',
    type: 'Rovinatá etapa',
    dist: '48 km',
    status: 'upcoming',
    finish: [], rest: [], sprints: [], water: null, photos: [],
  },
  {
    n: 5,
    date: '26. 7. 2026',
    title: 'Huta Różaniecka — záverečné kritérium',
    type: 'Rovinatá etapa',
    dist: '25 km',
    status: 'upcoming',
    finish: [], rest: [], sprints: [], water: null, photos: [],
  },
];

/* ---------- SPOLOČNÁ GALÉRIA ---------- */
/* Skopíruj obrázky do priečinka images/ a doplň názvy sem, napr.:
   const GALLERY = ['start.jpg', 'peloton.jpg', 'ciel.jpg']; */
const GALLERY = [];

/* =====================================================================
   VÝPOČTY PORADIA
   ===================================================================== */

function allRiders() {
  return TEAMS.flatMap(t => t.riders);
}

function emptyScore() {
  const s = {};
  allRiders().forEach(r => s[r] = 0);
  return s;
}

/* Celkové (GC – žltý dres): body za umiestnenie v cieli */
function computeGC() {
  const s = emptyScore();
  STAGES.filter(st => st.status === 'done').forEach(st => {
    stageOrder(st).forEach(o => {
      const idx = o.pos - 1;
      s[o.rider] += STAGE_POINTS[idx] !== undefined ? STAGE_POINTS[idx] : REST_POINTS;
    });
  });
  return sortScore(s);
}

/* Špurtérske body (zelený dres) */
function computeSprint() {
  const s = emptyScore();
  STAGES.filter(st => st.status === 'done').forEach(st => {
    (st.sprints || []).forEach(sp => {
      sp.order.forEach((rider, i) => {
        if (SPRINT_POINTS[i] !== undefined) s[rider] += SPRINT_POINTS[i];
      });
    });
  });
  return sortScore(s);
}

/* Vodná prémia (modrý dres) */
function computeWater() {
  const s = emptyScore();
  STAGES.filter(st => st.status === 'done').forEach(st => {
    if (st.water) {
      st.water.order.forEach((rider, i) => {
        if (WATER_POINTS[i] !== undefined) s[rider] += WATER_POINTS[i];
      });
    }
  });
  return sortScore(s);
}

/* Tímové poradie: súčet GC bodov jazdcov tímu */
function computeTeams() {
  const gc = {};
  computeGC().forEach(row => gc[row.rider] = row.points);
  const rows = TEAMS.map(t => ({
    team: t,
    points: t.riders.reduce((sum, r) => sum + (gc[r] || 0), 0),
  }));
  rows.sort((a, b) => b.points - a.points);
  return rows;
}

function sortScore(s) {
  return Object.entries(s)
    .map(([rider, points]) => ({ rider, points }))
    .sort((a, b) => b.points - a.points);
}

/* =====================================================================
   ROZPIS BODOV — prečo kto má koľko (mapa jazdec -> [{label, pts}])
   ===================================================================== */
function emptyBreakdown() {
  const m = {};
  allRiders().forEach(r => m[r] = []);
  return m;
}

function gcBreakdown() {
  const m = emptyBreakdown();
  STAGES.filter(st => st.status === 'done').forEach(st => {
    stageOrder(st).forEach(o => {
      const idx = o.pos - 1;
      const pts = STAGE_POINTS[idx] !== undefined ? STAGE_POINTS[idx] : REST_POINTS;
      m[o.rider].push({ label: `Etapa ${st.n} · ${o.pos}. miesto v cieli${o.random ? ' (doplnené)' : ''}`, pts });
    });
  });
  return m;
}

function sprintBreakdown() {
  const m = emptyBreakdown();
  STAGES.filter(st => st.status === 'done').forEach(st => {
    (st.sprints || []).forEach(sp => {
      sp.order.forEach((r, i) => {
        if (SPRINT_POINTS[i] !== undefined) m[r].push({ label: `Etapa ${st.n} · ${sp.name} · ${i + 1}. miesto`, pts: SPRINT_POINTS[i] });
      });
    });
  });
  return m;
}

function waterBreakdown() {
  const m = emptyBreakdown();
  STAGES.filter(st => st.status === 'done').forEach(st => {
    if (st.water) {
      st.water.order.forEach((r, i) => {
        if (WATER_POINTS[i] !== undefined) m[r].push({ label: `Etapa ${st.n} · ${st.water.name} · ${i + 1}. miesto`, pts: WATER_POINTS[i] });
      });
    }
  });
  return m;
}

/* Počet dokončených etáp */
function doneCount() {
  return STAGES.filter(st => st.status === 'done').length;
}

/* Deterministický generátor náhodných čísel (podľa seedu) */
function seededRng(seed) {
  let s = seed * 2654435761 % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = s * 16807 % 2147483647) / 2147483647;
}

/* Zamiešanie poľa podľa seedu (stabilné pri každom načítaní) */
function seededShuffle(arr, seed) {
  const rng = seededRng(seed);
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* Kompletné poradie etapy v cieli:
   menovaní jazdci na presných miestach + "zvyšok" na náhodných
   (ale stabilných) pozíciách hneď za nimi. Vracia [{rider, pos, random}] */
function stageOrder(st) {
  const named = (st.finish || []).map((rider, i) => ({ rider, pos: i + 1, random: false }));
  const rest = seededShuffle(st.rest || [], st.n).map((rider, i) => ({
    rider, pos: named.length + i + 1, random: true,
  }));
  return named.concat(rest);
}

/* =====================================================================
   RENDER — POMOCNÍCI
   ===================================================================== */

function teamTag(rider) {
  const t = RIDER_TEAM[rider];
  if (!t) return '';
  return `<span class="team-dot" style="background:${t.color}"></span>`;
}

function riderLine(rider) {
  const t = RIDER_TEAM[rider];
  return `${teamTag(rider)}<span class="r-name">${rider}</span>` +
         (t ? `<span class="r-team">${t.name}</span>` : '');
}

function medal(i) {
  return ['🥇', '🥈', '🥉'][i] || `${i + 1}.`;
}

/* Kto vedie klasifikáciu (leader dresu) */
function leaderOf(rows) {
  return rows.length && rows[0].points > 0 ? rows[0].rider : null;
}

/* =====================================================================
   RENDER — STRÁNKY
   ===================================================================== */

function renderHome() {
  const gc = computeGC();
  const sprint = computeSprint();
  const water = computeWater();

  const jerseys = [
    { cls: 'j-yellow', icon: '👕', label: 'Žltý dres', sub: 'Celkový líder', leader: leaderOf(gc) },
    { cls: 'j-green',  icon: '👕', label: 'Zelený dres', sub: 'Špurtérska prémia', leader: leaderOf(sprint) },
    { cls: 'j-blue',   icon: '👕', label: 'Modrý dres', sub: 'Vodná prémia', leader: leaderOf(water) },
  ];

  return `
    <section class="hero">
      <div class="hero-inner">
        <p class="hero-kicker">22. – 26. júl 2026 · 5 etáp</p>
        <h1>CYKLO TOUR <span>2026</span></h1>
        <p class="hero-sub">Rodinná viacetapová klasika v štýle Tour de France</p>
        <p class="hero-loc">📍 Základňa: <b>Huta Różaniecka</b> · Roztocze</p>
        <div class="hero-stats">
          <div><b>${doneCount()}</b><span>odjazdených etáp</span></div>
          <div><b>${STAGES.length}</b><span>etáp celkovo</span></div>
          <div><b>${TEAMS.length}</b><span>tímov</span></div>
          <div><b>${allRiders().length}</b><span>jazdcov</span></div>
        </div>
      </div>
    </section>

    <div class="wrap">
      <h2 class="sec-title">Nositelia dresov</h2>
      <div class="jersey-grid">
        ${jerseys.map(j => `
          <div class="jersey-card ${j.cls}">
            <div class="jersey-icon">${j.icon}</div>
            <div class="jersey-meta">
              <span class="jersey-sub">${j.sub}</span>
              <strong>${j.label}</strong>
              <span class="jersey-leader">${j.leader ? j.leader : '— zatiaľ neudelené —'}</span>
            </div>
          </div>`).join('')}
      </div>

      <h2 class="sec-title">Priebeh pretekov</h2>
      <div class="stage-strip">
        ${STAGES.map(st => `
          <button class="strip-item ${st.status}" data-goto="stage-${st.n}">
            <span class="strip-n">E${st.n}</span>
            <span class="strip-date">${st.date}</span>
            <span class="strip-status">${st.status === 'done' ? '✓ odjazdená' : 'čaká sa'}</span>
          </button>`).join('')}
      </div>
    </div>`;
}

function renderTeams() {
  const gc = {};
  computeGC().forEach(r => gc[r.rider] = r.points);
  return `
    <div class="wrap">
      <h2 class="sec-title">Tímy a jazdci</h2>
      <div class="team-grid">
        ${TEAMS.map(t => `
          <div class="team-card" style="--tc:${t.color}">
            <div class="team-head">
              <span class="team-badge" style="background:${t.color}"></span>
              <h3>${t.name}</h3>
            </div>
            <ul class="team-riders">
              ${t.riders.map(r => `
                <li>
                  <span class="r-name">${r}</span>
                  <span class="r-pts">${gc[r] || 0} b.</span>
                </li>`).join('')}
            </ul>
          </div>`).join('')}
      </div>
    </div>`;
}

function renderStagesList() {
  return `
    <div class="wrap">
      <h2 class="sec-title">Etapy</h2>
      <div class="stage-list">
        ${STAGES.map(st => `
          <button class="stage-row ${st.status}" data-goto="stage-${st.n}">
            <span class="sr-num">${st.n}</span>
            <span class="sr-main">
              <strong>${st.title}</strong>
              <small>${st.type} · ${st.dist}</small>
            </span>
            <span class="sr-date">${st.date}</span>
            <span class="sr-badge">${st.status === 'done' ? 'odjazdená' : 'čaká sa'}</span>
          </button>`).join('')}
      </div>
    </div>`;
}

function renderStage(n) {
  const st = STAGES.find(s => s.n === n);
  if (!st) return '<div class="wrap"><p>Etapa neexistuje.</p></div>';

  const header = `
    <div class="stage-hero ${st.status}">
      <div class="wrap">
        <button class="back-btn" data-goto="stages">← Všetky etapy</button>
        <p class="stage-eyebrow">Etapa ${st.n} · ${st.date}</p>
        <h1>${st.title}</h1>
        <div class="stage-tags">
          <span>${st.type}</span><span>${st.dist}</span>
          <span class="tag-status ${st.status}">${st.status === 'done' ? '✓ Odjazdená' : 'Čaká sa'}</span>
        </div>
      </div>
    </div>`;

  if (st.status !== 'done') {
    return header + `
      <div class="wrap">
        <div class="upcoming-box">
          <div class="upcoming-icon">🚴</div>
          <h3>Táto etapa ešte neprebehla</h3>
          <p>Výsledky sa doplnia po odjazdení etapy dňa ${st.date}.</p>
        </div>
        ${renderGalleryBlock(st.photos, `Galéria — Etapa ${st.n}`)}
      </div>`;
  }

  /* Kompletné poradie (menovaní + doplnený zvyšok na pozíciách) */
  const fullOrder = stageOrder(st);
  const podium = fullOrder.slice(0, 3).map(o => o.rider);
  const hasRandom = fullOrder.some(o => o.random);

  return header + `
    <div class="wrap">
      ${podium.length ? `
      <div class="podium">
        ${podium[1] ? podiumCol(podium[1], 2) : ''}
        ${podium[0] ? podiumCol(podium[0], 1) : ''}
        ${podium[2] ? podiumCol(podium[2], 3) : ''}
      </div>` : ''}

      <div class="stage-cols">
        <div class="panel">
          <h3 class="panel-title">🏁 Poradie v cieli</h3>
          <ol class="result-list">
            ${fullOrder.map(o => `
              <li${o.random ? ' class="rnd"' : ''}>
                <span class="pos">${o.pos}.</span>
                <span class="ri">${riderLine(o.r)}${o.random ? '<span class="rnd-tag">doplnené</span>' : ''}</span>
              </li>`).join('')}
          </ol>
          ${hasRandom ? `<p class="note">Jazdci označení <b>doplnené</b> neboli v zázname – poradie za menovanými im bolo pridelené automaticky a získali body podľa umiestnenia.</p>` : ''}
        </div>

        <div class="panel">
          <h3 class="panel-title">🟢 Špurtérske prémie</h3>
          ${(st.sprints && st.sprints.length) ? st.sprints.map(sp => `
            <div class="premie">
              <h4>${sp.name}</h4>
              <ol class="mini-list">
                ${sp.order.map((r, i) => `<li><span class="mp">${medal(i)}</span>${riderLine(r)}</li>`).join('')}
              </ol>
            </div>`).join('') : '<p class="note">Bez špurtérskych prémií.</p>'}

          <h3 class="panel-title" style="margin-top:22px">🔵 Vodná prémia</h3>
          ${st.water ? `
            <ol class="mini-list">
              ${st.water.order.map((r, i) => `<li><span class="mp">${medal(i)}</span>${riderLine(r)}</li>`).join('')}
            </ol>` : '<p class="note">Bez vodnej prémie.</p>'}
        </div>
      </div>

      ${renderGalleryBlock(st.photos, `Galéria — Etapa ${st.n}`)}
    </div>`;
}

function podiumCol(rider, place) {
  return `
    <div class="pod pod-${place}">
      <div class="pod-medal">${medal(place - 1)}</div>
      <div class="pod-block">
        <span class="pod-place">${place}</span>
      </div>
      <div class="pod-name">${teamTag(rider)}${rider}</div>
      <div class="pod-team">${RIDER_TEAM[rider] ? RIDER_TEAM[rider].name : ''}</div>
    </div>`;
}

function pointChips(arr) {
  return `<div class="pt-chips">${arr.map((p, i) => `<span class="pt-chip"><b>${i + 1}.</b> ${p} b.</span>`).join('')}</div>`;
}

function breakdownHtml(items) {
  if (!items || !items.length) return '<div class="bd empty">zatiaľ žiadne body</div>';
  return `<div class="bd">${items.map(it => `<span class="bd-row"><span class="bd-l">${it.label}</span><span class="bd-p">+${it.pts}</span></span>`).join('')}</div>`;
}

function renderLeaderboards() {
  const gc = computeGC();
  const sprint = computeSprint();
  const water = computeWater();
  const teams = computeTeams();

  const gcB = gcBreakdown();
  const spB = sprintBreakdown();
  const waB = waterBreakdown();

  const boards = [
    { cls: 'b-yellow', title: '👕 Celkové poradie', sub: 'Žltý dres · body za umiestnenie', rows: gc, bd: gcB },
    { cls: 'b-green',  title: '👕 Špurtérska prémia', sub: 'Zelený dres', rows: sprint, bd: spB },
    { cls: 'b-blue',   title: '👕 Vodná prémia', sub: 'Modrý dres', rows: water, bd: waB },
  ];

  return `
    <div class="wrap">
      <h2 class="sec-title">Poradie</h2>
      <p class="lead">Priebežné poradie po ${doneCount()} z ${STAGES.length} etáp. Klikni na jazdca a zobrazí sa rozpis, za čo body získal. Pravidlá bodovania nájdeš v sekcii <a class="inline-link" data-goto="rules" href="#rules">Vysvetlivky</a>.</p>

      <div class="board-grid">
        ${boards.map(b => `
          <div class="board ${b.cls}">
            <div class="board-head">
              <h3>${b.title}</h3><span>${b.sub}</span>
            </div>
            <ol class="board-list">
              ${b.rows.map((row, i) => `
                <li class="${i === 0 && row.points > 0 ? 'leader' : ''} expandable" data-toggle>
                  <span class="bpos">${i + 1}</span>
                  <span class="bri">${riderLine(row.rider)}</span>
                  <span class="bpts">${row.points}</span>
                  <span class="caret">▾</span>
                  ${breakdownHtml(b.bd[row.rider])}
                </li>`).join('')}
            </ol>
          </div>`).join('')}
      </div>

      <div class="board b-team">
        <div class="board-head"><h3>🚩 Tímové poradie</h3><span>Súčet celkových bodov (žltý dres) jazdcov tímu</span></div>
        <ol class="board-list">
          ${teams.map((row, i) => `
            <li class="${i === 0 && row.points > 0 ? 'leader' : ''} expandable" data-toggle>
              <span class="bpos">${i + 1}</span>
              <span class="bri"><span class="team-dot" style="background:${row.team.color}"></span><span class="r-name">${row.team.name}</span></span>
              <span class="bpts">${row.points}</span>
              <span class="caret">▾</span>
              <div class="bd">${row.team.riders.map(r => {
                const g = gc.find(x => x.rider === r);
                return `<span class="bd-row"><span class="bd-l">${r}</span><span class="bd-p">+${g ? g.points : 0}</span></span>`;
              }).join('')}</div>
            </li>`).join('')}
        </ol>
      </div>
    </div>`;
}

/* Samostatná stránka s pravidlami bodovania */
function renderRules() {
  return `
    <div class="wrap">
      <h2 class="sec-title">Vysvetlivky — bodovanie</h2>
      <p class="lead">Ako fungujú jednotlivé súťaže a koľko bodov sa dá získať za umiestnenie.</p>
      ${renderRulesPanel()}
      <div class="rules-note">
        <p><b>Prečo kto má koľko bodov?</b> V sekcii <a class="inline-link" data-goto="board" href="#board">Poradie</a> klikni na ktoréhokoľvek jazdca — rozbalí sa presný rozpis, za čo body získal (etapa po etape).</p>
        <p>Jazdci označení <b>„doplnené"</b> neboli menovite v zázname etapy — automaticky dostali miesto za menovanými a body podľa umiestnenia.</p>
      </div>
    </div>`;
}

/* Panel s pravidlami bodovania */
function renderRulesPanel() {
  return `
    <div class="rules">
      <h3 class="panel-title">ℹ️ Ako sa body získavajú</h3>
      <div class="rules-grid">
        <div class="rule">
          <span class="rdot" style="background:var(--yellow)"></span>
          <div>
            <strong>Žltý dres — celkové poradie</strong>
            <p>Body za umiestnenie v cieli každej etapy. Kto v etape nefiguruje menovite, dostane miesto za menovanými a body podľa neho.</p>
            ${pointChips(STAGE_POINTS)}
            <small class="rmini">Miesta mimo prvej desiatky: ${REST_POINTS} b.</small>
          </div>
        </div>
        <div class="rule">
          <span class="rdot" style="background:var(--green)"></span>
          <div>
            <strong>Zelený dres — špurtérska prémia</strong>
            <p>Body za poradie na priebežných špurtoch počas etapy.</p>
            ${pointChips(SPRINT_POINTS)}
          </div>
        </div>
        <div class="rule">
          <span class="rdot" style="background:var(--blue)"></span>
          <div>
            <strong>Modrý dres — vodná prémia</strong>
            <p>Body za poradie na vodnej prémii.</p>
            ${pointChips(WATER_POINTS)}
          </div>
        </div>
        <div class="rule">
          <span class="rdot" style="background:#3a352d"></span>
          <div>
            <strong>Tímové poradie</strong>
            <p>Súčet celkových bodov (žltého dresu) všetkých jazdcov tímu.</p>
          </div>
        </div>
      </div>
    </div>`;
}

function renderGalleryBlock(photos, title) {
  const list = photos && photos.length ? photos : [];
  const placeholders = list.length ? '' : Array.from({ length: 6 }).map(() => `
    <div class="gal-item empty"><span>foto</span></div>`).join('');
  return `
    <div class="gallery-block">
      <h3 class="panel-title">📷 ${title}</h3>
      <div class="gallery-grid">
        ${list.map(src => `<a class="gal-item" href="images/${src}" target="_blank"><img src="images/${src}" alt=""></a>`).join('')}
        ${placeholders}
      </div>
      ${list.length ? '' : '<p class="note">Fotky doplníš do priečinka <code>images/</code> a názvy súborov zapíšeš v <code>script.js</code>.</p>'}
    </div>`;
}

function renderGallery() {
  return `<div class="wrap"><h2 class="sec-title">Galéria</h2>${renderGalleryBlock(GALLERY, 'Spoločná galéria')}</div>`;
}

/* =====================================================================
   ROUTER
   ===================================================================== */

const app = document.getElementById('app');

function go(route) {
  let html = '';
  if (route === 'home') html = renderHome();
  else if (route === 'teams') html = renderTeams();
  else if (route === 'stages') html = renderStagesList();
  else if (route === 'board') html = renderLeaderboards();
  else if (route === 'rules') html = renderRules();
  else if (route === 'gallery') html = renderGallery();
  else if (route.startsWith('stage-')) html = renderStage(parseInt(route.split('-')[1], 10));
  else html = renderHome();

  app.innerHTML = html;
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'auto' : 'auto' });

  // aktívny odkaz v menu
  document.querySelectorAll('.nav-link').forEach(a => {
    a.classList.toggle('active', a.dataset.route === route);
  });

  location.hash = route;
}

/* Kliky na "data-goto" prvky (dlaždice, riadky etáp, späť) */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-goto]');
  if (el) { e.preventDefault(); go(el.dataset.goto); }
  const nav = e.target.closest('.nav-link');
  if (nav) { e.preventDefault(); go(nav.dataset.route); closeMenu(); }
  const row = e.target.closest('li[data-toggle]');
  if (row) row.classList.toggle('open');
});

/* Mobilné menu */
function closeMenu() { document.querySelector('.nav-links')?.classList.remove('open'); }
document.getElementById('burger')?.addEventListener('click', () => {
  document.querySelector('.nav-links').classList.toggle('open');
});

/* Štart */
window.addEventListener('DOMContentLoaded', () => {
  const start = location.hash ? location.hash.slice(1) : 'home';
  go(start);
});
