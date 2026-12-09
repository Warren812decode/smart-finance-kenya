import React, { useMemo, useState } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement
} from "chart.js";
import { Pie, Bar } from "react-chartjs-2";
import {
  Calculator,
  Wallet,
  PiggyBank,
  TrendingUp,
  Gift
} from "lucide-react";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement);

const fmt = (n) => "KSh " + (Math.round((Number(n) || 0) * 1) || 0).toLocaleString("en-KE");
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const lerp = (a, b, t) => a + (b - a) * t;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const MMFS = ["CIC MMF","Old Mutual MMF","Britam MMF","Sanlam MMF","NCBA MMF"];
const SACCOs = ["Stima SACCO","Safaricom SACCO","Mwalimu SACCO","Harambee SACCO","Kenya Police SACCO"];
const BROKERS = ["NCBA Securities","Genghis Capital","AIB-AXYS","Faida Investment Bank","Sterling Capital"];
const NSE_BLUECHIPS = ["Safaricom (SCOM)","Equity (EQTY)","KCB (KCB)","EABL (EABL)","Co-op (COOP)"];
const REITS = ["I-REIT (ILAM Fahari)","Laptrust REIT"];
const GOV_SECURITIES = ["T-Bills (91/182/364d)","T-Bonds (2–20y)"];
const INT_ETFS = ["S&P 500 ETF","MSCI World ETF","EM ETF"];

