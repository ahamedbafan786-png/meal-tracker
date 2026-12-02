import React, { useState, useEffect, useRef, useMemo, useCallback, memo } from "react";
import AIChatbot from "./AIChatbot";
import { LiquidGlassButton } from "./components/ui/liquid-glass-button";
import { InteractiveBackground } from "./components/InteractiveBackground";
import { ActivityRing } from "./components/ActivityRing";
import { ItemRow } from "./components/ItemRow";
import { SearchModal } from "./components/SearchModal";
import { GoalsModal } from "./components/GoalsModal";
import { QuickAddModal } from "./components/QuickAddModal";
import { toast } from "sonner";
import { scaleItem, MealItem } from "./lib/meal-utils";

export interface MealQuantities {
  [itemId: string]: number;
}

export interface DailyMeals {
  [mealType: string]: MealQuantities;
}

export interface MealData {
  [dateStr: string]: DailyMeals;
}

export interface GoalData {
  cal: number;
  pro: number;
}

// baseAmt = reference amount, unit = display unit, cal/pro = per baseAmt
const PERSONAL_ITEMS: MealItem[] = [
  { id: "p_muesli",   name: "High Protein Muesli", cal: 250, pro: 13, baseAmt: 65,  unit: "g"     },
  { id: "p_milk",     name: "Milk",                 cal: 120, pro: 8,  baseAmt: 250, unit: "ml"    },
  { id: "p_banana",   name: "Banana",               cal: 90,  pro: 1,  baseAmt: 1,   unit: "pc"    },
  { id: "p_creatine", name: "Creatine",              cal: 0,   pro: 0,  baseAmt: 5,   unit: "g"     },
  { id: "p_shake",    name: "Protein Shake",         cal: 120, pro: 24, baseAmt: 1,   unit: "scoop" },
  { id: "p_pb",       name: "Peanut Butter",         cal: 95,  pro: 4,  baseAmt: 1,   unit: "tbsp"  },
  { id: "p_peanuts",  name: "Roasted Peanuts",       cal: 170, pro: 8,  baseAmt: 30,  unit: "g"     },
  { id: "p_egg",      name: "Boiled Egg",            cal: 70,  pro: 6,  baseAmt: 1,   unit: "egg"   },
  { id: "p_chana",    name: "Roasted Chana",         cal: 110, pro: 7,  baseAmt: 30,  unit: "g"     },
  { id: "p_curd",     name: "Curd",                  cal: 120, pro: 10, baseAmt: 1,   unit: "cup"   },
  { id: "p_soya",     name: "Soya Chunks (dry)",     cal: 175, pro: 25, baseAmt: 50,  unit: "g"     },
];

const FASTFOOD_ITEMS: MealItem[] = [
  { id:"ff_biryani",       name:"Chicken Biryani",      cal:490, pro:28, baseAmt:1, unit:"plate" },
  { id:"ff_veg_biryani",   name:"Veg Biryani",          cal:380, pro:9,  baseAmt:1, unit:"plate" },
  { id:"ff_cfrice",        name:"Chicken Fried Rice",   cal:430, pro:22, baseAmt:1, unit:"plate" },
  { id:"ff_vfrice",        name:"Veg Fried Rice",       cal:350, pro:8,  baseAmt:1, unit:"plate" },
  { id:"ff_frankie",       name:"Frankie / Kathi Roll", cal:300, pro:10, baseAmt:1, unit:"roll"  },
  { id:"ff_chk_frankie",   name:"Chicken Frankie",      cal:380, pro:22, baseAmt:1, unit:"roll"  },
  { id:"ff_dalpackwan",    name:"Dal Pakwan",            cal:420, pro:12, baseAmt:1, unit:"plate" },
  { id:"ff_sandwich",      name:"Veg Sandwich",         cal:220, pro:7,  baseAmt:1, unit:"pc"    },
  { id:"ff_grilled_sw",    name:"Grilled Sandwich",     cal:280, pro:10, baseAmt:1, unit:"pc"    },
  { id:"ff_chk_sandwich",  name:"Chicken Sandwich",     cal:350, pro:24, baseAmt:1, unit:"pc"    },
  { id:"ff_masala_dosa",   name:"Masala Dosa",          cal:300, pro:6,  baseAmt:1, unit:"pc"    },
  { id:"ff_plain_dosa",    name:"Plain Dosa",           cal:200, pro:4,  baseAmt:1, unit:"pc"    },
  { id:"ff_rava_dosa",     name:"Rava Dosa",            cal:220, pro:5,  baseAmt:1, unit:"pc"    },
  { id:"ff_vada_pav",      name:"Vada Pav",             cal:250, pro:5,  baseAmt:1, unit:"pc"    },
  { id:"ff_pav_bhaji",     name:"Pav Bhaji",            cal:400, pro:9,  baseAmt:1, unit:"plate" },
  { id:"ff_chk_roll",      name:"Chicken Roll",         cal:420, pro:25, baseAmt:1, unit:"roll"  },
  { id:"ff_egg_roll",      name:"Egg Roll",             cal:340, pro:18, baseAmt:1, unit:"roll"  },
  { id:"ff_burger",        name:"Veg Burger",           cal:320, pro:8,  baseAmt:1, unit:"pc"    },
  { id:"ff_chk_burger",    name:"Chicken Burger",       cal:450, pro:28, baseAmt:1, unit:"pc"    },
  { id:"ff_pizza_sl",      name:"Pizza (1 slice)",      cal:270, pro:11, baseAmt:1, unit:"slice" },
  { id:"ff_noodles",       name:"Hakka Noodles",        cal:380, pro:10, baseAmt:1, unit:"plate" },
  { id:"ff_chk_noodles",   name:"Chicken Noodles",      cal:440, pro:24, baseAmt:1, unit:"plate" },
  { id:"ff_manchurian",    name:"Veg Manchurian",       cal:280, pro:6,  baseAmt:1, unit:"plate" },
  { id:"ff_chk_65",        name:"Chicken 65",           cal:350, pro:28, baseAmt:1, unit:"plate" },
  { id:"ff_samosa",        name:"Samosa",               cal:250, pro:4,  baseAmt:1, unit:"pc"    },
  { id:"ff_maggi",         name:"Maggi",                cal:300, pro:7,  baseAmt:1, unit:"plate" },
  { id:"ff_chai",          name:"Chai (cutting)",       cal:50,  pro:2,  baseAmt:1, unit:"cup"   },
  { id:"ff_lassi",         name:"Lassi",                cal:200, pro:7,  baseAmt:1, unit:"glass" },
];

