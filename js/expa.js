/* ═══════════════════════════════════════════════════════════
   expa.js — EXPA GraphQL Integration (v7.0 — Monthly Data)
   AIESEC in Greece · Network Tracker 25.26
   ═══════════════════════════════════════════════════════════ */

const EXPA_CONFIG = {
  TOKEN:      'dL770JtlJIEtRbbnTNz_LHwcfwj70IT01FfjDQ5QPTc',
  MC_ID:      1555,
  TERM_START: '2026-02-01',
  TERM_END:   '2027-01-31',
  ENDPOINT:   'https://gis-api.aiesec.org/graphql',

  LC_IDS: {
    'LC Athens':           834,
    'LC UOM-Thessaloniki': 1281,
    'LC AUTH':             762,
    'LC Piraeus-UNIPI':    1347,
    'OE Volos':            2356,
    'OE UOI':              1882,
  },

  LC_KEY_MAP: {
    'LC Athens':           'Athens',
    'LC UOM-Thessaloniki': 'UOM-Th.',
    'LC AUTH':             'AUTH',
    'LC Piraeus-UNIPI':    'UNIPI',
    'OE Volos':            'OE Volos',
    'OE UOI':              'OE UOI',
  },

  MONTHS: [
    { key: 'feb', label: 'Feb', from: '2026-02-01', to: '2026-02-28' },
    { key: 'mar', label: 'Mar', from: '2026-03-01', to: '2026-03-31' },
    { key: 'apr', label: 'Apr', from: '2026-04-01', to: '2026-04-30' },
    { key: 'may', label: 'May', from: '2026-05-01', to: '2026-05-31' },
    { key: 'jun', label: 'Jun', from: '2026-06-01', to: '2026-06-30' },
    { key: 'jul', label: 'Jul', from: '2026-07-01', to: '2026-07-31' },
    { key: 'aug', label: 'Aug', from: '2026-08-01', to: '2026-08-31' },
    { key: 'sep', label: 'Sep', from: '2026-09-01', to: '2026-09-30' },
    { key: 'oct', label: 'Oct', from: '2026-10-01', to: '2026-10-31' },
    { key: 'nov', label: 'Nov', from: '2026-11-01', to: '2026-11-30' },
    { key: 'dec', label: 'Dec', from: '2026-12-01', to: '2026-12-31' },
    { key: 'jan', label: 'Jan', from: '2027-01-01', to: '2027-01-31' },
  ],
};

/* ═══════════════════════════════════════════════════════════
   1. CORE FETCH HELPER
   ═══════════════════════════════════════════════════════════ */