// Curated Kenyan business ideas. lo/hi = rough typical starting capital in KSh (estimates, not quotes).
const K = 1000, M = 1000000;
const BUSINESSES = [
  // Trade & retail
  { name: "Mitumba / thrift stall", sector: "Retail", lo: 40*K, hi: 250*K, note: "Quick stock turns; location and sourcing from a good bale supplier decide margins." },
  { name: "Online niche store (one product category)", sector: "Retail", lo: 60*K, hi: 600*K, note: "Start with one category you can source reliably; Instagram/TikTok + M-Pesa checkout." },
  { name: "Cereals & household goods shop", sector: "Retail", lo: 200*K, hi: 1*M, note: "Low margin, high volume; works best near estates with steady foot traffic." },
  { name: "Neighbourhood mini-mart (duka)", sector: "Retail", lo: 300*K, hi: 1.5*M, note: "Pick a growing estate; credit sales are the usual killer, so keep them tight." },
  { name: "Butchery with cold storage", sector: "Retail", lo: 500*K, hi: 2*M, note: "Reliable daily cash flow; needs health licensing and a reliable supplier." },
  { name: "Agrovet shop", sector: "Retail", lo: 500*K, hi: 2.5*M, note: "Farmers return every season; needs licensing and product knowledge." },
  { name: "Hardware & building materials shop", sector: "Retail", lo: 1.5*M, hi: 6*M, note: "Tied to construction in your area; stock and credit control matter." },
  { name: "Pharmacy (PPB-licensed)", sector: "Health", lo: 2*M, hi: 8*M, note: "Needs a registered pharmacist and licensing; strong repeat demand." },
  { name: "Mid-size supermarket", sector: "Retail", lo: 6*M, hi: 25*M, note: "Thin margins, big working capital; only with a strong location." },
  // Food
  { name: "Home baking & catering", sector: "Food", lo: 30*K, hi: 250*K, note: "Grow through office and event orders; keep to a tight menu." },
  { name: "Chips / chicken kiosk", sector: "Food", lo: 250*K, hi: 1*M, note: "Busy-road or campus location is everything." },
  { name: "Cloud (ghost) kitchen for delivery apps", sector: "Food", lo: 800*K, hi: 3*M, note: "No dining space needed; margins depend on app commissions." },
  { name: "Commercial bakery with distribution", sector: "Manufacturing", lo: 1.5*M, hi: 6*M, note: "Lock in shop and school supply contracts before scaling the oven." },
  // Agriculture
  { name: "Mushroom or beekeeping unit", sector: "Agri", lo: 100*K, hi: 400*K, note: "Cheap to start; the work is finding steady buyers." },
  { name: "Kienyeji poultry with hatchery", sector: "Agri", lo: 300*K, hi: 1.5*M, note: "Strong local demand; vaccinate and keep records." },
  { name: "Layer poultry (500–1,000 birds)", sector: "Agri", lo: 600*K, hi: 2.5*M, note: "Egg prices swing with feed costs; sell direct to hotels and shops." },
  { name: "Tilapia ponds or cages", sector: "Agri", lo: 500*K, hi: 3*M, note: "Needs reliable water and a buyer lined up first." },
  { name: "Greenhouse tomatoes / capsicum", sector: "Agri", lo: 700*K, hi: 2.5*M, note: "High yield, but price swings and disease; get agronomy training first." },
  { name: "Dairy unit (improved cattle + milk cooler)", sector: "Agri", lo: 1.2*M, hi: 5*M, note: "Steady monthly milk income through a co-op or processor." },
  { name: "Produce aggregation & delivery to hotels/supermarkets", sector: "Agri", lo: 1.5*M, hi: 6*M, note: "You earn from the middleman margin; contracts come first, trucks second." },
  { name: "Hass avocado orchard (5–10 acres)", sector: "Agri", lo: 1.5*M, hi: 6*M, note: "Long payback (4–5 years) but strong export demand; patient money only." },
  // Services
  { name: "Freelance / consulting practice", sector: "Services", lo: 0, hi: 150*K, note: "Almost no capital: sell your existing skill; keep the budget for tools and marketing." },
  { name: "Bookkeeping & tax-compliance service for SMEs", sector: "Services", lo: 50*K, hi: 300*K, note: "KRA eTIMS, VAT and payroll compliance create steady monthly retainers." },
  { name: "Digital marketing & web agency", sector: "Services", lo: 80*K, hi: 500*K, note: "Win 3–5 retainer clients before hiring." },
  { name: "Phone & laptop repair shop", sector: "Services", lo: 80*K, hi: 400*K, note: "Buy parts from a reliable supplier; warranties build trust." },
  { name: "Salon / barbershop", sector: "Services", lo: 300*K, hi: 1.2*M, note: "Retention depends on skilled staff; rent in a good spot." },
  { name: "Event hire (tents, chairs, PA system)", sector: "Services", lo: 500*K, hi: 2.5*M, note: "Seasonal, but assets pay for themselves in a year or two." },
  { name: "Printing & branding shop", sector: "Services", lo: 300*K, hi: 1.5*M, note: "Corporate and campaign orders; invest in one good machine at a time." },
  { name: "Commercial laundromat", sector: "Services", lo: 1.2*M, hi: 5*M, note: "Great near hostels and apartments; water and power costs matter." },
  // Transport & utilities
  { name: "Car wash & detailing", sector: "Transport", lo: 400*K, hi: 2*M, note: "Use water recycling; location near offices or estates." },
  { name: "Boda boda fleet (5–10 bikes) with GPS", sector: "Transport", lo: 700*K, hi: 2.5*M, note: "Theft and rider-default risk; insure and track every bike." },
  { name: "Staff / school shuttle (14-seater van)", sector: "Transport", lo: 2.5*M, hi: 6*M, note: "Sign the contract before buying the van." },
  { name: "Delivery & logistics (2–4 vehicles)", sector: "Transport", lo: 3*M, hi: 12*M, note: "Anchor with e-commerce or distributor contracts." },
  { name: "Water vending / borehole kiosk", sector: "Utilities", lo: 1*M, hi: 4*M, note: "Needs water permit and testing; location with real shortages." },
  { name: "LPG refill outlet", sector: "Utilities", lo: 700*K, hi: 3*M, note: "EPRA licensing and safety rules apply." },
  { name: "Solar installation & maintenance", sector: "Energy", lo: 800*K, hi: 4*M, note: "Target SMEs and farms; get your technicians certified." },
  // Health & education
  { name: "Daycare / early-childhood centre", sector: "Education", lo: 1*M, hi: 5*M, note: "Licensing and safety first; fill places before adding staff." },
  { name: "Community gym", sector: "Health", lo: 2*M, hi: 8*M, note: "Memberships create recurring cash; equipment is the big spend." },
  { name: "Medical lab or small clinic", sector: "Health", lo: 4*M, hi: 15*M, note: "Licensing and qualified staff required; strong demand." },
  { name: "Private primary school", sector: "Education", lo: 10*M, hi: 40*M, note: "Long build-up and heavy regulation; best with education experience." },
  // Property
  { name: "Furnished short-stay apartments (managed)", sector: "Property", lo: 600*K, hi: 3*M, note: "Start by renting and subletting; own only after occupancy is proven." },
  { name: "Buy, subdivide and sell land", sector: "Property", lo: 3*M, hi: 25*M, note: "Do a title search and survey every time; avoid anything you can't verify." },
  { name: "Student hostel / bedsitter block", sector: "Property", lo: 4*M, hi: 20*M, note: "Close to a campus; occupancy is seasonal but steady." },
  { name: "Rental apartments (8–20 units) on your own plot", sector: "Property", lo: 12*M, hi: 40*M, note: "Slow but sturdy; ensure approvals and a good location." },
  { name: "Guesthouse (10–20 rooms)", sector: "Property", lo: 15*M, hi: 60*M, note: "Occupancy risk; pick a location with year-round demand." }
];