const sv = (cal: number, pro: number) => ({ cal, pro, baseAmt: 1, unit: "svg" });

const MENU: Record<string, Record<string, MealItem[]>> = {
  Monday: {
    Breakfast: [
      { id:"m_b1", name:"Fafdi",         ...sv(150,4) },
      { id:"m_b2", name:"Kadhi",          ...sv(120,3) },
      { id:"m_b3", name:"Sambharo",       ...sv(60,2)  },
      { id:"m_b4", name:"Poha",           ...sv(180,4) },
      { id:"m_b5", name:"Fruit",          ...sv(80,1)  },
      { id:"m_b6", name:"Tea",            ...sv(30,1)  },
      { id:"m_b7", name:"Coffee",         ...sv(30,1)  },
      { id:"m_b8", name:"Milk (glass)",   ...sv(120,8) },
    ],
    Lunch: [
      { id:"m_l1", name:"Malai Kofta",        ...sv(250,8) },
      { id:"m_l2", name:"White Choli",         ...sv(150,8) },
      { id:"m_l3", name:"Rajma / Malai Kofta", ...sv(180,9) },
      { id:"m_l4", name:"Gujarati Dal",        ...sv(120,6) },
      { id:"m_l5", name:"Punjabi Dal",         ...sv(130,7) },
      { id:"m_l6", name:"Chapati", ...sv(90,3) },
      { id:"m_l7", name:"White Rice",          ...sv(200,4) },
      { id:"m_l8", name:"Buttermilk",          ...sv(60,3)  },
      { id:"m_l9", name:"Onion / Lemon",       ...sv(15,0)  },
    ],
    "Hi Tea": [
      { id:"m_t1", name:"Samosa",          ...sv(250,4) },
      { id:"m_t2", name:"Punugulu",        ...sv(200,4) },
      { id:"m_t3", name:"Tea/Coffee/Milk", ...sv(60,2)  },
    ],
    Dinner: [
      { id:"m_d1", name:"Aloo Rasawala",      ...sv(150,3) },
      { id:"m_d2", name:"Masala Khichadi",    ...sv(220,6) },
      { id:"m_d3", name:"Dal Fry",            ...sv(130,7) },
      { id:"m_d4", name:"Chapati",...sv(90,3) },
      { id:"m_d5", name:"Buttermilk",         ...sv(60,3)  },
      { id:"m_d6", name:"Dahi Tikhari",       ...sv(80,4)  },
    ],
  },
  Tuesday: {
    Breakfast: [
      { id:"tu_b1", name:"Mung Puri",       ...sv(200,6) },
      { id:"tu_b2", name:"Masala Puri",     ...sv(220,5) },
      { id:"tu_b3", name:"Cornflakes",      ...sv(150,3) },
      { id:"tu_b4", name:"Tea/Coffee/Milk", ...sv(60,2)  },
    ],
    Lunch: [
      { id:"tu_l1", name:"Seasonal Vegetables",...sv(100,3)  },
      { id:"tu_l2", name:"Chana Masala",         ...sv(180,10) },
      { id:"tu_l3", name:"Aloo Gobi",           ...sv(150,4)  },
      { id:"tu_l4", name:"Gujarati Dal",        ...sv(120,6)  },
      { id:"tu_l5", name:"Punjabi Dal",         ...sv(130,7)  },
      { id:"tu_l6", name:"Roti", ...sv(80,3)  },
      { id:"tu_l7", name:"White Rice",          ...sv(200,4)  },
      { id:"tu_l8", name:"Buttermilk",          ...sv(60,3)   },
      { id:"tu_l9", name:"Onion / Lemon",       ...sv(15,0)   },
    ],
    "Hi Tea": [
      { id:"tu_t1", name:"Puff",           ...sv(200,5) },
      { id:"tu_t2", name:"Tea/Coffee/Milk",...sv(60,2)  },
    ],
    Dinner: [
      { id:"tu_d1", name:"Special Sweet",     ...sv(200,3)  },
      { id:"tu_d2", name:"Paneer Sabji",       ...sv(220,12) },
      { id:"tu_d3", name:"Jeera Rice",         ...sv(200,4)  },
      { id:"tu_d4", name:"Dal Fry",            ...sv(130,7)  },
      { id:"tu_d5", name:"Papad",              ...sv(40,2)   },
      { id:"tu_d6", name:"Roti", ...sv(80,3)  },
      { id:"tu_d7", name:"Buttermilk",         ...sv(60,3)   },
    ],
  },
  Wednesday: {
    Breakfast: [
      { id:"w_b1", name:"Thepla",         ...sv(150,4) },
      { id:"w_b2", name:"Achar Chutney",  ...sv(30,0)  },
      { id:"w_b3", name:"Poha",           ...sv(180,4) },
      { id:"w_b4", name:"Tea/Coffee/Milk",...sv(60,2)  },
    ],
    Lunch: [
      { id:"w_l1", name:"Soya Bean",          ...sv(180,12) },
      { id:"w_l2", name:"Cabbage Mattar",      ...sv(120,5)  },
      { id:"w_l3", name:"Mix Kathod",          ...sv(150,8)  },
      { id:"w_l4", name:"Chapati", ...sv(90,3)  },
      { id:"w_l5", name:"White Rice",          ...sv(200,4)  },
      { id:"w_l6", name:"Buttermilk",          ...sv(60,3)   },
      { id:"w_l7", name:"Lemon / Onion",       ...sv(15,0)   },
    ],
    "Hi Tea": [
      { id:"w_t1", name:"Cutlet Sauce",   ...sv(200,6) },
      { id:"w_t2", name:"Pani Puri",      ...sv(150,3) },
      { id:"w_t3", name:"Tea/Coffee/Milk",...sv(60,2)  },
    ],
    Dinner: [
      { id:"w_d1", name:"Kadi Pakoda",       ...sv(200,6) },
      { id:"w_d2", name:"Dal Makhani",        ...sv(200,9) },
      { id:"w_d3", name:"Fryms",             ...sv(50,1)  },
      { id:"w_d4", name:"Plain Rice",         ...sv(200,4) },
      { id:"w_d5", name:"Roti", ...sv(80,3) },
      { id:"w_d6", name:"Onion",             ...sv(15,0)  },
    ],
  },
  Thursday: {
    Breakfast: [
      { id:"th_b1", name:"Sev Kamni",       ...sv(180,5) },
      { id:"th_b2", name:"Poha And Fruit",  ...sv(200,4) },
      { id:"th_b3", name:"Tea/Coffee/Milk", ...sv(60,2)  },
    ],
    Lunch: [
      { id:"th_l1", name:"Aloo Palak",        ...sv(150,5) },
      { id:"th_l2", name:"Green Matar",        ...sv(120,6) },
      { id:"th_l3", name:"Chapati",...sv(90,3) },
      { id:"th_l4", name:"White Rice",         ...sv(200,4) },
      { id:"th_l5", name:"Buttermilk",         ...sv(60,3)  },
      { id:"th_l6", name:"Onion",              ...sv(15,0)  },
    ],
    "Hi Tea": [
      { id:"th_t1", name:"Franky",         ...sv(280,8) },
      { id:"th_t2", name:"Tea/Coffee/Milk",...sv(60,2)  },
    ],
    Dinner: [
      { id:"th_d1", name:"Dal Bati Churma",   ...sv(400,10) },
      { id:"th_d2", name:"Lasun Chutney",      ...sv(20,0)   },
      { id:"th_d3", name:"Mix Veg",            ...sv(120,4)  },
      { id:"th_d4", name:"White Rice",         ...sv(200,4)  },
      { id:"th_d5", name:"Roti", ...sv(80,3)  },
      { id:"th_d6", name:"Buttermilk",         ...sv(60,3)   },
    ],
  },
  Friday: {
    Breakfast: [
      { id:"f_b1", name:"Medu Vada",      ...sv(150,5) },
      { id:"f_b2", name:"Sambar",          ...sv(80,3)  },
      { id:"f_b3", name:"Peanut Chutney",  ...sv(80,3)  },
      { id:"f_b4", name:"Ghughni",         ...sv(150,7) },
      { id:"f_b5", name:"Poha",            ...sv(180,4) },
      { id:"f_b6", name:"Tea/Coffee/Milk", ...sv(60,2)  },
    ],
    Lunch: [
      { id:"f_l1", name:"Chole Chana",        ...sv(200,11) },
      { id:"f_l2", name:"Puri Bhatura",        ...sv(300,7)  },
      { id:"f_l3", name:"Gujarati Kadhi",      ...sv(100,3)  },
      { id:"f_l4", name:"White Pulav",         ...sv(200,4)  },
      { id:"f_l5", name:"Punjabi Dal",         ...sv(130,7)  },
      { id:"f_l6", name:"Chapati", ...sv(90,3)  },
      { id:"f_l7", name:"Buttermilk",          ...sv(60,3)   },
      { id:"f_l8", name:"Onion",               ...sv(15,0)   },
    ],
    "Hi Tea": [
      { id:"f_t1", name:"Burger",         ...sv(300,9) },
      { id:"f_t2", name:"Vada Pav",       ...sv(250,6) },
      { id:"f_t3", name:"Tea/Coffee/Milk",...sv(60,2)  },
    ],
    Dinner: [
      { id:"f_d1", name:"Undhiyu",          ...sv(200,5)  },
      { id:"f_d2", name:"Dahi Tikhari",      ...sv(80,4)   },
      { id:"f_d3", name:"Soya Kheema",       ...sv(180,14) },
      { id:"f_d4", name:"Veg Pulav",         ...sv(220,5)  },
      { id:"f_d5", name:"Roti", ...sv(80,3)  },
      { id:"f_d6", name:"Buttermilk",        ...sv(60,3)   },
    ],
  },
  Saturday: {
    Breakfast: [
      { id:"sa_b1", name:"Aloo Parota",    ...sv(250,5) },
      { id:"sa_b2", name:"Sattu Parota",   ...sv(220,8) },
      { id:"sa_b3", name:"Poha",           ...sv(180,4) },
      { id:"sa_b4", name:"Tea/Coffee/Milk",...sv(60,2)  },
    ],
    Lunch: [
      { id:"sa_l1", name:"Aloo Palak",        ...sv(150,5) },
      { id:"sa_l2", name:"Corn",              ...sv(100,3) },
      { id:"sa_l3", name:"White Chauli",       ...sv(150,8) },
      { id:"sa_l4", name:"Gujarati Dal",       ...sv(120,6) },
      { id:"sa_l5", name:"Punjabi Dal",        ...sv(130,7) },
      { id:"sa_l6", name:"Roti", ...sv(80,3) },
      { id:"sa_l7", name:"Buttermilk",         ...sv(60,3)  },
    ],
    "Hi Tea": [
      { id:"sa_t1", name:"Muthiya",        ...sv(180,5) },
      { id:"sa_t2", name:"Dhokla",         ...sv(150,5) },
      { id:"sa_t3", name:"Tea/Coffee/Milk",...sv(60,2)  },
    ],
    Dinner: [
      { id:"sa_d1", name:"Idli",          ...sv(140,4) },
      { id:"sa_d2", name:"Utappam",       ...sv(180,5) },
      { id:"sa_d3", name:"Urad Dal",      ...sv(150,8) },
      { id:"sa_d4", name:"Bharta",        ...sv(120,3) },
      { id:"sa_d5", name:"Rotla",         ...sv(100,3) },
      { id:"sa_d6", name:"Buttermilk",    ...sv(60,3)  },
    ],
  },
  Sunday: {
    Breakfast: [
      { id:"su_b1", name:"Dal Pakwan",     ...sv(200,6) },
      { id:"su_b2", name:"Imli Chutney",   ...sv(30,0)  },
      { id:"su_b3", name:"Lasun Chutney",  ...sv(20,0)  },
      { id:"su_b4", name:"Poha",           ...sv(180,4) },
      { id:"su_b5", name:"Tea/Coffee/Milk",...sv(60,2)  },
    ],
    Lunch: [
      { id:"su_l1", name:"Cheese Butter Masala",...sv(280,12) },
      { id:"su_l2", name:"Chili Paneer Mung",    ...sv(250,14) },
      { id:"su_l3", name:"Gujarati Dal",         ...sv(120,6)  },
      { id:"su_l4", name:"Punjabi Dal",          ...sv(130,7)  },
      { id:"su_l5", name:"Roti", ...sv(80,3)  },
      { id:"su_l6", name:"Plain Rice",           ...sv(200,4)  },
      { id:"su_l7", name:"Salad",                ...sv(30,1)   },
      { id:"su_l8", name:"Onion",                ...sv(15,0)   },
    ],
    "Hi Tea": [
      { id:"su_t1", name:"Maggi",          ...sv(300,7) },
      { id:"su_t2", name:"Pasta",          ...sv(280,8) },
      { id:"su_t3", name:"Tea/Coffee/Milk",...sv(60,2)  },
    ],
    Dinner: [
      { id:"su_d1", name:"Pav Bhaji",       ...sv(300,8) },
      { id:"su_d2", name:"Pulav / Biryani", ...sv(300,7) },
      { id:"su_d3", name:"Khanda Bhaji",    ...sv(150,4) },
      { id:"su_d4", name:"Green Veg Sabji", ...sv(100,3) },
      { id:"su_d5", name:"Achar / Onion",   ...sv(20,0)  },
    ],
  },
};

