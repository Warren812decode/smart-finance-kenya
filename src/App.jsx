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

const BUSINESS_IDEAS = {
  ultraLow: [
    "Mitumba (Second-Hand Clothing) Sales",
    "Freelance Writing or Content Creation",
    "Social Media Management for Local Businesses",
    "Handmade Jewelry Crafting",
    "Tutoring Services",
    "Online Reselling",
    "Graphic Design Freelance",
    "Street Food Snacks",
    "Language Translation Services",
    "Virtual Assistance",
    "Fitness Coaching Online",
    "Blogging on Kenyan Topics",
    "Resume Writing Service",
    "Podcast Production",
    "Affiliate Marketing Online",
    "E-book Authoring on Local Recipes",
    "Cooking Classes Online",
    "Freelance Video Editing",
    "Language Tutoring for Tourists",
    "Home-Based Laundry Pickup",
    "Online Survey Filling Service",
    "Digital Art Sales",
    "Freelance Transcription",
    "Freelance Proofreading",
    "Online Music Streaming Promotion",
    "Small-Scale Beadwork",
    "Recipe Blog Monetization",
    "Freelance Data Entry",
    "Custom Poem Writing",
    "Freelance Voiceover Work",
    "Custom Phone Case Design",
    "Freelance Bookkeeping",
    "Virtual Tour Guiding"
  ],
  low: [
    "Home-Based Baking",
    "Perfume Refilling Service",
    "Cereals Retail Kiosk",
    "Mobile Phone Repair",
    "Vegetable Vending Cart",
    "Shoe Shining and Repair",
    "Event Photography",
    "Herbal Tea Blending",
    "Bicycle Repair Shop",
    "Manicure/Pedicure Home Service",
    "Fruit Juice Vending",
    "Tailoring Alterations",
    "Pet Sitting/Walking",
    "Home Cleaning Services",
    "Beekeeping in Rural Areas",
    "Carpet Cleaning Mobile Service",
    "Scrap Metal Collection",
    "Candle Making",
    "Bicycle Delivery Service",
    "Herb Gardening for Sale",
    "Mobile Barber Service",
    "Soap Making Workshop",
    "Window Cleaning for Homes",
    "Pest Control DIY Kits",
    "Music Lessons",
    "Lawn Mowing Service",
    "Handyman Odd Jobs",
    "Yoga Instructor Home Classes",
    "Recycling Collection Point",
    "Custom T-shirt Printing",
    "Bike Rental in Tourist Spots",
    "Plant Nursery Small-Scale",
    "SEO Consulting for Small Sites",
    "Street Art Sales",
    "Dog Training Service",
    "Budget Event Planning",
    "Mobile Charging Station",
    "Nut Butter Production",
    "Composting Business",
    "Custom Sticker Making",
    "Fishing Bait Sales",
    "Spice Blending and Packaging",
    "Bike Tour Guide",
    "Repairing Household Appliances",
    "Small Livestock Brokering",
    "Meditation Coaching",
    "Used Book Resale",
    "Home Gardening Consulting",
    "Custom Keychain Making",
    "Solar Lamp Assembly",
    "Personal Shopping Service",
    "Wall Art Decals",
    "Bamboo Product Crafting",
    "Budget Travel Planning",
    "Hand-Washing Car Detailing",
    "Toy Repair Service",
    "Natural Hair Product Mixing",
    "Park Fitness Bootcamps",
    "Used Electronics Flip",
    "Rainwater Harvesting Kits",
    "Local News Newsletter",
    "Basket Weaving",
    "Mobile Library Service",
    "Herbal Remedy Sales",
    "Pottery Making",
    "Small Fish Pond Consulting",
    "Eco-Bag Sewing"
  ],
  moderate: [
    "Home-Based Baking",
    "Perfume Refilling Service",
    "Cereals Retail Kiosk",
    "Mobile Phone Repair",
    "Vegetable Vending Cart",
    "Shoe Shining and Repair",
    "Event Photography",
    "Herbal Tea Blending",
    "Bicycle Repair Shop",
    "Manicure/Pedicure Home Service",
    "Fruit Juice Vending",
    "Tailoring Alterations",
    "Pet Sitting/Walking",
    "Home Cleaning Services",
    "Beekeeping in Rural Areas",
    "Carpet Cleaning Mobile Service",
    "Scrap Metal Collection",
    "Candle Making",
    "Bicycle Delivery Service",
    "Herb Gardening for Sale",
    "Mobile Barber Service",
    "Soap Making Workshop",
    "Window Cleaning for Homes",
    "Pest Control DIY Kits",
    "Music Lessons",
    "Lawn Mowing Service",
    "Handyman Odd Jobs",
    "Yoga Instructor Home Classes",
    "Recycling Collection Point",
    "Custom T-shirt Printing",
    "Bike Rental in Tourist Spots",
    "Plant Nursery Small-Scale",
    "SEO Consulting for Small Sites",
    "Street Art Sales",
    "Dog Training Service",
    "Budget Event Planning",
    "Mobile Charging Station",
    "Nut Butter Production",
    "Composting Business",
    "Custom Sticker Making",
    "Fishing Bait Sales",
    "Spice Blending and Packaging",
    "Bike Tour Guide",
    "Repairing Household Appliances",
    "Small Livestock Brokering",
    "Meditation Coaching",
    "Used Book Resale",
    "Home Gardening Consulting",
    "Custom Keychain Making",
    "Solar Lamp Assembly",
    "Personal Shopping Service",
    "Wall Art Decals",
    "Bamboo Product Crafting",
    "Budget Travel Planning",
    "Hand-Washing Car Detailing",
    "Toy Repair Service",
    "Natural Hair Product Mixing",
    "Park Fitness Bootcamps",
    "Used Electronics Flip",
    "Rainwater Harvesting Kits",
    "Local News Newsletter",
    "Basket Weaving",
    "Mobile Library Service",
    "Herbal Remedy Sales",
    "Pottery Making",
    "Small Fish Pond Consulting",
    "Eco-Bag Sewing"
  ],
  midRange: [
    "Large-Scale Poultry Farm",
    "Transport Logistics Firm",
    "Citrus Orchard Farm",
    "Gym Chain",
    "Hospital or Clinic",
    "Furniture Manufacturing Factory",
    "Catfish Farming Large",
    "Chilli Farm Export",
    "Elderberry Farm",
    "Egg Farming Commercial",
    "Food Delivery App",
    "Daycare Chain",
    "Gym with Spa",
    "Urban Farm Cooperative",
    "Solar Installation Company",
    "Health Clinic Network",
    "Aquaculture Farm",
    "Catfish Export Farm",
    "Spice Farm Large",
    "Berry Farm Commercial",
    "Vet Clinic Chain",
    "Delivery Logistics Company",
    "Fitness Chain Gyms",
    "Farm Cooperative Large",
    "Solar Farm Installation",
    "Clinic Health Network",
    "Farm Aquaculture",
    "Farm Catfish Export",
    "Farm Spice Large",
    "Farm Berry Commercial",
    "Chain Vet Clinic",
    "Company Delivery Logistics",
    "Chain Fitness Gyms",
    "Cooperative Farm Large",
    "Installation Solar Farm",
    "Network Clinic Health",
    "Export Catfish Farm",
    "Large Spice Farm",
    "Commercial Berry Farm",
    "Clinic Vet Chain",
    "Logistics Delivery Company",
    "Gyms Fitness Chain",
    "Large Farm Cooperative",
    "Farm Solar Installation"
  ],
  high: [
    "Large-Scale Poultry Farm",
    "Supermarket Chain Small",
    "Hotel or Guesthouse",
    "Manufacturing",
    "Transport Logistics Firm",
    "Private School",
    "Citrus Orchard Farm",
    "E-commerce Platform Development",
    "Gym Chain",
    "Real Estate Development",
    "Dairy Processing Plant",
    "Tour Company with Fleet",
    "Hospital or Clinic",
    "Furniture Manufacturing Factory",
    "Renewable Energy Firm",
    "Brewery for Beer",
    "Clothing Manufacturing",
    "Fish Export Business",
    "IT Company",
    "Landscaping Company Large",
    "Event Venue Hall",
    "Crowdfunding Platform",
    "Consulting Firm",
    "Payment App Development",
    "Online Advertising Agency",
    "Web Design Firm",
    "Catfish Farming Large",
    "Educational Toy Store Chain",
    "Chilli Farm Export",
    "Chocolate Production Plant",
    "Elderberry Farm",
    "Egg Farming Commercial",
    "Repair Shop Chain",
    "Cosmetics Manufacturing",
    "Clothing Boutique Chain",
    "Chemist Chain",
    "Beauty Salon Franchise",
    "Cyber Cafe Chain",
    "Event Management Company",
    "Mobile Money Network",
    "Artisanal Craft Factory",
    "Back-to-School Supply Warehouse",
    "Pet Care Hospital",
    "Bakery Chain",
    "Food Delivery App",
    "Event Photography Studio Large",
    "Airbnb Property Management",
    "Grocery Supermarket",
    "Jua Kali Factory",
    "Catering Company Large",
    "Boda Boda Fleet Rental",
    "Daycare Chain",
    "Fashion Design House",
    "Gym with Spa",
    "Handyman Franchise",
    "Urban Farm Cooperative",
    "Digital Marketing Firm Large",
    "Cleaning Company Commercial",
    "Pet Services Chain",
    "Solar Installation Company",
    "Waste Recycling Factory",
    "Music School Chain",
    "Thrift Store Chain",
    "Food Truck Fleet",
    "Yoga Center Network",
    "Safari Lodge",
    "Butchery Chain",
    "Wines Distillery",
    "Photography Agency",
    "Hotel Chain Small",
    "Auto Garage Large",
    "Language Academy",
    "Bicycle Factory",
    "Health Clinic Network",
    "Plumbing Company Large",
    "Dance Academy",
    "Honey Export Business",
    "Car Dealership Small",
    "Baking Factory",
    "Waste to Energy Plant",
    "Music Label",
    "Fashion Export House",
    "Food Processing Factory",
    "Wellness Resort",
    "Appliance Store Chain",
    "Tour Bus Company",
    "Meat Export Plant",
    "IT Training Center",
    "Land Development Firm",
    "Brewery Large",
    "Clothing Brand Factory",
    "Aquaculture Farm",
    "Software Development Company",
    "Park Landscaping Firm",
    "Wedding Venue Complex",
    "Investment Platform",
    "Business Consulting Group",
    "Mobile Wallet App",
    "Ad Agency Full-Service",
    "Website Agency Large",
    "Catfish Export Farm",
    "Toy Manufacturing",
    "Spice Farm Large",
    "Cocoa Plantation",
    "Berry Farm Commercial",
    "Egg Production Plant",
    "Auto Repair Chain",
    "Cosmetics Brand Factory",
    "Fashion Chain Stores",
    "Pharmacy Chain",
    "Salon Franchise Network",
    "Internet Provider Small",
    "Event Company Large",
    "Fintech Money Service",
    "Craft Export Factory",
    "School Supply Distributor",
    "Vet Clinic Chain",
    "Bakery Franchise",
    "Delivery Logistics Company",
    "Photo Studio Chain",
    "Property Rental Agency",
    "Supermarket Franchise",
    "Metal Factory",
    "Catering Industrial",
    "Motorcycle Fleet",
    "Childcare Network",
    "Design House Fashion",
    "Fitness Chain Gyms",
    "Repair Franchise Handyman",
    "Farm Cooperative Large",
    "Marketing Agency Digital",
    "Cleaning Commercial Firm",
    "Pet Chain Stores",
    "Solar Farm Installation",
    "Recycling Plant Large",
    "Music Academy Network",
    "Thrift Chain Stores",
    "Food Truck Chain",
    "Yoga Franchise",
    "Luxury Safari Lodge",
    "Butchery Processing Plant",
    "Distillery Wines",
    "Media Photography Agency",
    "Boutique Hotel Chain",
    "Garage Auto Network",
    "Academy Language",
    "Bike Assembly Factory",
    "Clinic Health Network",
    "Plumbing Firm Large",
    "Academy Dance",
    "Honey Processing Factory",
    "Dealership Car",
    "Factory Baking",
    "Energy Waste Plant",
    "Label Music",
    "House Fashion Export",
    "Factory Food Processing",
    "Resort Wellness",
    "Chain Appliance Store",
    "Company Tour Bus",
    "Plant Meat Export",
    "Center IT Training",
    "Development Land Firm",
    "Large Brewery",
    "Factory Clothing Brand",
    "Farm Aquaculture",
    "Company Software",
    "Firm Park Landscaping",
    "Complex Wedding Venue",
    "Platform Investment",
    "Group Business Consulting",
    "App Mobile Wallet",
    "Agency Ad Full",
    "Agency Website Large",
    "Farm Catfish Export",
    "Manufacturing Toy",
    "Farm Spice Large",
    "Plantation Cocoa",
    "Farm Berry Commercial",
    "Plant Egg Production",
    "Chain Auto Repair",
    "Factory Cosmetics Brand",
    "Stores Fashion Chain",
    "Chain Pharmacy",
    "Network Salon Franchise",
    "Provider Internet Small",
    "Company Event Large",
    "Service Fintech Money",
    "Factory Craft Export",
    "Distributor School Supply",
    "Chain Vet Clinic",
    "Franchise Bakery",
    "Company Delivery Logistics",
    "Chain Photo Studio",
    "Agency Property Rental",
    "Franchise Supermarket",
    "Factory Metal",
    "Industrial Catering",
    "Fleet Motorcycle",
    "Network Childcare",
    "House Design Fashion",
    "Chain Fitness Gyms",
    "Franchise Repair Handyman",
    "Cooperative Farm Large",
    "Agency Marketing Digital",
    "Firm Cleaning Commercial",
    "Chain Pet Stores",
    "Installation Solar Farm",
    "Plant Recycling Large",
    "Network Music Academy",
    "Stores Thrift Chain",
    "Chain Food Truck",
    "Franchise Yoga",
    "Lodge Luxury Safari",
    "Plant Butchery Processing",
    "Agency Media Photography",
    "Chain Boutique Hotel",
    "Network Garage Auto",
    "Factory Bike Assembly",
    "Network Clinic Health",
    "Firm Plumbing Large",
    "Factory Honey Processing",
    "Car Dealership",
    "Plant Energy Waste",
    "Export Fashion House",
    "Processing Food Factory",
    "Store Appliance Chain",
    "Bus Tour Company",
    "Export Meat Plant",
    "Training IT Center",
    "Development Land Firm",
    "Brand Clothing Factory",
    "Software Company",
    "Landscaping Park Firm",
    "Venue Wedding Complex",
    "Fintech Investment Platform",
    "Consulting Business Group",
    "Wallet Mobile App",
    "Full Ad Agency",
    "Large Website Agency",
    "Export Catfish Farm",
    "Large Spice Farm",
    "Commercial Berry Farm",
    "Production Egg Plant",
    "Repair Auto Chain",
    "Brand Cosmetics Factory",
    "Chain Fashion Stores",
    "Franchise Salon Network",
    "Small Internet Provider",
    "Large Event Company",
    "Money Fintech Service",
    "Export Craft Factory",
    "Supply School Distributor",
    "Clinic Vet Chain",
    "Logistics Delivery Company",
    "Studio Photo Chain",
    "Rental Property Agency",
    "Gyms Fitness Chain",
    "Handyman Repair Franchise",
    "Large Farm Cooperative",
    "Digital Marketing Agency",
    "Commercial Cleaning Firm",
    "Stores Pet Chain",
    "Farm Solar Installation",
    "Large Recycling Plant",
    "Academy Music Network",
    "Chain Thrift Stores",
    "Truck Food Chain",
    "Safari Luxury Lodge",
    "Processing Butchery Plant",
    "Photography Media Agency",
    "Hotel Boutique Chain",
    "Auto Garage Network",
    "Assembly Bike Factory",
    "Large Plumbing Firm",
    "Processing Honey Factory"
  ]
};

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

