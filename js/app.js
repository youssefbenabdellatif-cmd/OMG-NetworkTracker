// ═══════════════════════════════════════════
//  AIESEC in Greece — Network Tracker 25.26
//  app.js  —  UI rendering & navigation
// ═══════════════════════════════════════════

// ─── Navigation ───
function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  document.querySelector('.shell').style.display = (name === 'welcome') ? 'none' : 'flex';
  document.getElementById('view-welcome').style.display = (name === 'welcome') ? 'flex' : 'none';

  const view = document.getElementById('view-' + name);
  if (view) view.classList.add('active');

  const navItem = document.querySelector(`[data-view="${name}"]`);
  if (navItem) navItem.classList.add('active');

  // Rebuild charts only when their view becomes visible
  setTimeout(() => {
    if (name === 'dashboard')  buildDashboardCharts();
    if (name === 'od-model')   buildODICompareChart();
    if (name === 'monthly')    buildMonthly();
    if (name === 'conversion') buildConversionChart();
    if (name === 'tm')         buildTM();
    if (name === 'growth')     buildGrowthCharts();
  }, 50);
}

// ─── Dashboard LC Table ───
function renderLCTable() {
  const tbody = document.getElementById('lc-tbody');
  tbody.innerHTML = '';

  const sorted = LCS.slice().sort((a, b) => DATA.lcs[b].apd - DATA.lcs[a].apd);

  sorted.forEach((lc, idx) => {
    const d = DATA.lcs[lc];
    const rank = idx + 1;
    const rankClass = rank === 1 ? 'rank-1' : rank === 2 ? 'rank-2' : rank === 3 ? 'rank-3' : 'rank-n';
    const cluster = getCluster(d.odi);
    const status = getStatus(d.apd, d.apdGoal);
    const progress = pct(d.apd, d.apdGoal);

    tbody.innerHTML += `<tr data-cluster="${cluster.key}" data-type="${LC_TYPE[lc]}">
      <td><span class="rank-badge ${rankClass}">${rank}</span></td>
      <td class="lc-name" style="color:${COLORS[lc]}">${LC_FULL[lc]}</td>
      <td><span class="cluster-badge ${cluster.cls}">${cluster.label}</span></td>
      <td>
        <div class="progress-bar-wrap">
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" style="width:${progress}%;background:${COLORS[lc]}"></div>
          </div>
          <span class="progress-pct">${progress}%</span>
        </div>
        <div style="font-size:10px;color:var(--text3);margin-top:3px;font-family:var(--font-mono)">${d.apd} / ${d.apdGoal}</div>
      </td>
      <td style="font-family:var(--font-mono)">${d.ogv}</td>
      <td style="font-family:var(--font-mono)">${d.igv}</td>
      <td style="font-family:var(--font-mono)">${d.ogta}</td>
      <td style="font-family:var(--font-mono)">${d.igta}</td>
      <td><span class="status-dot ${status.cls}"></span> ${status.label}</td>
    </tr>`;
  });
}

function filterLC(type, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  document.querySelectorAll('#lc-tbody tr').forEach(row => {
    if (type === 'all') {
      row.style.display = '';
    } else if (['lc', 'oe'].includes(type)) {
      row.style.display = row.dataset.type === type.toUpperCase() ? '' : 'none';
    } else {
      row.style.display = row.dataset.cluster === type ? '' : 'none';
    }
  });
}

