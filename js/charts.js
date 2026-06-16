// ═══════════════════════════════════════════
//  AIESEC in Greece — Network Tracker 25.26
//  charts.js  —  All Chart.js visualisations
// ═══════════════════════════════════════════

Chart.defaults.color = '#9ba3bf';
Chart.defaults.borderColor = 'rgba(99,130,255,0.10)';
Chart.defaults.font.family = "'DM Mono', monospace";

const chartInstances = {};

function destroyChart(id) {
  if (chartInstances[id]) {
    chartInstances[id].destroy();
    delete chartInstances[id];
  }
}

// ─── Dashboard Charts ───
function buildDashboardCharts() {
  // APD by LC — Actual vs Goal with LC colours
  destroyChart('chart-apd-lc');
  chartInstances['chart-apd-lc'] = new Chart(document.getElementById('chart-apd-lc'), {
    type: 'bar',
    data: {
      labels: LCS,
      datasets: [
        {
          label: 'Actual APDs',
          data: LCS.map(l => DATA.lcs[l].apd),
          backgroundColor: LCS.map(l => COLORS[l]),
          borderRadius: 6,
        },
        {
          label: 'Goal',
          data: LCS.map(l => DATA.lcs[l].apdGoal),
          backgroundColor: LCS.map(l => COLORS[l] + '30'),
          borderColor: LCS.map(l => COLORS[l] + '60'),
          borderWidth: 1,
          borderRadius: 6,
        },
      ],
    },
    options: {
      plugins: { legend: { position: 'top' } },
      scales: {
        y: { grid: { color: 'rgba(255,255,255,0.04)' } },
        x: { grid: { display: false } },
      },
    },
  });

  // Programs Contribution (was Product Mix)
  destroyChart('chart-product-mix');
  const totalOGV  = networkTotal('ogv');
  const totalIGV  = networkTotal('igv');
  const totalOGTa = networkTotal('ogta');
  const totalIGTa = networkTotal('igta');
  chartInstances['chart-product-mix'] = new Chart(document.getElementById('chart-product-mix'), {
    type: 'doughnut',
    data: {
      labels: ['oGV', 'iGV', 'oGTa', 'iGTa'],
      datasets: [{
        data: [totalOGV, totalIGV, totalOGTa, totalIGTa],
        backgroundColor: ['#5b8fff', '#00e5bb', '#ffb830', '#b8a0ff'],
        borderWidth: 0,
        hoverOffset: 8,
      }],
    },
    options: {
      cutout: '60%',
      plugins: { legend: { position: 'bottom' } },
    },
  });

  // Monthly trend
  destroyChart('chart-monthly-trend');
  const cumulative = DATA.months.map((_, mi) =>
    LCS.reduce((s, l) => s + DATA.lcs[l].monthly.slice(0, mi + 1).reduce((a, b) => a + b, 0), 0)
  );
  chartInstances['chart-monthly-trend'] = new Chart(document.getElementById('chart-monthly-trend'), {
    type: 'line',
    data: {
      labels: DATA.months,
      datasets: [{
        label: 'Cumulative APDs',
        data: cumulative,
        borderColor: '#5b8fff',
        backgroundColor: 'rgba(91,143,255,0.10)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointBackgroundColor: '#5b8fff',
        pointRadius: 4,
      }],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        y: { grid: { color: 'rgba(255,255,255,0.04)' } },
        x: { grid: { display: false } },
      },
    },
  });
}

// ─── ODI Compare ───
function buildODICompareChart() {
  destroyChart('chart-odi-compare');
  chartInstances['chart-odi-compare'] = new Chart(document.getElementById('chart-odi-compare'), {
    type: 'bar',
    data: {
      labels: LCS,
      datasets: [
        {
          label: 'PDI',
          data: LCS.map(l => DATA.lcs[l].pdi),
          backgroundColor: LCS.map(l => COLORS[l]),
          borderRadius: 4,
        },
        {
          label: 'HDI',
          data: LCS.map(l => DATA.lcs[l].hdi),
          backgroundColor: LCS.map(l => COLORS[l] + '60'),
          borderRadius: 4,
        },
      ],
    },
    options: {
      plugins: { legend: { position: 'top' } },
      scales: {
        y: { max: 1, grid: { color: 'rgba(255,255,255,0.04)' } },
        x: { grid: { display: false } },
      },
    },
  });
}

