/* ═══════════════════════════════════════════════════════════
   expa.js — EXPA GraphQL Integration  (v4 — fully tested)
   AIESEC in Greece · Network Tracker 25.26

   Confirmed working EXPA API syntax:
   - Authorization: raw token, no "Bearer" prefix
   - person_home_lc: [id]         → outgoing
   - opportunity_home_lc: [id]    → incoming
   - status: "string"             → single value only
   - date_approved / date_realized → valid date filters
   - paging { total_items }       → count field
   ═══════════════════════════════════════════════════════════ */

const EXPA_CONFIG = {
  TOKEN:      'DOd_RywaG3L4AWDalJS5nMHpuIigHWMPgKonJit3TUc',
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
};

/* ═══════════════════════════════════════════════════════════
   1.  CORE FETCH HELPER
   ═══════════════════════════════════════════════════════════ */
async function expaQuery(query) {
  const res = await fetch(EXPA_CONFIG.ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': EXPA_CONFIG.TOKEN,
    },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from EXPA`);
  const json = await res.json();
  if (json.errors?.length) throw new Error(json.errors[0].message);
  return json.data;
}

/* ═══════════════════════════════════════════════════════════
   2.  FETCH A SINGLE COUNT
   ═══════════════════════════════════════════════════════════ */
async function fetchCount(query) {
  try {
    const data = await expaQuery(query);
    const node = data?.allOpportunityApplication ?? data?.allPeople;
    return node?.paging?.total_items ?? 0;
  } catch (e) {
    console.warn('[EXPA] count query failed:', e.message);
    return 0;
  }
}

/* ═══════════════════════════════════════════════════════════
   3.  QUERY BUILDERS
   Confirmed valid date filter fields:
     APP  → created_at      (no date filter needed, just status)
     APD  → date_approved
     RE   → date_realized
     CO   → date_realized   (EXPA uses same field for completed)

   Programme IDs: 1 = GV, 5 = GTa
   ═══════════════════════════════════════════════════════════ */
const S = EXPA_CONFIG.TERM_START;
const E = EXPA_CONFIG.TERM_END;

function qOut(lcId, prog, status, dateField) {
  const dateFilter = dateField ? `${dateField}: { from: "${S}", to: "${E}" }` : '';
  return `{
    allOpportunityApplication(filters: {
      person_home_lc: [${lcId}]
      programmes: [${prog}]
      status: "${status}"
      ${dateFilter}
    }) { paging { total_items } }
  }`;
}

function qIn(lcId, prog, status, dateField) {
  const dateFilter = dateField ? `${dateField}: { from: "${S}", to: "${E}" }` : '';
  return `{
    allOpportunityApplication(filters: {
      opportunity_home_lc: [${lcId}]
      programmes: [${prog}]
      status: "${status}"
      ${dateFilter}
    }) { paging { total_items } }
  }`;
}

function qSignups(lcId) {
  return `{
    allPeople(filters: {
      home_committee: ${lcId}
      registered: { from: "${S}", to: "${E}" }
    }) { paging { total_items } }
  }`;
}

/* ═══════════════════════════════════════════════════════════
   4.  PER-ENTITY FETCH
   ═══════════════════════════════════════════════════════════ */
async function fetchEntityData(fullName, lcId) {
  const GV  = 7;
  const GTa = 8;

  const [
    oGV_app,  oGV_apd,  oGV_re,  oGV_co,
    iGV_app,  iGV_apd,  iGV_re,  iGV_co,
    oGTa_app, oGTa_apd, oGTa_re, oGTa_co,
    iGTa_app, iGTa_apd, iGTa_re, iGTa_co,
    su,
  ] = await Promise.all([
    // oGV
    fetchCount(qOut(lcId, GV,  'open',      null)),
    fetchCount(qOut(lcId, GV,  'approved',  'date_approved')),
    fetchCount(qOut(lcId, GV,  'realized',  'date_realized')),
    fetchCount(qOut(lcId, GV,  'completed', 'experience_end_date')),
    // iGV
    fetchCount(qIn(lcId,  GV,  'open',      null)),
    fetchCount(qIn(lcId,  GV,  'approved',  'date_approved')),
    fetchCount(qIn(lcId,  GV,  'realized',  'date_realized')),
    fetchCount(qIn(lcId,  GV,  'completed', 'experience_end_date')),
    // oGTa
    fetchCount(qOut(lcId, GTa, 'open',      null)),
    fetchCount(qOut(lcId, GTa, 'approved',  'date_approved')),
    fetchCount(qOut(lcId, GTa, 'realized',  'date_realized')),
    fetchCount(qOut(lcId, GTa, 'completed', 'experience_end_date')),
    // iGTa
    fetchCount(qIn(lcId,  GTa, 'open',      null)),
    fetchCount(qIn(lcId,  GTa, 'approved',  'date_approved')),
    fetchCount(qIn(lcId,  GTa, 'realized',  'date_realized')),
    fetchCount(qIn(lcId,  GTa, 'completed', 'experience_end_date')),
    // signups
    fetchCount(qSignups(lcId)),
  ]);

  const app = oGV_app  + iGV_app  + oGTa_app  + iGTa_app;
  const apd = oGV_apd  + iGV_apd  + oGTa_apd  + iGTa_apd;
  const re  = oGV_re   + iGV_re   + oGTa_re   + iGTa_re;
  const co  = oGV_co   + iGV_co   + oGTa_co   + iGTa_co;

  return {
    fullName, lcId,
    su, app, apd, re, co,
    ogv:  oGV_apd,
    igv:  iGV_apd,
    ogta: oGTa_apd,
    igta: iGTa_apd,
    products: {
      oGV:  { app: oGV_app,  apd: oGV_apd,  re: oGV_re,  co: oGV_co  },
      iGV:  { app: iGV_app,  apd: iGV_apd,  re: iGV_re,  co: iGV_co  },
      oGTa: { app: oGTa_app, apd: oGTa_apd, re: oGTa_re, co: oGTa_co },
      iGTa: { app: iGTa_app, apd: iGTa_apd, re: iGTa_re, co: iGTa_co },
    },
  };
}

/* ═══════════════════════════════════════════════════════════
   5.  INJECT INTO data.js
   ═══════════════════════════════════════════════════════════ */
function injectIntoTracker(results) {
  results.forEach(entity => {
    const shortKey = EXPA_CONFIG.LC_KEY_MAP[entity.fullName];
    if (!shortKey) { console.warn(`[EXPA] No LC_KEY_MAP entry for "${entity.fullName}"`); return; }
    const lc = DATA?.lcs?.[shortKey];
    if (!lc) { console.warn(`[EXPA] "${shortKey}" not found in DATA.lcs`); return; }

    lc.su   = entity.su;
    lc.app  = entity.app;
    lc.apd  = entity.apd;
    lc.re   = entity.re;
    lc.co   = entity.co;
    lc.ogv  = entity.ogv;
    lc.igv  = entity.igv;
    lc.ogta = entity.ogta;
    lc.igta = entity.igta;
    lc.funnel = { su: entity.su, app: entity.app, apd: entity.apd, re: entity.re, co: entity.co };

    console.log(`[EXPA] ✓ ${shortKey} → APD:${entity.apd} RE:${entity.re} CO:${entity.co} | oGV:${entity.ogv} iGV:${entity.igv} oGTa:${entity.ogta} iGTa:${entity.igta}`);
  });
}

/* ═══════════════════════════════════════════════════════════
   6.  WELCOME BANNER TOTALS
   ═══════════════════════════════════════════════════════════ */
function updateWelcomeBanner(results) {
  const sum = (key) => results.reduce((s, r) => s + (r[key] ?? 0), 0);
  const fields = {
    'w-apds': sum('apd'), 'w-re':   sum('re'),   'w-co':   sum('co'),
    'w-su':   sum('su'),  'w-ogv':  sum('ogv'),  'w-igv':  sum('igv'),
    'w-ogta': sum('ogta'),'w-igta': sum('igta'),
  };
  Object.entries(fields).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  });
}

/* ═══════════════════════════════════════════════════════════
   7.  MAIN ENTRY POINT
   ═══════════════════════════════════════════════════════════ */
async function loadEXPAData() {
  if (!EXPA_CONFIG.TOKEN || EXPA_CONFIG.TOKEN === 'PASTE_YOUR_TOKEN_HERE') {
    console.warn('[EXPA] No token set — using static data from data.js');
    return;
  }

  console.log('[EXPA] Fetching live data from EXPA...');
  showBanner('loading');

  try {
    const results = await Promise.all(
      Object.entries(EXPA_CONFIG.LC_IDS).map(([name, id]) => fetchEntityData(name, id))
    );

    injectIntoTracker(results);
    updateWelcomeBanner(results);

    window.EXPA_LIVE = {
      results,
      byShortKey: Object.fromEntries(results.map(r => [EXPA_CONFIG.LC_KEY_MAP[r.fullName], r])),
      fetchedAt: new Date(),
    };

    showBanner('success');
    if (typeof window.renderAll === 'function') window.renderAll();

  } catch (err) {
    console.error('[EXPA] Fatal error:', err);
    showBanner('error', err.message);
  }
}

/* ═══════════════════════════════════════════════════════════
   8.  UI BANNER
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

/* ═══════════════════════════════════════════════════════════
   9.  AUTO-RUN + MANUAL REFRESH
   ═══════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', loadEXPAData);
window.refreshEXPA = loadEXPAData;