// ─── ODI Cards ───
function buildODICards() {
  const container = document.getElementById('odi-cards');
  if (!container) return;
  container.innerHTML = '';

  ['LC', 'OE'].forEach(typeLabel => {
    const group = LCS.filter(l => LC_TYPE[l] === typeLabel)
                     .sort((a, b) => DATA.lcs[b].odi - DATA.lcs[a].odi);
    const max = DATA.lcs[group[0]]?.odi || 1;

    container.innerHTML += `
      <div class="od-card">
        <div class="od-card-head">
          <span class="od-card-title">${typeLabel === 'LC' ? 'Local Committees' : 'Observer Entities'} — ODI</span>
          <span style="font-size:11px;color:var(--text3);font-family:var(--font-mono)">${typeLabel}</span>
        </div>
        ${group.map((lc, i) => {
          const d = DATA.lcs[lc];
          const cluster = getCluster(d.odi);
          return `<div class="od-row">
            <span class="od-row-rank">${i + 1}</span>
            <span class="od-row-name" style="color:${COLORS[lc]}">${LC_FULL[lc]}</span>
            <span class="cluster-badge ${cluster.cls}" style="font-size:9px">${cluster.label}</span>
            <div class="od-row-bar-bg">
              <div class="od-row-bar-fill" style="width:${pct(d.odi, max) * 0.9 + 10}%;background:${COLORS[lc]}"></div>
            </div>
            <span class="od-row-val">${d.odi.toFixed(3)}</span>
          </div>`;
        }).join('')}
      </div>`;
  });
}