function windfallAllocation(amount) {
  const A = Number(amount) || 0;
  const t = clamp((A - 50000) / 450000, 0, 1);
  const base = {
    security: lerp(0.12, 0.08, t),
    savings: lerp(0.28, 0.18, t),
    investments: lerp(0.4, 0.55, t),
  };
  // Calculate initial spending and ensure all funds are allocated
  let totalAllocated = base.security + base.savings + base.investments;
  base.spending = clamp(1 - totalAllocated, 0.12, 0.25); // Minimum 12%, max 25%
  totalAllocated += base.spending;
  // Adjust investments to use any remaining amount to ensure 100% allocation
  base.investments = 1 - (base.security + base.savings + base.spending);

  const S = {
    security: A * base.security,
    savings: A * base.savings,
    investments: A * base.investments,
    spending: A * base.spending
  };

  const security = {
    total: S.security,
    items: {
      "Health Insurance Top-up": S.security * 0.6,
      "NHIF/NSSF Boost": S.security * 0.3,
      "Risk Cover (Life/Disability)": S.security * 0.1
    },
    note: "Ensure NHIF current; review private medical, life & income protection."
  };
  const savings = savingsPlan(S.savings, 80000);
  const bizWeight = lerp(0.1, 0.3, t);
  const bizBudget = S.investments * bizWeight;
  const coreInvestAmt = S.investments * (1 - bizWeight);
  const invest = investmentPlan(coreInvestAmt, 300000);
  invest.items["Business Ventures"] = bizBudget;
  let pool = BUSINESS_IDEAS.ultraLow;
  if (bizBudget >= 1000000) pool = BUSINESS_IDEAS.high;
  else if (bizBudget >= 200000) pool = BUSINESS_IDEAS.midRange.length ? BUSINESS_IDEAS.midRange : BUSINESS_IDEAS.high;
  else if (bizBudget >= 50000) pool = BUSINESS_IDEAS.moderate.length ? BUSINESS_IDEAS.moderate : BUSINESS_IDEAS.low;
  else if (bizBudget >= 10000) pool = BUSINESS_IDEAS.low;
  const set = new Set();
  while (set.size < Math.min(3, pool.length)) set.add(pick(pool));
  const spendingItems = {
    "Home/Household Upgrade": S.spending * 0.4,
    "Education & Skills": S.spending * 0.25,
    "Lifestyle & Experiences": S.spending * 0.2,
    "Gifts/Charity": S.spending * 0.15
  };
  const spending = { total: S.spending, items: spendingItems, note: "Enjoy, but keep it intentional." };
  return {
    totals: S,
    security,
    savings,
    invest: { ...invest, business: { budget: bizBudget, picks: [...set] } },
    spending
  };
}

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
  const allocation = useMemo(() => windfallAllocation(windfall), [windfall]);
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
        <input type="number" placeholder="Windfall (KES)" value={windfall} onChange={(e) => setWindfall(e.target.value)} className="w-full border rounded p-2 mb-4"/>
        {windfall > 0 && <>
          <div className="h-56"><Pie data={{labels:["Security","Savings","Investments","Spending"],datasets:[{data:[allocation.totals.security,allocation.totals.savings,allocation.totals.investments,allocation.totals.spending],backgroundColor:["#fbbf24","#60a5fa","#34d399","#f87171"]}]}} options={pieOptions}/></div>
          <div className="grid md:grid-cols-2 gap-6 mt-6">
            <div>
              <h3 className="font-semibold mb-2">Business Ideas (~{fmt(allocation.invest.business.budget)})</h3>
              <ul className="list-disc list-inside text-sm space-y-1">{allocation.invest.business.picks.map((idea,i)=><li key={i}>{idea}</li>)}</ul>
            </div>
            <div className="grid gap-3 text-sm">
              <div className="bg-gray-50 rounded p-3"><div className="font-medium mb-1">Savings</div>{Object.entries(allocation.savings.items).map(([k,v])=> <div key={k} className="flex justify-between"><span>{k}</span><span className="font-semibold">{fmt(v)}</span></div>)}<div className="text-xs mt-1 text-gray-500">{allocation.savings.note}</div></div>
              <div className="bg-gray-50 rounded p-3"><div className="font-medium mb-1">Security</div>{Object.entries(allocation.security.items).map(([k,v])=> <div key={k} className="flex justify-between"><span>{k}</span><span className="font-semibold">{fmt(v)}</span></div>)}<div className="text-xs mt-1 text-gray-500">{allocation.security.note}</div></div>
              <div className="bg-gray-50 rounded p-3"><div className="font-medium mb-1">Spending</div>{Object.entries(allocation.spending.items).map(([k,v])=> <div key={k} className="flex justify-between"><span>{k}</span><span className="font-semibold">{fmt(v)}</span></div>)}<div className="text-xs mt-1 text-gray-500">{allocation.spending.note}</div></div>
              <div className="bg-gray-50 rounded p-3"><div className="font-medium mb-1">Investments</div>{Object.entries(allocation.invest.items).map(([k,v])=> <div key={k} className="flex justify-between"><span>{k}</span><span className="font-semibold">{fmt(v)}</span></div>)}</div>
            </div>
          </div>
        </>}
      </div>
    </div>
  );
}