const DAY_MAP: Record<number, string> = {0:"Sunday",1:"Monday",2:"Tuesday",3:"Wednesday",4:"Thursday",5:"Friday",6:"Saturday"};
const MEALS: string[] = ["Breakfast","Lunch","Hi Tea","Dinner"];
const MEAL_TIMES: Record<string, string> = {Breakfast:"7–9 AM",Lunch:"11:30 AM–2:15 PM","Hi Tea":"4–5:30 PM",Dinner:"7:30–9:30 PM"};
const MEAL_ICONS: Record<string, string> = {Breakfast:"☀️",Lunch:"🍛","Hi Tea":"🍵",Dinner:"🌙"};
const DEFAULT_CAL_GOAL=1900, DEFAULT_PRO_GOAL=130;
const STORAGE_KEY = "mealdata_v3";
const GOALS_KEY = "mealgoals_v1";
const CUSTOM_ITEMS_KEY = "custom_items_v1";

function loadCustomItems(): MealItem[] {
  try {
    const raw = localStorage.getItem('mealTracker_custom_items');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    console.warn("localStorage CUSTOM_ITEMS corrupted, returning default");
    return [];
  }
}
function saveCustomItems(items: MealItem[]) {
  try { localStorage.setItem('mealTracker_custom_items', JSON.stringify(items)); } catch {}
}