// ─── Growth Charts ───
function buildGrowthCharts() {
  // APD growth month-over-month per LC
  destroyChart('chart-growth-apd');
  chartInstances['chart-growth-apd'] = new Chart(document.getElementById('chart-growth-apd'), {
    type: 'line',
    data: {
      labels: DATA.months,
      datasets: LCS.map(lc => ({
        label: lc,
        data: DATA.lcs[lc].monthly,
        borderColor: COLORS[lc],
        backgroundColor: 'transparent',
        borderWidth: 2,
        pointRadius: 3,
        pointBackgroundColor: COLORS[lc],
        tension: 0.4,
      })),
    },
    options: {
      plugins: { legend: { position: 'top' } },
      scales: {
        y: { grid: { color: 'rgba(255,255,255,0.04)' } },
        x: { grid: { display: false } },
      },
    },
  });

  // Cumulative by LC
  destroyChart('chart-growth-cumulative');
  chartInstances['chart-growth-cumulative'] = new Chart(document.getElementById('chart-growth-cumulative'), {
    type: 'line',
    data: {
      labels: DATA.months,
      datasets: LCS.map(lc => {
        let cum = 0;
        return {
          label: lc,
          data: DATA.lcs[lc].monthly.map(v => (cum += v)),
          borderColor: COLORS[lc],
          backgroundColor: COLORS[lc] + '18',
          fill: true,
          borderWidth: 2,
          pointRadius: 3,
          pointBackgroundColor: COLORS[lc],
          tension: 0.4,
        };
      }),
    },
    options: {
      plugins: { legend: { position: 'top' } },
      scales: {
        y: { grid: { color: 'rgba(255,255,255,0.04)' } },
        x: { grid: { display: false } },
      },
    },
  });

  // RE achievement comparison
  destroyChart('chart-growth-re');
  chartInstances['chart-growth-re'] = new Chart(document.getElementById('chart-growth-re'), {
    type: 'bar',
    data: {
      labels: LCS,
      datasets: [
        {
          label: 'RE Actual',
          data: LCS.map(l => DATA.lcs[l].re),
          backgroundColor: LCS.map(l => COLORS[l]),
          borderRadius: 6,
        },
        {
          label: 'RE Goal',
          data: LCS.map(l => DATA.lcs[l].reGoal),
          backgroundColor: LCS.map(l => COLORS[l] + '30'),
          borderColor: LCS.map(l => COLORS[l] + '70'),
          borderWidth: 1,
          borderRadius: 6,
        },
      ],
    },
    options: {
      plugins: { legend: { position: 'top' } },
      scales: {
        y: { grid: { color: 'rgba(255,255,255,0.04)' } },
        x: { grid: { display: false } },
      },
    },
  });

  // CO achievement
  destroyChart('chart-growth-co');
  chartInstances['chart-growth-co'] = new Chart(document.getElementById('chart-growth-co'), {
    type: 'bar',
    data: {
      labels: LCS,
      datasets: [
        {
          label: 'CO Actual',
          data: LCS.map(l => DATA.lcs[l].co),
          backgroundColor: LCS.map(l => COLORS[l]),
          borderRadius: 6,
        },
        {
          label: 'CO Goal',
          data: LCS.map(l => DATA.lcs[l].coGoal),
          backgroundColor: LCS.map(l => COLORS[l] + '30'),
          borderColor: LCS.map(l => COLORS[l] + '70'),
          borderWidth: 1,
          borderRadius: 6,
        },
      ],
    },
    options: {
      plugins: { legend: { position: 'top' } },
      scales: {
        y: { grid: { color: 'rgba(255,255,255,0.04)' } },
        x: { grid: { display: false } },
      },
    },
  });
}

// ─── Monthly Stacked ───
function buildMonthlyStackedChart() {
  destroyChart('chart-monthly-stacked');
  chartInstances['chart-monthly-stacked'] = new Chart(document.getElementById('chart-monthly-stacked'), {
    type: 'bar',
    data: {
      labels: DATA.months,
      datasets: LCS.map(lc => ({
        label: lc,
        data: DATA.lcs[lc].monthly,
        backgroundColor: COLORS[lc],
        borderRadius: 2,
      })),
    },
    options: {
      plugins: { legend: { position: 'top' } },
      scales: {
        y: { stacked: true, grid: { color: 'rgba(255,255,255,0.04)' } },
        x: { stacked: true, grid: { display: false } },
      },
    },
  });
}