function pickBusinesses(budget, rnd, n = 3) {
  const affordable = BUSINESSES.filter((b) => b.lo <= budget);
  // Ideas that can actually absorb the money (not a tiny shop for a huge budget)
  let pool = affordable.filter((b) => b.hi * 1.5 >= budget);
  if (pool.length < n) pool = [...affordable].sort((a, b) => b.hi - a.hi).slice(0, 8);
  const shuffled = [...pool].sort(() => rnd() - 0.5);
  const out = [], sectors = new Set();
  for (const b of shuffled) if (!sectors.has(b.sector)) { sectors.add(b.sector); out.push(b); if (out.length === n) break; }
  return out;
}

function computeStrategy(income) {
  const i = Number(income) || 0;
  let spend, save, invest, label, tips;
  if (i < 30000) {
    spend = 0.7; save = 0.25; invest = 0.05; label = "Survival Mode";
    tips = ["Prioritize a 1–3 month emergency fund in MMF.","Cut recurring expenses; use public transport; cook at home.","Invest mainly in skills (free/low-cost online courses)."];
  } else if (i < 100000) {
    spend = lerp(0.6, 0.55, (i - 30000) / 70000);
    save = 0.25; invest = 1 - spend - save; label = "Foundation Building";
    tips = ["Build 3–6 months emergency fund in MMF (CIC/Old Mutual).","Start NSE blue-chips via broker (e.g., " + pick(BROKERS) + ").","Consider SACCO with good dividends & loans."];
  } else if (i < 300000) {
    spend = lerp(0.5, 0.48, (i - 100000) / 200000);
    save = 0.2; invest = 1 - spend - save; label = "Growth Mode";
    tips = ["Balance NSE (blue chips + value) and Govt T-Bills/Bonds.","Add small slice to international ETFs for diversification.","Automate monthly investing."];
  } else if (i < 1000000) {
    spend = lerp(0.45, 0.42, (i - 300000) / 700000);
    save = 0.15; invest = 1 - spend - save; label = "Wealth Building";
    tips = ["Increase exposure to growth assets, consider REITs.","Tax-efficient bond ladder; review annually.","Insurance review (health, life, disability)."];
  } else {
    spend = 0.4; save = 0.1; invest = 0.5; label = "Wealth Optimization";
    tips = ["Institutional-style diversification incl. alts.","Estate planning and trust structures.","Consider discretionary portfolio mgmt."];
  }
  return { spend, save, invest, label, tips };
}

const SPEND_WEIGHTS = {
  Housing: 0.3,
  Food: 0.2,
  Transport: 0.15,
  Utilities: 0.1,
  Healthcare: 0.08,
  Entertainment: 0.1,
  Personal: 0.07
};

function savingsPlan(saveAmt, income) {
  const efMonths = income < 100000 ? 3 : 6;
  const efTarget = income * efMonths;
  const efNow = Math.min(saveAmt * 0.6, saveAmt);
  const shortTerm = saveAmt * 0.25;
  const insuranceFund = saveAmt - (efNow + shortTerm);
  return {
    total: saveAmt,
    items: {
      "Emergency Fund (MMF)": efNow,
      "Short-term Goals / Opportunity": shortTerm,
      "Insurance Buffer": insuranceFund
    },
    note: `Aim for ~${efMonths} months of expenses in MMF (e.g., ${pick(MMFS)}). Target: ${fmt(efTarget)}`
  };
}