function loadGoals(): GoalData {
  try {
    const raw = localStorage.getItem('mealTracker_goals');
    if (raw) { 
      const g = JSON.parse(raw); 
      const cal = (g && typeof g.cal === 'number' && g.cal > 0) ? g.cal : 2200;
      const pro = (g && typeof g.pro === 'number' && g.pro > 0) ? g.pro : 120;
      return { cal, pro };
    }
  } catch {
    console.warn("localStorage GOALS corrupted, returning defaults");
  }
  return { cal: 2200, pro: 120 };
}
function saveGoals(g: GoalData) {
  try { localStorage.setItem('mealTracker_goals', JSON.stringify(g)); } catch {}
}

// Confetti burst
function spawnConfetti(container: HTMLElement | null) {
  if (!container) return;
  const colors = ['#F7620A','#3DD68C','#FFB800','#ff4d9a','#7c3aed','#38bdf8'];
  for (let i = 0; i < 40; i++) {
    const el = document.createElement('div');
    const size = Math.random() * 8 + 4;
    el.style.cssText = `position:absolute;width:${size}px;height:${size}px;background:${colors[Math.floor(Math.random()*colors.length)]};border-radius:${Math.random()>0.5?'50%':'2px'};left:50%;top:50%;pointer-events:none;z-index:9999;`;
    container.appendChild(el);
    const angle = Math.random() * Math.PI * 2;
    const vel = Math.random() * 120 + 60;
    const dx = Math.cos(angle) * vel;
    const dy = Math.sin(angle) * vel - 80;
    el.animate([
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0) rotate(${Math.random()*720}deg)`, opacity: 0 }
    ], { duration: 900 + Math.random()*400, easing: 'cubic-bezier(.25,.8,.25,1)', fill: 'forwards' });
    setTimeout(() => el.remove(), 1400);
  }
}

// Streak calculator
function calcStreak(data: MealData) {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const ds = getDateStr(d);
    const dm = data[ds];
    if (dm && Object.values(dm).some(m => Object.keys(m || {}).length > 0)) {
      streak++;
    } else if (i > 0) { break; }
  }
  return streak;
}

// Fun food emojis for toast
const FOOD_EMOJIS = ['🔥','💪','⚡','✨','🎯','👏','🍽️','💥'];
function randomEmoji() { return FOOD_EMOJIS[Math.floor(Math.random()*FOOD_EMOJIS.length)]; }

// Flat searchable index: every item from every day + personal items
const SEARCH_INDEX: MealItem[] = [];
Object.entries(MENU).forEach(([day,meals])=>{
  Object.entries(meals).forEach(([meal,items])=>{
    items.forEach(item=>{
      SEARCH_INDEX.push({...item,_day:day,_meal:meal,_type:"menu"});
    });
  });
});
PERSONAL_ITEMS.forEach(item=>{
  SEARCH_INDEX.push({...item,_day:undefined,_meal:undefined,_type:"personal"});
});
FASTFOOD_ITEMS.forEach(item=>{
  SEARCH_INDEX.push({...item,_day:undefined,_meal:undefined,_type:"fastfood"});
});

const getDateStr = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const parseDate = (s: string) => { const[y,m,d]=s.split("-").map(Number); return new Date(y,m-1,d); };
const getDayName = (d: Date) => DAY_MAP[d.getDay()];
const formatDate = (d: Date) => d.toLocaleDateString("en-IN", {weekday:"long",day:"numeric",month:"short"});

const ALL_FOODS: Record<string, MealItem> = {};
PERSONAL_ITEMS.forEach(f=>{ALL_FOODS[f.id]=f;});
FASTFOOD_ITEMS.forEach(f=>{ALL_FOODS[f.id]=f;});
Object.values(MENU).forEach(dm=>Object.values(dm).forEach(mi=>mi.forEach(f=>{ALL_FOODS[f.id]=f;})));
loadCustomItems().forEach(f=>{ALL_FOODS[f.id]=f;});

// Storage helpers with defensive deserialization
function loadData(): MealData {
  try {
    const raw = localStorage.getItem('mealTracker_data_v2');
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      console.warn("Invalid meal data shape, resetting");
      return {};
    }
    return parsed;
  } catch {
    console.warn("Failed to load meal data from localStorage");
    return {};
  }
}

function saveData(data: MealData) {
  try {
    localStorage.setItem('mealTracker_data_v2', JSON.stringify(data));
  } catch (e: any) {
    console.warn("Failed to save meal data:", e.message);
  }
}

// mealData[dateStr][meal] = { [itemId]: qty }
const calcTotals = (itemMap: MealQuantities | undefined): {cal: number, pro: number} => {
  let cal=0,pro=0;
  Object.entries(itemMap||{}).forEach(([id,qty])=>{
    const f=ALL_FOODS[id];
    if(f){const s=scaleItem(f,qty);cal+=s.cal;pro+=s.pro;}
  });
  return{cal,pro};
};

export default function MealTracker(){
  const[currentDate,setCurrentDate]=useState(new Date());
  const[activeMeal,setActiveMeal]=useState("Breakfast");
  const [mealData, setMealData] = useState<MealData>({});
  const[view,setView]=useState("today");
  const[loaded,setLoaded]=useState(false);
    const[showSearch,setShowSearch]=useState(false);
  const[customItems,setCustomItems]=useState(loadCustomItems);
  const[showQuickAdd,setShowQuickAdd]=useState(false);
  const[goals,setGoals]=useState(loadGoals);
  const[showGoals,setShowGoals]=useState(false);
  const [confettiFired, setConfettiFired] = useState<Record<string, boolean>>({});
  const[showChatbot,setShowChatbot]=useState(false);
  const confettiRef=useRef(null);

  // Sync background parallax with active meal slider
  useEffect(() => {
    const idx = MEALS.indexOf(activeMeal);
    const ratio = (maxPercent: number) => idx / (MEALS.length - 1); // wait, not maxPercent. Just ratio
    const actualRatio = isNaN(idx / (MEALS.length - 1)) ? 0 : idx / (MEALS.length - 1);
    window.dispatchEvent(new CustomEvent('app:slide', { detail: { ratio: actualRatio } }));
  }, [activeMeal]);

  /* Draggable pill slider state */
  const pillContainerRef=useRef<HTMLDivElement>(null);
  const[isPillDragging,setIsPillDragging]=useState(false);
  const[pillDragX,setPillDragX]=useState<number|null>(null);

  const CAL_GOAL=goals.cal, PRO_GOAL=goals.pro;

  const dateStr=getDateStr(currentDate);
  const dayName=getDayName(currentDate);
  const isToday=getDateStr(new Date())===dateStr;
  const streak=useMemo(()=>calcStreak(mealData),[mealData]);

  useEffect(()=>{
    setMealData(loadData());
    setLoaded(true);
  },[]);

  const save = (nd: MealData) => {saveData(nd);};
  const showToast = (msg: string) => {toast(`${randomEmoji()} ${msg}`);};

  const handleGoalsSave = (g: GoalData) => { setGoals(g); saveGoals(g); showToast('Goals updated!'); };

  const toggleItem = useCallback((item: MealItem) => {
    setMealData(nd=>{
      const r=structuredClone(nd);
      if(!r[dateStr])r[dateStr]={};
      if(!r[dateStr][activeMeal])r[dateStr][activeMeal]={};
      const meal=r[dateStr][activeMeal];
      if(meal[item.id]!==undefined) delete meal[item.id];
      else { meal[item.id]=item.baseAmt; setTimeout(()=>showToast(`Added ${item.name}`),0); }
      save(r);return r;
    });
  },[dateStr,activeMeal]);

  const updateQty = useCallback((itemId: string, qty: number) => {
    setMealData(nd=>{
      if(!nd[dateStr]?.[activeMeal])return nd;
      const r=structuredClone(nd);
      r[dateStr][activeMeal][itemId]=qty;
      save(r);return r;
    });
  },[dateStr,activeMeal]);

  const isChecked = useCallback((id: string) => mealData[dateStr]?.[activeMeal]?.[id] !== undefined, [mealData,dateStr,activeMeal]);
  const getQty = useCallback((id: string, base: number) => mealData[dateStr]?.[activeMeal]?.[id] ?? base, [mealData,dateStr,activeMeal]);
  const alreadyAdded = useCallback((id: string) => isChecked(id), [isChecked]);

  const addFromSearch = useCallback((item: MealItem) => {
    setMealData(nd=>{
      const r=structuredClone(nd);
      if(!r[dateStr])r[dateStr]={};
      if(!r[dateStr][activeMeal])r[dateStr][activeMeal]={};
      r[dateStr][activeMeal][item.id]=item.baseAmt;
      save(r);
      setTimeout(()=>showToast(`Added ${item.name} to ${activeMeal}`),0);
      return r;
    });
  },[dateStr,activeMeal]);

  const handleSaveCustomItem = (item: MealItem) => {
    const newCustoms = [item, ...customItems];
    setCustomItems(newCustoms);
    saveCustomItems(newCustoms);
    ALL_FOODS[item.id] = item;
    addFromSearch(item);
    setShowQuickAdd(false);
  };


  const getDayTotals = (ds: string) => {
    const dm=mealData[ds]||{};
    let cal=0,pro=0;
    Object.values(dm).forEach(im=>{const t=calcTotals(im);cal+=t.cal;pro+=t.pro;});
    return{cal,pro};
  };

  const dayTotals=useMemo(()=>getDayTotals(dateStr),[mealData,dateStr]);
  const mealTotals=useMemo(()=>calcTotals(mealData[dateStr]?.[activeMeal]),[mealData,dateStr,activeMeal]);
  const menuItems=useMemo(()=>MENU[dayName]?.[activeMeal]||[],[dayName,activeMeal]);
  const historyDates=useMemo(()=>Object.keys(mealData).filter(d=>d!==dateStr).sort().reverse().slice(0,30),[mealData,dateStr]);
  const navigate = (dir: number) => { const nd = new Date(currentDate); nd.setDate(nd.getDate() + dir); setCurrentDate(nd); };

  // Confetti on goal completion
  useEffect(()=>{
    if(!loaded) return;
    const calHit = dayTotals.cal >= CAL_GOAL;
    const proHit = dayTotals.pro >= PRO_GOAL;
    const key = dateStr;
    if(calHit && !confettiFired[key+'_cal']) {
      spawnConfetti(confettiRef.current);
      setConfettiFired(p=>({...p,[key+'_cal']:true}));
      showToast('Calorie goal smashed! 🎉');
    }
    if(proHit && !confettiFired[key+'_pro']) {
      setTimeout(()=>spawnConfetti(confettiRef.current), calHit?500:0);
      setConfettiFired(p=>({...p,[key+'_pro']:true}));
      showToast('Protein goal crushed! 💪');
    }
  },[dayTotals.cal,dayTotals.pro,dateStr,loaded]);

  if(!loaded)return(
    <div style={{background:"#0a0a0a",height:"100vh",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:16}}>
      <div style={{fontSize:48,animation:"pulse 1.5s ease infinite"}}>🍽️</div>
      <div style={{color:"#F7620A",fontSize:20,fontWeight:900,fontFamily:"Syne,sans-serif",letterSpacing:2}}>LOADING...</div>
    </div>
  );

  return(
    <div ref={confettiRef} style={{background:"transparent",minHeight:"100vh",color:"#e5e2e1",fontFamily:"'Inter',system-ui,sans-serif",maxWidth:480,margin:"0 auto",position:"relative",paddingBottom:90}}>
      {/* Interactive Liquid Glass Background */}
      <InteractiveBackground />

      <GoalsModal isOpen={showGoals} goals={goals} onSave={handleGoalsSave} onClose={()=>setShowGoals(false)}/>

      

      <SearchModal
        isOpen={showSearch}
        activeMeal={activeMeal}
        alreadyAdded={alreadyAdded}
        onAdd={addFromSearch}
        customItems={customItems}
        searchIndex={SEARCH_INDEX}
        onClose={()=>setShowSearch(false)}
      />

      <QuickAddModal 
        isOpen={showQuickAdd}
        activeMeal={activeMeal}
        onSave={handleSaveCustomItem}
        onClose={()=>setShowQuickAdd(false)}
      />

      {/* Header */}
      <div style={{background:"transparent",padding:"24px 16px 0"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
          <div>
            <div style={{fontFamily:"'Inter',sans-serif",fontSize:22,fontWeight:800,background:"linear-gradient(135deg,#F7620A,#ff8c42)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",letterSpacing:-0.5}}>MEAL TRACKER</div>
            <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",fontWeight:600,letterSpacing:1,display:"flex",alignItems:"center",gap:6}}>MARWADI HOSTEL {streak>0&&<span style={{background:"rgba(255,184,0,0.12)",border:"1px solid rgba(255,184,0,0.25)",padding:"3px 10px",borderRadius:999,color:"#FFB800",fontSize:10,fontWeight:700}}>🔥 {streak}d streak</span>}</div>
          </div>
          <div style={{display:"flex",gap:6}}>
            {["today","history"].map(v=>(
              <button key={v} onClick={()=>setView(v)} className={`view-toggle-btn ${view===v?'view-toggle-btn--active':'view-toggle-btn--inactive'}`}>{v}</button>
            ))}
          </div>
        </div>

        {/* Date nav */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
          <button onClick={()=>navigate(-1)} className="nav-btn-circle metallic-btn">‹</button>
          <div style={{textAlign:"center"}}>
            <div style={{fontFamily:"'Inter',sans-serif",fontSize:16,fontWeight:800,letterSpacing:-0.3}}>{formatDate(currentDate)}</div>
            {isToday&&<div style={{fontSize:10,color:"#F7620A",fontWeight:700,letterSpacing:1.5,marginTop:2}}>TODAY</div>}
          </div>
          <button onClick={()=>navigate(1)} className="nav-btn-circle metallic-btn">›</button>
        </div>

        {view==="today"&&(
          <div className="daily-progress-card">
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <div style={{fontSize:10,color:"#ff4d9a",fontWeight:700,letterSpacing:1.8,textTransform:"uppercase"}}>Daily Progress</div>
              <button onClick={()=>setShowGoals(true)} className="goal-edit-btn">🎯 Edit Goals</button>
            </div>
            {/* Activity Rings — Apple Watch style */}
            <div style={{display:"flex",justifyContent:"center",alignItems:"center",gap:24,padding:"8px 0 16px"}}>
              <ActivityRing value={dayTotals.cal} max={CAL_GOAL} color="#ff4d9a" colorEnd="#F7620A" label="Calories" unit=" kcal" size={110} strokeWidth={14} onEditGoal={()=>setShowGoals(true)}/>
              <ActivityRing value={dayTotals.pro} max={PRO_GOAL} color="#3DD68C" colorEnd="#00d4ff" label="Protein" unit="g" size={110} strokeWidth={14} onEditGoal={()=>setShowGoals(true)}/>
            </div>
            {/* Meal select pills with Drag + Sliding Effect */}
            <div 
              ref={pillContainerRef}
              className="pill-slider-container"
              onPointerDown={(e: React.PointerEvent) => {
                const el = pillContainerRef.current;
                if(!el) return;
                el.setPointerCapture(e.pointerId);
                setIsPillDragging(true);
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left - 4;
                const pillW = (rect.width - 8) / MEALS.length;
                setPillDragX((x / pillW - 0.5) * 100);
                const idx = Math.max(0, Math.min(MEALS.length - 1, Math.floor(x / pillW)));
                setActiveMeal(MEALS[idx]);
              }}
              onPointerMove={(e: React.PointerEvent) => {
                if(!isPillDragging) return;
                const el = pillContainerRef.current;
                if(!el) return;
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left - 4;
                const pillW = (rect.width - 8) / MEALS.length;
                let dragPercent = (x / pillW - 0.5) * 100;
                const maxPercent = (MEALS.length - 1) * 100;

                // iOS-style rubber band resistance at the edges
                if (dragPercent < 0) {
                  dragPercent = dragPercent * 0.2;
                } else if (dragPercent > maxPercent) {
                  dragPercent = maxPercent + (dragPercent - maxPercent) * 0.2;
                }

                setPillDragX(dragPercent);
                
                // Keep selection logic constrained to valid bounds
                const idx = Math.max(0, Math.min(MEALS.length - 1, Math.floor(x / pillW)));
                if(MEALS[idx] !== activeMeal) setActiveMeal(MEALS[idx]);
              }}
              onPointerUp={() => { setIsPillDragging(false); setPillDragX(null); }}
              onPointerCancel={() => { setIsPillDragging(false); setPillDragX(null); }}
              style={{touchAction: 'none', cursor: isPillDragging ? 'grabbing' : 'grab'}}
            >
              <div 
                className="pill-slider-highlight" 
                style={{
                  transform: isPillDragging && pillDragX !== null
                    ? `translateX(${pillDragX}%)`
                    : `translateX(${MEALS.indexOf(activeMeal) * 100}%)`,
                  transition: isPillDragging ? 'none' : 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)'
                }} 
              />
              {MEALS.map(m=>{
                const isActive=activeMeal===m;
                const mt=calcTotals(mealData[dateStr]?.[m]);
                const count=Object.keys(mealData[dateStr]?.[m]||{}).length;
                return(
                  <button key={m} onClick={()=>setActiveMeal(m)} className="pill-slider-btn" style={{color:isActive?"#F7620A":"rgba(255,255,255,0.45)", pointerEvents: isPillDragging ? 'none' : 'auto'}}>
                    <span style={{fontSize:15,opacity:isActive?1:0.6,transition:"all 0.4s",transform:isActive?"scale(1.2) translateY(-1px)":"scale(1)"}}>{MEAL_ICONS[m as keyof typeof MEAL_ICONS]}</span>
                    <span>{m.toUpperCase()}</span>
                    {count>0&&<span style={{fontSize:7,color:isActive?"#F7620A":"rgba(255,255,255,0.3)",fontWeight:800}}>{mt.cal}cal · {mt.pro}g</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* HISTORY */}
      {view==="history"&&(
        <div style={{padding:20}}>
          <div style={{fontFamily:"Syne,sans-serif",fontSize:18,fontWeight:800,marginBottom:16}}>Past Records</div>
          {historyDates.length===0?(
            <div style={{textAlign:"center",padding:60,color:"#444",fontSize:14}}>No history yet.<br/>Start logging your meals!</div>
          ):(
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {historyDates.map(ds=>{
                const d=parseDate(ds),t=getDayTotals(ds);
                const logged=Object.values(mealData[ds]||{}).reduce((a,m)=>a+Object.keys(m||{}).length,0);
                return(
                  <div key={ds} className="glass-panel" style={{borderRadius:16,padding:"16px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
                    <div>
                      <div style={{fontWeight:700,fontSize:15}}>{formatDate(d)}</div>
                      <div style={{fontSize:12,color:"#888",marginTop:4}}>{logged} items logged</div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:18,fontWeight:900,fontFamily:"Syne,sans-serif",color:t.cal>=1600&&t.cal<=2200?"#F7620A":t.cal>2200?"#ff4d4d":"#888"}}>{t.cal}<span style={{fontSize:11,color:"#666",fontWeight:600}}> kcal</span></div>
                      <div style={{fontSize:14,fontWeight:800,fontFamily:"Syne,sans-serif",color:t.pro>=100?"#3DD68C":"#888"}}>{t.pro}<span style={{fontSize:10,color:"#666",fontWeight:600}}>g pro</span></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TODAY */}
      {view==="today"&&(
        <div>

          {/* Meal header */}
          <div style={{padding:"14px 16px 10px 16px",paddingRight:13,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div>
              <div style={{fontFamily:"'Inter',sans-serif",fontSize:16,fontWeight:800,letterSpacing:-0.3}}>{activeMeal}</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,0.35)",marginTop:1,fontWeight:500}}>{MEAL_TIMES[activeMeal]}</div>
            </div>
            {/* Search + Chatbot + Add capsule */}
            <div className="action-capsule">
              <button onClick={()=>setShowSearch(true)} className="action-capsule-btn">🔍</button>
              <button onClick={()=>setShowChatbot(true)} className="action-capsule-btn">✨</button>
              <button onClick={()=>setShowQuickAdd(true)} className="action-capsule-btn action-capsule-btn-primary" style={{fontSize:24,lineHeight:1}}>+</button>
            </div>
          </div>

          {/* Selected items first — from ALL sources */}
          {(()=>{
            const currentMealItems = mealData[dateStr]?.[activeMeal] || {};
            const allCheckedIds = Object.keys(currentMealItems);
            if(allCheckedIds.length === 0) return null;
            const allChecked = allCheckedIds.map(id => {
              // Try ALL_FOODS first, then customItems
              const item = ALL_FOODS[id] || customItems.find(c => c.id === id);
              if(!item) return null;
              // Determine accent color
              let accent = "#F7620A"; // default menu
              if(PERSONAL_ITEMS.some(p => p.id === id)) accent = "#3DD68C";
              else if(FASTFOOD_ITEMS.some(f => f.id === id)) accent = "#FFB800";
              else if(customItems.some(c => c.id === id)) accent = "#00d4ff";
              return { item, accent };
            }).filter((x): x is { item: MealItem; accent: string } => x !== null);
            if(allChecked.length === 0) return null;
            return(
              <div style={{padding:"0 16px",marginBottom:12}}>
                <div style={{fontSize:10,color:"#3DD68C",fontWeight:800,letterSpacing:1.5,marginBottom:8,paddingLeft:2,display:"flex",alignItems:"center",gap:6}}>
                  ✓ SELECTED — {allChecked.length} ITEMS
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:6}}>
                  {allChecked.map(({item, accent}) => (
                    <ItemRow key={item.id} item={item} checked={true} qty={getQty(item.id,item.baseAmt)}
                      onToggle={toggleItem} onQtyChange={updateQty} accent={accent}/>
                  ))}
                </div>
              </div>
            );
          })()}

          <div style={{padding:"0 20px"}}>
            {/* Mess menu */}
            <div style={{fontSize:10,color:"#F7620A",fontWeight:800,letterSpacing:1.5,marginBottom:10,paddingLeft:2}}>
              TODAY'S MESS — {dayName.toUpperCase()}
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:6}}>
              {menuItems.filter(item => !isChecked(item.id)).map(item=>(
                <ItemRow key={item.id} item={item} checked={false} qty={getQty(item.id,item.baseAmt)}
                  onToggle={toggleItem} onQtyChange={updateQty} accent="#F7620A"/>
              ))}
            </div>

            {/* Personal items */}
            <div style={{fontSize:10,color:"#3DD68C",fontWeight:800,letterSpacing:1.5,margin:"18px 0 10px",paddingLeft:2}}>
              YOUR SUPPLEMENTS & PERSONAL ITEMS
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:6}}>
              {PERSONAL_ITEMS.filter(item => !isChecked(item.id)).map(item=>(
                <ItemRow key={item.id} item={item} checked={false} qty={getQty(item.id,item.baseAmt)}
                  onToggle={toggleItem} onQtyChange={updateQty} accent="#3DD68C"/>
              ))}
            </div>

            {/* Fast food */}
            <div style={{fontSize:10,color:"#FFB800",fontWeight:800,letterSpacing:1.5,margin:"18px 0 10px",paddingLeft:2}}>
              🍔 FAST FOOD / OUTSIDE
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:6,paddingBottom:20}}>
              {FASTFOOD_ITEMS.filter(item => !isChecked(item.id)).map(item=>(
                <ItemRow key={item.id} item={item} checked={false} qty={getQty(item.id,item.baseAmt)}
                  onToggle={toggleItem} onQtyChange={updateQty} accent="#FFB800"/>
              ))}
            </div>
          </div>
        </div>
      )}


      <AIChatbot isOpen={showChatbot} onClose={() => setShowChatbot(false)} />

      {/* Bottom bar — glass dock with metallic ring */}
      {view==="today"&&(
        <div className="glass-dock">
          <div>
            <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",fontWeight:700,letterSpacing:1}}>TOTAL</div>
            <div>
              <span style={{fontSize:20,fontWeight:900,fontFamily:"'Inter',sans-serif",color:"#ff4d9a"}}>{dayTotals.cal}</span>
              <span style={{fontSize:10,color:"rgba(255,255,255,0.3)"}}> kcal</span>
            </div>
          </div>
          <div style={{width:1,height:32,background:"rgba(255,255,255,0.08)",borderRadius:1}}/>
          <div style={{textAlign:"center"}}>
            <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",fontWeight:700,letterSpacing:1}}>PROTEIN</div>
            <div>
              <span style={{fontSize:20,fontWeight:900,fontFamily:"'Inter',sans-serif",color:"#00d4ff"}}>{dayTotals.pro}</span>
              <span style={{fontSize:10,color:"rgba(255,255,255,0.3)"}}>g</span>
            </div>
          </div>
          <div style={{width:1,height:32,background:"rgba(255,255,255,0.08)",borderRadius:1}}/>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",fontWeight:700,letterSpacing:1}}>LEFT</div>
            <div style={{fontSize:15,fontWeight:800,fontFamily:"'Inter',sans-serif",color:CAL_GOAL-dayTotals.cal<0?"#ff4d4d":CAL_GOAL-dayTotals.cal<200?"#F7620A":"rgba(255,255,255,0.5)"}}>
              {Math.max(CAL_GOAL-dayTotals.cal,0)} kcal
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
