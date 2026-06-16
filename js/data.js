// ═══════════════════════════════════════════
//  AIESEC in Greece — Network Tracker 26.27
//  data.js  —  All data constants
//  Exchange fields (su, app, apd, re, co, ogv, igv, ogta, igta, funnel, monthly)
//  are placeholders — they get overwritten by expa.js on load.
// ═══════════════════════════════════════════

const LCS = ['Athens', 'UOM-Th.', 'AUTH', 'UNIPI', 'OE Volos', 'OE UOI'];

// LC official brand colours
const COLORS = {
  'Athens':   '#6e08e0',
  'UOM-Th.':  '#00d4aa',
  'AUTH':     '#74259a',
  'UNIPI':    '#43a8d8',
  'OE Volos': '#005222',
  'OE UOI':   '#ffc845',
};

// LC full display names
const LC_FULL = {
  'Athens':   'LC Athens',
  'UOM-Th.':  'LC UOM-Thessaloniki',
  'AUTH':     'LC AUTH',
  'UNIPI':    'LC Piraeus-UNIPI',
  'OE Volos': 'OE Volos',
  'OE UOI':   'OE UOI',
};

// LC type: 'LC' or 'OE'
const LC_TYPE = {
  'Athens':   'LC',
  'UOM-Th.':  'LC',
  'AUTH':     'LC',
  'UNIPI':    'LC',
  'OE Volos': 'OE',
  'OE UOI':   'OE',
};

const DATA = {
  lcs: {
    'Athens': {
      // ── Exchange (filled live by expa.js) ──
      su: 0, app: 0,
      apd: 0,  apdGoal: 180,
      re:  0,  reGoal:  120,
      co:  0,  coGoal:  80,
      ogv: 0,  igv: 0, ogta: 0, igta: 0,
      monthly: [0, 0, 0, 0, 0, 0],
      funnel: { su: 0, app: 0, apd: 0, re: 0, co: 0 },
      // ── Manual fields (update each term) ──
      members: 130, retention: 75, advanced: 42, nps: 52,
      pdi: 0.68, hdi: 0.76, odi: 0.724,
      eu_rank: 12, global_rank: 28, tier: 1,
    },
    'UOM-Th.': {
      su: 0, app: 0,
      apd: 0,  apdGoal: 160,
      re:  0,  reGoal:  105,
      co:  0,  coGoal:  70,
      ogv: 0,  igv: 0, ogta: 0, igta: 0,
      monthly: [0, 0, 0, 0, 0, 0],
      funnel: { su: 0, app: 0, apd: 0, re: 0, co: 0 },
      members: 110, retention: 70, advanced: 38, nps: 47,
      pdi: 0.61, hdi: 0.62, odi: 0.615,
      eu_rank: 18, global_rank: 42, tier: 1,
    },
    'AUTH': {
      su: 0, app: 0,
      apd: 0,  apdGoal: 80,
      re:  0,  reGoal:  52,
      co:  0,  coGoal:  34,
      ogv: 0,  igv: 0, ogta: 0, igta: 0,
      monthly: [0, 0, 0, 0, 0, 0],
      funnel: { su: 0, app: 0, apd: 0, re: 0, co: 0 },
      members: 70, retention: 60, advanced: 22, nps: 35,
      pdi: 0.44, hdi: 0.48, odi: 0.460,
      eu_rank: 36, global_rank: 78, tier: 2,
    },
    'UNIPI': {
      su: 0, app: 0,
      apd: 0,  apdGoal: 140,
      re:  0,  reGoal:  92,
      co:  0,  coGoal:  60,
      ogv: 0,  igv: 0, ogta: 0, igta: 0,
      monthly: [0, 0, 0, 0, 0, 0],
      funnel: { su: 0, app: 0, apd: 0, re: 0, co: 0 },
      members: 95, retention: 65, advanced: 31, nps: 40,
      pdi: 0.55, hdi: 0.58, odi: 0.565,
      eu_rank: 24, global_rank: 56, tier: 2,
    },
    'OE Volos': {
      su: 0, app: 0,
      apd: 0,  apdGoal: 10,
      re:  0,  reGoal:  6,
      co:  0,  coGoal:  4,
      ogv: 0,  igv: 0, ogta: 0, igta: 0,
      monthly: [0, 0, 0, 0, 0, 0],
      funnel: { su: 0, app: 0, apd: 0, re: 0, co: 0 },
      members: 27, retention: 40, advanced: 8, nps: 18,
      pdi: 0.19, hdi: 0.22, odi: 0.205,
      eu_rank: 68, global_rank: 145, tier: 4,
    },
    'OE UOI': {
      su: 0, app: 0,
      apd: 0,  apdGoal: 30,
      re:  0,  reGoal:  20,
      co:  0,  coGoal:  12,
      ogv: 0,  igv: 0, ogta: 0, igta: 0,
      monthly: [0, 0, 0, 0, 0, 0],
      funnel: { su: 0, app: 0, apd: 0, re: 0, co: 0 },
      members: 50, retention: 52, advanced: 15, nps: 28,
      pdi: 0.31, hdi: 0.38, odi: 0.345,
      eu_rank: 55, global_rank: 120, tier: 3,
    },
  },
  months: ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
  products: ['oGV', 'iGV', 'oGTa', 'iGTa'],
  goals: { apd: 600, re: 395, co: 260, ogv: 280, igv: 200, ogta: 60, igta: 30 },
};

// ── Helper functions ──
function getCluster(odi) {
  if (odi >= 0.65) return { label: '⭐ Star',   cls: 'cluster-star',   key: 'star'   };
  if (odi >= 0.45) return { label: '📈 Growth', cls: 'cluster-growth', key: 'growth' };
  if (odi >= 0.25) return { label: '🔧 Build',  cls: 'cluster-build',  key: 'build'  };
  return                   { label: '🚨 Risk',   cls: 'cluster-risk',   key: 'risk'   };
}

function getStatus(apd, goal) {
  const p = apd / goal;
  if (p >= 0.4)  return { cls: 'status-on',   label: 'On Track'  };
  if (p >= 0.25) return { cls: 'status-risk', label: 'At Risk'   };
  return                 { cls: 'status-off',  label: 'Off Track' };
}

function pct(a, b) { return b ? Math.min(100, Math.round(a / b * 100)) : 0; }

// Network totals
function networkTotal(key) {
  return LCS.reduce((s, l) => s + (DATA.lcs[l][key] || 0), 0);
}