// ─── Conversion Chart ───
function buildConversionChart() {
  const conv = {
    'Athens':   { su2app: 56, app2apd: 34, apd2re: 71, re2co: 66, nps: 52 },
    'UOM-Th.':  { su2app: 55, app2apd: 34, apd2re: 68, re2co: 61, nps: 47 },
    'UNIPI':    { su2app: 54, app2apd: 35, apd2re: 65, re2co: 60, nps: 40 },
    'AUTH':     { su2app: 53, app2apd: 31, apd2re: 69, re2co: 67, nps: 35 },
    'OE UOI':   { su2app: 48, app2apd: 29, apd2re: 45, re2co: 80, nps: 28 },
    'OE Volos': { su2app: 40, app2apd: 25, apd2re: 33, re2co: 100,nps: 18 },
  };

  destroyChart('chart-conversion');
  chartInstances['chart-conversion'] = new Chart(document.getElementById('chart-conversion'), {
    type: 'bar',
    data: {
      labels: LCS,
      datasets: [
        { label: 'APP→APD %', data: LCS.map(l => conv[l].app2apd), backgroundColor: '#5b8fff', borderRadius: 4 },
        { label: 'APD→RE %',  data: LCS.map(l => conv[l].apd2re),  backgroundColor: '#00e5bb', borderRadius: 4 },
        { label: 'RE→CO %',   data: LCS.map(l => conv[l].re2co),   backgroundColor: '#b8a0ff', borderRadius: 4 },
      ],
    },
    options: {
      plugins: { legend: { position: 'top' } },
      scales: {
        y: { max: 100, grid: { color: 'rgba(255,255,255,0.04)' } },
        x: { grid: { display: false } },
      },
    },
  });

  const tbody = document.getElementById('conv-tbody');
  tbody.innerHTML = '';
  function colorPct(v, g, b) {
    const col = v >= g ? 'var(--green)' : v >= b ? 'var(--amber)' : 'var(--red)';
    return `<span style="color:${col};font-family:var(--font-mono)">${v}%</span>`;
  }
  LCS.forEach(lc => {
    const c = conv[lc];
    const overall = Math.round(c.su2app * c.app2apd / 100 * c.apd2re / 100);
    tbody.innerHTML += `<tr>
      <td class="lc-name" style="color:${COLORS[lc]}">${LC_FULL[lc]}</td>
      <td>${colorPct(c.su2app, 55, 45)}</td>
      <td>${colorPct(c.app2apd, 35, 28)}</td>
      <td>${colorPct(c.apd2re, 70, 55)}</td>
      <td>${colorPct(c.re2co, 70, 55)}</td>
      <td><span style="font-family:var(--font-mono);font-weight:600">${overall}%</span></td>
      <td><span style="font-family:var(--font-mono);color:${c.nps>=45?'var(--green)':c.nps>=30?'var(--amber)':'var(--red)'}">${c.nps>0?'+':''}${c.nps}</span></td>
    </tr>`;
  });
}

// ─── APD/Member Chart ───
function buildAPDPerMemberChart() {
  const sorted = LCS.slice().sort((a, b) =>
    DATA.lcs[b].apd / DATA.lcs[b].members - DATA.lcs[a].apd / DATA.lcs[a].members
  );
  destroyChart('chart-apdpm');
  chartInstances['chart-apdpm'] = new Chart(document.getElementById('chart-apdpm'), {
    type: 'bar',
    data: {
      labels: sorted,
      datasets: [{
        label: 'APD per Member',
        data: sorted.map(l => (DATA.lcs[l].apd / DATA.lcs[l].members).toFixed(2)),
        backgroundColor: sorted.map(l => COLORS[l]),
        borderRadius: 6,
      }],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        y: { grid: { color: 'rgba(255,255,255,0.04)' } },
        x: { grid: { display: false } },
      },
    },
  });
}