function investmentPlan(investAmt, income) {
  let weights;
  if (income < 100000) {
    weights = {
      "MMFs": 0.35,
      "NSE Blue Chips": 0.25,
      "SACCO": 0.2,
      "Skills/Upskilling": 0.2
    };
  } else if (income < 300000) {
    weights = {
      "MMFs": 0.25,
      "NSE (Wider)": 0.25,
      "Govt Securities": 0.25,
      "Intl ETFs": 0.15,
      "SACCO": 0.1
    };
  } else {
    weights = {
      "MMFs": 0.15,
      "NSE + REITs": 0.25,
      "Govt Bonds": 0.2,
      "Intl ETFs": 0.2,
      "Real Estate/Alts": 0.2
    };
  }
  const items = {};
  for (const k of Object.keys(weights)) items[k] = investAmt * weights[k];
  const suggestions = [
    `MMF pick: ${pick(MMFS)}.`,
    `Broker: ${pick(BROKERS)}. Dollar-cost average monthly.`,
    `Blue chips to start: ${pick(NSE_BLUECHIPS)}, ${pick(NSE_BLUECHIPS)}.`,
    `Consider ${pick(GOV_SECURITIES)} for capital preservation.`,
    `REIT idea: ${pick(REITS)}.`,
    `Intl ETF via offshore broker: ${pick(INT_ETFS)}.`
  ];
  return { total: investAmt, items, suggestions };
}

// ---------- Windfall planner (needs-first waterfall) ----------
const WF_PROFILES = {
  conservative: { label: "Conservative", mix: { mmf: 0.25, govt: 0.40, sacco: 0.10, equity: 0.15, intl: 0.05, realestate: 0, business: 0.05 } },
  balanced:     { label: "Balanced",     mix: { mmf: 0.10, govt: 0.25, sacco: 0.10, equity: 0.25, intl: 0.12, realestate: 0.08, business: 0.10 } },
  growth:       { label: "Growth",       mix: { mmf: 0.05, govt: 0.15, sacco: 0.05, equity: 0.28, intl: 0.20, realestate: 0.12, business: 0.15 } }
};
const WF_LABELS = {
  mmf: "MMFs", govt: "Govt Bonds / T-Bills", sacco: "SACCO (deposits & shares)", equity: "NSE + REITs",
  intl: "Intl ETFs", realestate: "Real Estate/Alts", business: "Business Ventures"
};
// Smallest sensible ticket per asset; anything below is folded into a simpler bucket.
const WF_MIN = [["realestate", 1000000, "equity"], ["business", 50000, "mmf"], ["intl", 50000, "equity"], ["govt", 50000, "mmf"], ["equity", 20000, "mmf"]];

const seededRng = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const seededPick = (arr, rnd, n = 1) => {
  const pool = [...arr], out = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  return out;
};