async function expaQuery(query) {
  const cleanToken = EXPA_CONFIG.TOKEN.trim();

  const res = await fetch(EXPA_CONFIG.ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': cleanToken,
    },
    body: JSON.stringify({ query }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error('[EXPA] Server response body:', errorText);
    throw new Error(`HTTP ${res.status} from EXPA`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    console.error('[EXPA GraphQL Error Debug]:', json.errors);
    throw new Error(json.errors[0].message);
  }
  return json.data;
}

/* ═══════════════════════════════════════════════════════════
   2. BATCHED QUERY GENERATOR
   ═══════════════════════════════════════════════════════════ */
function buildBatchedQuery() {
  const S = EXPA_CONFIG.TERM_START;
  const E = EXPA_CONFIG.TERM_END;

  const GV  = 7;
  const GTa = 8;

  let q = '{\n';

  for (const [name, id] of Object.entries(EXPA_CONFIG.LC_IDS)) {

    // ── oGV ──
    q += `  lc_${id}_oGV_apd: allOpportunityApplication(filters: { person_home_lc: [${id}], programmes: [${GV}], date_approved: { from: "${S}", to: "${E}" } }) { paging { total_items } }\n`;
    q += `  lc_${id}_oGV_re:  allOpportunityApplication(filters: { person_home_lc: [${id}], programmes: [${GV}], date_realized: { from: "${S}", to: "${E}" } }) { paging { total_items } }\n`;
    q += `  lc_${id}_oGV_co:  allOpportunityApplication(filters: { person_home_lc: [${id}], programmes: [${GV}], status: "completed", experience_end_date: { from: "${S}", to: "${E}" } }) { paging { total_items } }\n`;

    // ── iGV ──
    q += `  lc_${id}_iGV_apd: allOpportunityApplication(filters: { opportunity_home_lc: [${id}], programmes: [${GV}], date_approved: { from: "${S}", to: "${E}" } }) { paging { total_items } }\n`;
    q += `  lc_${id}_iGV_re:  allOpportunityApplication(filters: { opportunity_home_lc: [${id}], programmes: [${GV}], date_realized: { from: "${S}", to: "${E}" } }) { paging { total_items } }\n`;
    q += `  lc_${id}_iGV_co:  allOpportunityApplication(filters: { opportunity_home_lc: [${id}], programmes: [${GV}], status: "completed", experience_end_date: { from: "${S}", to: "${E}" } }) { paging { total_items } }\n`;

    // ── oGTa ──
    q += `  lc_${id}_oGTa_apd: allOpportunityApplication(filters: { person_home_lc: [${id}], programmes: [${GTa}], date_approved: { from: "${S}", to: "${E}" } }) { paging { total_items } }\n`;
    q += `  lc_${id}_oGTa_re:  allOpportunityApplication(filters: { person_home_lc: [${id}], programmes: [${GTa}], date_realized: { from: "${S}", to: "${E}" } }) { paging { total_items } }\n`;
    q += `  lc_${id}_oGTa_co:  allOpportunityApplication(filters: { person_home_lc: [${id}], programmes: [${GTa}], status: "completed", experience_end_date: { from: "${S}", to: "${E}" } }) { paging { total_items } }\n`;

    // ── iGTa ──
    q += `  lc_${id}_iGTa_apd: allOpportunityApplication(filters: { opportunity_home_lc: [${id}], programmes: [${GTa}], date_approved: { from: "${S}", to: "${E}" } }) { paging { total_items } }\n`;
    q += `  lc_${id}_iGTa_re:  allOpportunityApplication(filters: { opportunity_home_lc: [${id}], programmes: [${GTa}], date_realized: { from: "${S}", to: "${E}" } }) { paging { total_items } }\n`;
    q += `  lc_${id}_iGTa_co:  allOpportunityApplication(filters: { opportunity_home_lc: [${id}], programmes: [${GTa}], status: "completed", experience_end_date: { from: "${S}", to: "${E}" } }) { paging { total_items } }\n`;

    // ── Monthly APDs (all programmes combined, outbound) ──
    EXPA_CONFIG.MONTHS.forEach(m => {
      q += `  lc_${id}_mo_${m.key}: allOpportunityApplication(filters: { person_home_lc: [${id}], date_approved: { from: "${m.from}", to: "${m.to}" } }) { paging { total_items } }\n`;
    });

    // ── Signups ──
    q += `  lc_${id}_su: allPeople(filters: { home_committee: ${id} }) { paging { total_items } }\n`;
  }

  q += '}';
  return q;
}

/* ═══════════════════════════════════════════════════════════
   3. DATA PARSER
   ═══════════════════════════════════════════════════════════ */
function parseBatchedResponse(data, fullName, id) {
  const getCount = (key) => data[`lc_${id}_${key}`]?.paging?.total_items ?? 0;

  const oGV_apd  = getCount('oGV_apd');
  const oGV_re   = getCount('oGV_re');
  const oGV_co   = getCount('oGV_co');

  const iGV_apd  = getCount('iGV_apd');
  const iGV_re   = getCount('iGV_re');
  const iGV_co   = getCount('iGV_co');

  const oGTa_apd = getCount('oGTa_apd');
  const oGTa_re  = getCount('oGTa_re');
  const oGTa_co  = getCount('oGTa_co');

  const iGTa_apd = getCount('iGTa_apd');
  const iGTa_re  = getCount('iGTa_re');
  const iGTa_co  = getCount('iGTa_co');

  const su  = getCount('su');
  const apd = oGV_apd  + iGV_apd  + oGTa_apd  + iGTa_apd;
  const re  = oGV_re   + iGV_re   + oGTa_re   + iGTa_re;
  const co  = oGV_co   + iGV_co   + oGTa_co   + iGTa_co;

  // Monthly APDs from real EXPA data
  const monthly = EXPA_CONFIG.MONTHS.map(m => getCount(`mo_${m.key}`));

  return {
    fullName, lcId: id,
    su, apd, re, co,
    ogv:  oGV_apd,
    igv:  iGV_apd,
    ogta: oGTa_apd,
    igta: iGTa_apd,
    monthly,
    products: {
      oGV:  { apd: oGV_apd,  re: oGV_re,  co: oGV_co  },
      iGV:  { apd: iGV_apd,  re: iGV_re,  co: iGV_co  },
      oGTa: { apd: oGTa_apd, re: oGTa_re, co: oGTa_co },
      iGTa: { apd: iGTa_apd, re: iGTa_re, co: iGTa_co },
    },
  };
}

/* ═══════════════════════════════════════════════════════════
   4. INJECT INTO Tracker Data
   ═══════════════════════════════════════════════════════════ */
function injectIntoTracker(results) {
  results.forEach(entity => {
    const shortKey = EXPA_CONFIG.LC_KEY_MAP[entity.fullName];
    if (!shortKey) return;
    const lc = DATA?.lcs?.[shortKey];
    if (!lc) return;

    lc.su      = entity.su;
    lc.apd     = entity.apd;
    lc.re      = entity.re;
    lc.co      = entity.co;
    lc.ogv     = entity.ogv;
    lc.igv     = entity.igv;
    lc.ogta    = entity.ogta;
    lc.igta    = entity.igta;
    lc.monthly = entity.monthly;

    lc.funnel = { su: entity.su, apd: entity.apd, re: entity.re, co: entity.co };
    lc.productFunnels = entity.products;

    console.log(`[EXPA] ✓ ${shortKey} — APD:${entity.apd} RE:${entity.re} CO:${entity.co} Monthly:[${entity.monthly.join(',')}]`);
  });

  // Update DATA.months labels to match EXPA months
  DATA.months = EXPA_CONFIG.MONTHS.map(m => m.label);
}

/* ═══════════════════════════════════════════════════════════
   5. WELCOME BANNER TOTALS
   ═══════════════════════════════════════════════════════════ */
function updateWelcomeBanner(results) {
  const sum = (key) => results.reduce((s, r) => s + (r[key] ?? 0), 0);
  const fields = {
    'w-apds': sum('apd'),
    'w-re':   sum('re'),
    'w-co':   sum('co'),
    'w-ogv':  sum('ogv'),
    'w-igv':  sum('igv'),
    'w-ogta': sum('ogta'),
  };
  Object.entries(fields).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  });
}