// ─── Rankings ───
function buildRankings() {
  // Render ranking table for each panel
  const panels = {
    'rank-apd': (a, b) => DATA.lcs[b].apd - DATA.lcs[a].apd,
    'rank-su':  (a, b) => DATA.lcs[b].su  - DATA.lcs[a].su,
    'rank-re':  (a, b) => DATA.lcs[b].re  - DATA.lcs[a].re,
    'rank-co':  (a, b) => DATA.lcs[b].co  - DATA.lcs[a].co,
  };

  Object.entries(panels).forEach(([panelId, sorter]) => {
    const tbody = document.getElementById(panelId + '-tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const sorted = LCS.slice().sort(sorter);
    sorted.forEach((lc, idx) => {
      const d = DATA.lcs[lc];
      const rank = idx + 1;
      const rankClass = rank === 1 ? 'rank-1' : rank === 2 ? 'rank-2' : rank === 3 ? 'rank-3' : 'rank-n';
      const cluster = getCluster(d.odi);
      tbody.innerHTML += `<tr>
        <td><span class="rank-badge ${rankClass}">${rank}</span></td>
        <td class="lc-name" style="color:${COLORS[lc]}">${LC_FULL[lc]}</td>
        <td style="font-family:var(--font-mono)">${d.su}</td>
        <td style="font-family:var(--font-mono)">${d.apd} / ${d.apdGoal} (${pct(d.apd,d.apdGoal)}%)</td>
        <td style="font-family:var(--font-mono)">${d.re} / ${d.reGoal} (${pct(d.re,d.reGoal)}%)</td>
        <td style="font-family:var(--font-mono)">${d.co} / ${d.coGoal} (${pct(d.co,d.coGoal)}%)</td>
        <td><span class="cluster-badge ${cluster.cls}">${cluster.label}</span></td>
        <td><span style="font-family:var(--font-mono);color:var(--text2)">EU #${d.eu_rank}</span></td>
        <td><span style="font-family:var(--font-mono);color:var(--text2)">#${d.global_rank}</span></td>
      </tr>`;
    });
  });
}

function switchRankPanel(panelId, btn) {
  document.querySelectorAll('.ranking-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.rankings-tab').forEach(t => t.classList.remove('active'));
  const panel = document.getElementById(panelId);
  if (panel) panel.classList.add('active');
  btn.classList.add('active');
}

// ─── P/A Progress by LC ───
function buildPACards() {
  const container = document.getElementById('pa-cards');
  if (!container) return;
  container.innerHTML = '';

  LCS.forEach(lc => {
    const d = DATA.lcs[lc];
    const apdPct = pct(d.apd, d.apdGoal);
    const rePct  = pct(d.re,  d.reGoal);
    const coPct  = pct(d.co,  d.coGoal);
    const overall = Math.round((apdPct + rePct + coPct) / 3);
    const overallColor = overall >= 50 ? 'var(--green)' : overall >= 30 ? 'var(--amber)' : 'var(--red)';
    const col = COLORS[lc];

    container.innerHTML += `
      <div class="pa-card">
        <div class="pa-card-head">
          <span class="pa-lc-name" style="color:${col}">${LC_FULL[lc]}</span>
          <span class="pa-overall" style="background:${col}22;color:${col}">${overall}% overall</span>
        </div>

        <div class="pa-row">
          <div class="pa-row-head">
            <span>APDs</span>
            <span style="color:${col}">${d.apd} / ${d.apdGoal}</span>
          </div>
          <div class="pa-bar-bg">
            <div class="pa-bar-fill" style="width:${apdPct}%;background:${col}"></div>
          </div>
        </div>

        <div class="pa-row">
          <div class="pa-row-head">
            <span>RE (Realized)</span>
            <span style="color:${col}">${d.re} / ${d.reGoal}</span>
          </div>
          <div class="pa-bar-bg">
            <div class="pa-bar-fill" style="width:${rePct}%;background:${col}bb"></div>
          </div>
        </div>

        <div class="pa-row">
          <div class="pa-row-head">
            <span>CO (Completed)</span>
            <span style="color:${col}">${d.co} / ${d.coGoal}</span>
          </div>
          <div class="pa-bar-bg">
            <div class="pa-bar-fill" style="width:${coPct}%;background:${col}77"></div>
          </div>
        </div>

        <div style="margin-top:10px;display:flex;gap:16px">
          <div style="font-size:11px;color:var(--text3)">oGV: <span style="color:var(--text2);font-family:var(--font-mono)">${d.ogv}</span></div>
          <div style="font-size:11px;color:var(--text3)">iGV: <span style="color:var(--text2);font-family:var(--font-mono)">${d.igv}</span></div>
          <div style="font-size:11px;color:var(--text3)">oGTa: <span style="color:var(--text2);font-family:var(--font-mono)">${d.ogta}</span></div>
          <div style="font-size:11px;color:var(--text3)">iGTa: <span style="color:var(--text2);font-family:var(--font-mono)">${d.igta}</span></div>
        </div>
      </div>`;
  });
}

// ─── Products Funnels ───
function buildProducts() {
  const tabs = document.getElementById('product-tab-bar');
  const container = document.getElementById('funnel-container');
  if (!tabs || !container) return;

  tabs.innerHTML = '';
  container.innerHTML = '';

  // Only oGV, iGV, oGTa, iGTa (no iGTe/oGTe)
  const products = ['oGV', 'iGV', 'oGTa', 'iGTa'];

  products.forEach((prod, i) => {
    const isActive = i === 0;
    tabs.innerHTML += `<div class="product-tab ${isActive ? 'active' : ''}" onclick="switchProduct('${prod}', this)">${prod}</div>`;

    const key = prod.toLowerCase().replace('g', 'g').replace('ta','ta');
    container.innerHTML += `
      <div id="funnel-${prod}" class="product-funnel" style="display:${isActive ? 'block' : 'none'}">
        <div class="funnel-row header">
          <div class="funnel-cell">LC</div>
          <div class="funnel-cell">SU</div>
          <div class="funnel-cell">APP</div>
          <div class="funnel-cell highlight">APD</div>
          <div class="funnel-cell">RE</div>
          <div class="funnel-cell">CO</div>
        </div>
        ${LCS.map(lc => {
          const d = DATA.lcs[lc];
          const f = d.funnel;
          const apdPct = pct(f.apd, d.apdGoal);
          return `<div class="funnel-row">
            <div class="funnel-cell lc-col" style="color:${COLORS[lc]}">${LC_FULL[lc]}</div>
            <div class="funnel-cell num">${f.su}</div>
            <div class="funnel-cell num">${f.app}</div>
            <div class="funnel-cell num highlight">
              ${f.apd}
              <div style="margin-top:3px">
                <div style="height:4px;background:var(--bg4);border-radius:2px;overflow:hidden;width:60px;display:inline-block">
                  <div style="height:100%;width:${apdPct}%;background:${COLORS[lc]};border-radius:2px"></div>
                </div>
              </div>
            </div>
            <div class="funnel-cell num">${f.re}</div>
            <div class="funnel-cell num">${f.co}</div>
          </div>`;
        }).join('')}
      </div>`;
  });
}

function switchProduct(prod, btn) {
  document.querySelectorAll('.product-funnel').forEach(f => f.style.display = 'none');
  document.querySelectorAll('.product-tab').forEach(t => t.classList.remove('active'));
  const funnel = document.getElementById('funnel-' + prod);
  if (funnel) funnel.style.display = 'block';
  btn.classList.add('active');
}

// ─── Monthly Cards ───
function buildMonthly() {
  const container = document.getElementById('monthly-cards');
  if (!container) return;
  container.innerHTML = '';

  const maxVal = Math.max(...LCS.flatMap(l => DATA.lcs[l].monthly));

  LCS.forEach(lc => {
    const d = DATA.lcs[lc];
    container.innerHTML += `
      <div class="monthly-card">
        <div class="monthly-lc" style="color:${COLORS[lc]}">${LC_FULL[lc]}</div>
        ${DATA.months.map((m, mi) => `
          <div class="monthly-row">
            <span class="monthly-month">${m}</span>
            <div class="monthly-bar-bg">
              <div class="monthly-bar-fill" style="width:${pct(d.monthly[mi], maxVal)}%;background:${COLORS[lc]}"></div>
            </div>
            <span class="monthly-val">${d.monthly[mi]}</span>
          </div>`).join('')}
      </div>`;
  });

  buildMonthlyStackedChart();
}

// ─── TM Dashboard ───
function buildTM() {
  const container = document.getElementById('tm-cards');
  if (!container) return;
  container.innerHTML = '';

  LCS.forEach(lc => {
    const d = DATA.lcs[lc];
    const retClass = d.retention >= 70 ? 'good' : d.retention >= 55 ? 'mid' : 'bad';
    const advClass = d.advanced  >= 38 ? 'good' : d.advanced  >= 25 ? 'mid' : 'bad';
    const npsClass = d.nps       >= 45 ? 'good' : d.nps       >= 30 ? 'mid' : 'bad';
    const apdpm    = d.members ? (d.apd / d.members).toFixed(2) : '0.00';

    container.innerHTML += `
      <div class="tm-card">
        <div class="tm-lc" style="color:${COLORS[lc]}">${LC_FULL[lc]}</div>
        <div class="tm-row"><span class="tm-key">Members</span><span class="tm-val">${d.members}</span></div>
        <div class="tm-row"><span class="tm-key">Retention %</span><span class="tm-val ${retClass}">${d.retention}%</span></div>
        <div class="tm-row"><span class="tm-key">Advanced %</span><span class="tm-val ${advClass}">${d.advanced}%</span></div>
        <div class="tm-row"><span class="tm-key">NPS</span><span class="tm-val ${npsClass}">+${d.nps}</span></div>
        <div class="tm-row"><span class="tm-key">APD/Member</span><span class="tm-val">${apdpm}</span></div>
        <div class="tm-row"><span class="tm-key">ODI Score</span><span class="tm-val" style="color:${COLORS[lc]}">${d.odi.toFixed(3)}</span></div>
      </div>`;
  });

  buildAPDPerMemberChart();
}

// ─── Data Input Forms ───
function buildInputForms() {
  const container = document.getElementById('input-forms');
  if (!container) return;
  container.innerHTML = '';

  LCS.forEach(lc => {
    const d = DATA.lcs[lc];
    container.innerHTML += `
      <div class="input-section">
        <h3 style="color:${COLORS[lc]}">${LC_FULL[lc]}</h3>
        <p>Update current period performance data for ${LC_FULL[lc]}</p>
        <div class="input-grid">
          <div class="input-group"><label>APD</label><input type="number" id="inp-${lc}-apd" value="${d.apd}" min="0"></div>
          <div class="input-group"><label>APD Goal</label><input type="number" id="inp-${lc}-apdGoal" value="${d.apdGoal}" min="0"></div>
          <div class="input-group"><label>RE</label><input type="number" id="inp-${lc}-re" value="${d.re}" min="0"></div>
          <div class="input-group"><label>CO</label><input type="number" id="inp-${lc}-co" value="${d.co}" min="0"></div>
          <div class="input-group"><label>oGV APDs</label><input type="number" id="inp-${lc}-ogv" value="${d.ogv}" min="0"></div>
          <div class="input-group"><label>iGV APDs</label><input type="number" id="inp-${lc}-igv" value="${d.igv}" min="0"></div>
          <div class="input-group"><label>oGTa APDs</label><input type="number" id="inp-${lc}-ogta" value="${d.ogta}" min="0"></div>
          <div class="input-group"><label>iGTa APDs</label><input type="number" id="inp-${lc}-igta" value="${d.igta}" min="0"></div>
          <div class="input-group"><label>Members</label><input type="number" id="inp-${lc}-members" value="${d.members}" min="0"></div>
          <div class="input-group"><label>Retention %</label><input type="number" id="inp-${lc}-retention" value="${d.retention}" min="0" max="100"></div>
          <div class="input-group"><label>NPS Score</label><input type="number" id="inp-${lc}-nps" value="${d.nps}"></div>
        </div>
        <button class="update-btn" onclick="updateLC('${lc}')">↻ Update ${LC_FULL[lc]}</button>
      </div>`;
  });
}

function updateLC(lc) {
  const d = DATA.lcs[lc];
  const g = id => {
    const el = document.getElementById(`inp-${lc}-${id}`);
    return el ? +el.value : d[id];
  };
  d.apd = g('apd'); d.apdGoal = g('apdGoal');
  d.re = g('re'); d.co = g('co');
  d.ogv = g('ogv'); d.igv = g('igv');
  d.ogta = g('ogta'); d.igta = g('igta');
  d.members = g('members'); d.retention = g('retention'); d.nps = g('nps');
  d.odi = +(d.pdi * 0.5 + d.hdi * 0.5).toFixed(3);

  // Update network total in header
  document.getElementById('stat-apd').textContent = networkTotal('apd');

  alert(`✓ ${LC_FULL[lc]} data updated! Navigate to the relevant section to see changes.`);
}

// ─── Welcome stat numbers ───
function updateWelcomeStats() {
  const el = id => document.getElementById(id);
  if (el('w-lcs')) el('w-lcs').textContent = LCS.length;
  if (el('w-apds')) el('w-apds').textContent = networkTotal('apd');
  if (el('w-re')) el('w-re').textContent = networkTotal('re');
  if (el('w-co')) el('w-co').textContent = networkTotal('co');
}

// ─── INIT ───
document.addEventListener('DOMContentLoaded', () => {
  updateWelcomeStats();
  renderLCTable();
  buildODICards();
  buildRankings();
  buildProducts();
  buildInputForms();
  buildPACards();
  // ⚠️ NO chart functions here — charts only build when views become visible
});

// ─── Called by expa.js after live data is injected ───
window.renderAll = function() {
  updateWelcomeStats();
  renderLCTable();
  buildODICards();
  buildRankings();
  buildProducts();
  buildInputForms();
  buildPACards();

  // Only rebuild charts if their view is currently active
  const active = document.querySelector('.view.active')?.id?.replace('view-', '');
  if (active === 'dashboard')  buildDashboardCharts();
  if (active === 'od-model')   buildODICompareChart();
  if (active === 'monthly')    buildMonthlyStackedChart();
  if (active === 'conversion') buildConversionChart();
  if (active === 'tm')         buildAPDPerMemberChart();
  if (active === 'growth')     buildGrowthCharts();

  // Update dashboard stat cards
  const el = id => document.getElementById(id);
  if (el('stat-apd'))  el('stat-apd').textContent  = networkTotal('apd');
  if (el('stat-re'))   el('stat-re').textContent   = networkTotal('re');
  if (el('stat-co'))   el('stat-co').textContent   = networkTotal('co');
  if (el('stat-ogv'))  el('stat-ogv').textContent  = networkTotal('ogv');
  if (el('stat-igv'))  el('stat-igv').textContent  = networkTotal('igv');
  if (el('stat-ogta')) el('stat-ogta').textContent = networkTotal('ogta');
};