function windfallAllocation(amount, opts = {}) {
  const A = Math.max(0, Math.round(Number(amount) || 0));
  const assumedExpenses = !(Number(opts.expenses) > 0);
  const exp = assumedExpenses ? 80000 : Number(opts.expenses);
  const debtIn = Math.max(0, Number(opts.debt) || 0);
  const efHave = Math.max(0, Number(opts.efMonths) || 0) * exp;
  const profileKey = WF_PROFILES[opts.profile] ? opts.profile : "balanced";
  const rnd = seededRng(A || 1);

  let rem = A;
  const take = (want) => { const x = Math.max(0, Math.min(want, rem)); rem -= x; return x; };

  // 1) Kill expensive debt (mobile loans / cards cost far more than any investment returns)
  const debtPaid = take(debtIn);
  // 2) Guilt-free spending: 10% of the first KSh 5M, 5% beyond (keeps the plan livable, scales sanely)
  const base = A - debtPaid;
  const enjoy = take(Math.min(base, 5000000) * 0.10 + Math.max(0, base - 5000000) * 0.05);
  // 3) Safety net: first 3 months -> protection (a year of premiums) -> remaining months up to 6
  const efTarget = exp * 6;
  const efGap = Math.max(0, efTarget - efHave);
  const ef1 = take(Math.min(efGap, exp * 3));
  const protection = take(exp * 2);
  const ef2 = take(efGap - Math.min(efGap, exp * 3));
  const efAmt = ef1 + ef2;
  // 4) Short-term goals / opportunity fund, capped so it never becomes a lazy cash pile
  const opportunity = take(Math.min(rem * 0.15, exp * 4));
  // 5) Everything left is investable, split by risk profile
  const investable = rem; rem = 0;

  const w = { ...WF_PROFILES[profileKey].mix };
  const inv = {};
  for (const k of Object.keys(w)) inv[k] = investable * w[k];
  for (const [k, min, into] of WF_MIN) if (inv[k] > 0 && inv[k] < min) { inv[into] += inv[k]; inv[k] = 0; }
  if (inv.sacco > 1000000) { inv.govt += inv.sacco - 1000000; inv.sacco = 1000000; } // SACCO deposits: useful, but capped
  if (investable < 100000) { // tiny pot: keep it simple, liquid and cheap
    const s = investable; inv.mmf = s * 0.6; inv.sacco = s * 0.4;
    for (const k of Object.keys(inv)) if (k !== "mmf" && k !== "sacco") inv[k] = 0;
  }

  const broker = seededPick(BROKERS, rnd)[0];
  const hints = {
    mmf: `Liquid parking spot (${seededPick(MMFS, rnd)[0]}). Also holds money until bigger deals are ready.`,
    govt: `Ladder ${GOV_SECURITIES.join(" & ")} to match goal dates.`,
    sacco: `Deposits earn dividends and unlock cheap loans (e.g., ${seededPick(SACCOs, rnd)[0]}).`,
    equity: `Stagger in over ~6 months (${fmt(inv.equity / 6)}/mo) via ${broker}: ${seededPick(NSE_BLUECHIPS, rnd, 2).join(", ")}; ${seededPick(REITS, rnd)[0]}.`,
    intl: `Stagger over 6–12 months (${fmt(inv.intl / 9)}/mo): ${seededPick(INT_ETFS, rnd)[0]}.`,
    realestate: "Only for a vetted deal (title search + lawyer). Park in MMF until you find one.",
    business: "Hold in MMF until the plan is validated; release in tranches, never all at once."
  };

  // Business ideas matched to the budget (real capital ranges, one per sector)
  const bizBudget = inv.business;
  const picks = bizBudget >= 50000 ? pickBusinesses(bizBudget, rnd, 3) : [];

  const groups = {
    debt: { label: "Clear debt", total: debtPaid, items: debtPaid ? { "High-interest debt payoff": debtPaid } : {}, note: debtPaid < debtIn ? `Still ${fmt(debtIn - debtPaid)} owing — attack it from income next.` : "Debt-free on the expensive stuff." },
    safety: { label: "Safety net", total: efAmt + opportunity, items: { "Emergency Fund (MMF)": efAmt, "Short-term Goals / Opportunity": opportunity }, note: `Target ${fmt(efTarget)} (6 months × ${fmt(exp)}).${efHave ? ` You already have ${fmt(efHave)}.` : ""} ${efGap > efAmt ? `Still ${fmt(efGap - efAmt)} short — fill it before investing.` : "Fully funded."}` },
    protection: { label: "Protection", total: protection, items: { "Medical Cover (prepay a year)": protection * 0.5, "Life & Income Protection": protection * 0.3, "SHA / NSSF Arrears & Top-up": protection * 0.2 }, note: "Sized to ~12 months of premiums, not a blank cheque. Confirm SHA contributions are current." },
    enjoy: { label: "Enjoy", total: enjoy, items: { "Home/Household Upgrade": enjoy * 0.35, "Lifestyle & Experiences": enjoy * 0.30, "Education & Skills": enjoy * 0.20, "Gifts/Charity": enjoy * 0.15 }, note: "Guilt-free, then done. 10% of the first KSh 5M, 5% after." },
    invest: { label: "Invest", total: investable, items: Object.fromEntries(Object.keys(WF_LABELS).filter((k) => inv[k] > 0).map((k) => [WF_LABELS[k], inv[k]])), hints: Object.fromEntries(Object.keys(WF_LABELS).filter((k) => inv[k] > 0).map((k) => [WF_LABELS[k], hints[k]])) }
  };

  // Round every line to the nearest KSh 100 and push the residual into the largest line so totals tie out exactly.
  const lines = [];
  for (const g of Object.values(groups)) for (const k of Object.keys(g.items)) lines.push({ g, k });
  let sum = 0;
  for (const { g, k } of lines) { g.items[k] = Math.round(g.items[k] / 100) * 100; sum += g.items[k]; }
  if (lines.length) {
    const big = lines.reduce((m, l) => (l.g.items[l.k] > m.g.items[m.k] ? l : m));
    big.g.items[big.k] += A - sum;
  }
  for (const g of Object.values(groups)) g.total = Object.values(g.items).reduce((a, b) => a + b, 0);

  const stage = debtPaid < debtIn ? "Debt first" : efGap > efAmt ? "Build the safety net" : investable > 0 ? "Safety net full — put the rest to work" : "All allocated";
  return { A, exp, assumedExpenses, profileKey, stage, groups, business: { budget: groups.invest.items[WF_LABELS.business] || 0, picks } };
}