/* ═══════════════════════════════════════════════════════════
   6. MAIN ENTRY POINT
   ═══════════════════════════════════════════════════════════ */
async function loadEXPAData() {
  if (!EXPA_CONFIG.TOKEN || EXPA_CONFIG.TOKEN === 'YOUR_TOKEN_HERE') {
    console.warn('[EXPA] No token set — skipping live data fetch.');
    return;
  }

  console.log('[EXPA] Fetching live data...');
  showBanner('loading');

  try {
    const query = buildBatchedQuery();
    const rawData = await expaQuery(query);

    const results = [];
    for (const [name, id] of Object.entries(EXPA_CONFIG.LC_IDS)) {
      const formatted = parseBatchedResponse(rawData, name, id);
      results.push(formatted);
    }

    injectIntoTracker(results);
    updateWelcomeBanner(results);

    window.EXPA_LIVE = {
      results,
      byShortKey: Object.fromEntries(results.map(r => [EXPA_CONFIG.LC_KEY_MAP[r.fullName], r])),
      fetchedAt: new Date(),
    };

    showBanner('success');

    try {
      if (typeof window.renderAll === 'function') {
        window.renderAll();
      }
    } catch (renderErr) {
      console.warn('[EXPA] UI Render non-fatal error:', renderErr);
    }

  } catch (err) {
    console.error('[EXPA] Fatal error:', err);
    showBanner('error', err.message);
  }
}

/* ═══════════════════════════════════════════════════════════
   7. UI BANNER
   ═══════════════════════════════════════════════════════════ */
function showBanner(state, detail = '') {
  let b = document.getElementById('expa-banner');
  if (!b) {
    b = document.createElement('div');
    b.id = 'expa-banner';
    Object.assign(b.style, {
      position: 'fixed', bottom: '20px', right: '20px', zIndex: '9999',
      background: '#fff', borderRadius: '12px', padding: '12px 18px',
      fontFamily: "'JetBrains Mono', monospace", fontSize: '12px',
      display: 'flex', alignItems: 'center', gap: '10px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.10)',
      border: '1px solid #e5e7eb', transition: 'opacity .4s',
    });
    document.body.appendChild(b);
  }

  const cfg = {
    loading: { icon: '⟳', text: 'Fetching live EXPA data…', color: '#3b6ef5', border: 'rgba(59,110,245,.25)' },
    success: { icon: '✓',  text: 'EXPA data loaded',         color: '#10b981', border: 'rgba(16,185,129,.25)' },
    error:   { icon: '⚠',  text: `EXPA error — ${detail}`,   color: '#f59e0b', border: 'rgba(245,158,11,.25)' },
  }[state];

  b.innerHTML = `<span style="display:inline-block${state === 'loading' ? ';animation:spin 1s linear infinite' : ''}">${cfg.icon}</span>${cfg.text}`;
  b.style.color       = cfg.color;
  b.style.borderColor = cfg.border;
  b.style.display     = 'flex';
  b.style.opacity     = '1';

  if (state !== 'loading') {
    setTimeout(() => { b.style.opacity = '0'; setTimeout(() => { b.style.display = 'none'; }, 400); }, 3000);
  }
}

if (!document.getElementById('expa-spin-style')) {
  const s = document.createElement('style');
  s.id = 'expa-spin-style';
  s.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
  document.head.appendChild(s);
}

document.addEventListener('DOMContentLoaded', loadEXPAData);
window.refreshEXPA = loadEXPAData;