const WF_COLORS = { debt: "#a78bfa", safety: "#60a5fa", protection: "#fbbf24", enjoy: "#f87171", invest: "#34d399" };

const pieOptions = { plugins: { legend: { position: "bottom" } }, maintainAspectRatio: false };
const barOptions = {
  responsive: true,
  plugins: { legend: { display: false } },
  scales: { y: { ticks: { callback: (v) => "KSh " + Number(v).toLocaleString("en-KE") } } }
};

export default function App() {
  const [income, setIncome] = useState("");
  const [windfall, setWindfall] = useState("");
  const strategy = useMemo(() => computeStrategy(income), [income]);
  const [wfExpenses, setWfExpenses] = useState("");
  const [wfDebt, setWfDebt] = useState("");
  const [wfEfMonths, setWfEfMonths] = useState("");
  const [wfProfile, setWfProfile] = useState("balanced");
  const allocation = useMemo(
    () => windfallAllocation(windfall, { expenses: wfExpenses, debt: wfDebt, efMonths: wfEfMonths, profile: wfProfile }),
    [windfall, wfExpenses, wfDebt, wfEfMonths, wfProfile]
  );
  const wfGroups = Object.entries(allocation.groups).filter(([, g]) => g.total > 0);
  const spendAmt = income * strategy.spend;
  const saveAmt = income * strategy.save;
  const investAmt = income * strategy.invest;
  const spendSplit = {};
  for (const [cat, w] of Object.entries(SPEND_WEIGHTS)) spendSplit[cat] = spendAmt * w;
  const savingSplit = savingsPlan(saveAmt, income);
  const investSplit = investmentPlan(investAmt, income);
  return (
    <div className="min-h-screen bg-gray-50 p-6 space-y-8">
      <h1 className="text-3xl font-bold text-center mb-6">Smart Finance Kenya</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow p-6">
          <div className="flex items-center gap-2 mb-4"><Calculator /><span className="font-semibold">Income Strategy</span></div>
          <input type="number" placeholder="Monthly income (KES)" value={income} onChange={(e) => setIncome(e.target.value)} className="w-full border rounded p-2 mb-4"/>
          {income > 0 && <>
            <p className="mb-2 font-medium">Mode: {strategy.label}</p>
            <div className="h-56"><Pie data={{labels:["Spending","Saving","Investing"],datasets:[{data:[spendAmt,saveAmt,investAmt],backgroundColor:["#f87171","#60a5fa","#34d399"]}]}} options={pieOptions}/></div>
            <ul className="mt-4 space-y-2 list-disc list-inside text-sm">{strategy.tips.map((tip,i)=><li key={i}>{tip}</li>)}</ul>
          </>}
        </div>
        <div className="bg-white rounded-2xl shadow p-6">
          <div className="flex items-center gap-2 mb-4"><Wallet /><span className="font-semibold">Spending Breakdown</span></div>
          {income > 0 && <Bar data={{labels:Object.keys(spendSplit),datasets:[{data:Object.values(spendSplit),backgroundColor:"#f87171"}]}} options={barOptions}/>}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4 text-sm">
            {Object.entries(spendSplit).map(([k,v])=> (
              <div key={k} className="bg-gray-50 rounded p-3">
                <div className="text-gray-500">{k}</div>
                <div className="font-semibold">{fmt(v)}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow p-6">
          <div className="flex items-center gap-2 mb-4"><PiggyBank /><span className="font-semibold">Savings Plan</span></div>
          {income > 0 && <>
            <div className="h-56"><Pie data={{labels:Object.keys(savingSplit.items),datasets:[{data:Object.values(savingSplit.items),backgroundColor:["#60a5fa","#34d399","#fbbf24"]}]}} options={pieOptions}/></div>
            <p className="mt-2 text-sm">{savingSplit.note}</p>
          </>}
        </div>
        <div className="bg-white rounded-2xl shadow p-6">
          <div className="flex items-center gap-2 mb-4"><TrendingUp /><span className="font-semibold">Investment Plan</span></div>
          {income > 0 && <>
            <Bar data={{labels:Object.keys(investSplit.items),datasets:[{data:Object.values(investSplit.items),backgroundColor:"#34d399"}]}} options={barOptions}/>
            <ul className="mt-4 space-y-1 list-disc list-inside text-sm">{investSplit.suggestions.map((s,i)=><li key={i}>{s}</li>)}</ul>
          </>}
        </div>
      </div>
      <div className="bg-white rounded-2xl shadow p-6">
        <div className="flex items-center gap-2 mb-4"><Gift /><span className="font-semibold">Windfall Planner</span></div>
        <div className="grid md:grid-cols-4 gap-3 mb-3">
          <input type="number" placeholder="Windfall (KES)" value={windfall} onChange={(e) => setWindfall(e.target.value)} className="w-full border rounded p-2"/>
          <input type="number" placeholder="Monthly expenses (optional)" value={wfExpenses} onChange={(e) => setWfExpenses(e.target.value)} className="w-full border rounded p-2"/>
          <input type="number" placeholder="High-interest debt (optional)" value={wfDebt} onChange={(e) => setWfDebt(e.target.value)} className="w-full border rounded p-2"/>
          <input type="number" placeholder="Emergency months saved (optional)" value={wfEfMonths} onChange={(e) => setWfEfMonths(e.target.value)} className="w-full border rounded p-2"/>
        </div>
        <div className="flex gap-2 mb-4 text-sm">
          {Object.entries(WF_PROFILES).map(([k, p]) => (
            <button key={k} onClick={() => setWfProfile(k)} className={"px-3 py-1 rounded-full border " + (wfProfile === k ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-700")}>{p.label}</button>
          ))}
        </div>
        {windfall > 0 && <>
          <p className="text-sm mb-1 font-medium">Stage: {allocation.stage}</p>
          {allocation.assumedExpenses && <p className="text-xs text-gray-500 mb-3">No expenses entered — assuming {fmt(allocation.exp)}/month. Add yours for a sharper plan.</p>}
          <div className="grid md:grid-cols-2 gap-6 mt-2">
            <div className="h-56"><Pie data={{labels:wfGroups.map(([,g])=>g.label),datasets:[{data:wfGroups.map(([,g])=>g.total),backgroundColor:wfGroups.map(([k])=>WF_COLORS[k])}]}} options={pieOptions}/></div>
            <ol className="text-sm space-y-2 self-center">
              {wfGroups.map(([k, g], i) => (
                <li key={k} className="flex justify-between gap-3"><span><span className="text-gray-400 mr-2">{i + 1}.</span>{g.label}</span><span className="font-semibold">{fmt(g.total)} <span className="text-gray-400 font-normal">({Math.round((g.total / allocation.A) * 100)}%)</span></span></li>
              ))}
            </ol>
          </div>
          <div className="grid md:grid-cols-2 gap-3 mt-6 text-sm">
            {wfGroups.map(([k, g]) => (
              <div key={k} className="bg-gray-50 rounded p-3">
                <div className="font-medium mb-1">{g.label}</div>
                {Object.entries(g.items).filter(([, v]) => v > 0).map(([name, v]) => (
                  <div key={name} className="mb-1">
                    <div className="flex justify-between"><span>{name}</span><span className="font-semibold">{fmt(v)}</span></div>
                    {g.hints && g.hints[name] && <div className="text-xs text-gray-500">{g.hints[name]}</div>}
                  </div>
                ))}
                {g.note && <div className="text-xs mt-1 text-gray-500">{g.note}</div>}
                {k === "invest" && allocation.business.picks.length > 0 && <div className="mt-2"><div className="text-xs font-medium">Business ideas (~{fmt(allocation.business.budget)})</div><ul className="space-y-1 text-xs text-gray-600">{allocation.business.picks.map((b,i)=><li key={i}><span className="font-medium text-gray-800">{b.name}</span> <span className="text-gray-400">· ~{fmt(b.lo)}–{fmt(b.hi)}</span><div>{b.note}</div></li>)}</ul><div className="text-xs text-gray-500 mt-1">Fund a pilot (~25%) first; release the rest after 3–6 months of real numbers. Ranges are rough estimates.</div></div>}
              </div>
            ))}
          </div>
        </>}
      </div>
    </div>
  );
}