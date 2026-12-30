// SAMPLE menu. Names and prices are placeholders until the owner sends the real menu
// (or Petpooja menu sync is switched on). Prices are in paise.
import type { MenuCategory, MenuItem, OptionGroup } from "./types";

const r = (rupees: number) => rupees * 100;

export const categories: MenuCategory[] = [
  { id: "deals", name: "Factory Deals", emoji: "🔥", sort: 0 },
  { id: "dosa", name: "Dosas", emoji: "🥞", sort: 1 },
  { id: "idli-vada", name: "Idli & Vada", emoji: "🍘", sort: 2 },
  { id: "uttapam", name: "Uttapam", emoji: "🍕", sort: 3 },
  { id: "meals", name: "Meals & Thali", emoji: "🍛", sort: 4 },
  { id: "drinks", name: "Coffee & Drinks", emoji: "☕", sort: 5 },
  { id: "sweets", name: "Sweets", emoji: "🍮", sort: 6 },
];

// "Meri Wali Dosa": Chaayos-style build-your-own, saved to the customer's profile.
export const dosaBuilder: OptionGroup[] = [
  {
    id: "crisp",
    label: "How crispy?",
    min: 1,
    max: 1,
    choices: [
      { id: "crisp-soft", label: "Soft", pricePaise: 0 },
      { id: "crisp-regular", label: "Regular", pricePaise: 0 },
      { id: "crisp-extra", label: "Extra crispy", pricePaise: 0 },
    ],
  },
  {
    id: "ghee",
    label: "Butter / ghee",
    min: 1,
    max: 1,
    choices: [
      { id: "ghee-none", label: "No ghee (oil)", pricePaise: 0 },
      { id: "ghee-light", label: "Light ghee", pricePaise: r(15) },
      { id: "ghee-loaded", label: "Ghee roast", pricePaise: r(30) },
    ],
  },
  {
    id: "spice",
    label: "Spice level",
    min: 1,
    max: 1,
    choices: [
      { id: "spice-mild", label: "Mild", pricePaise: 0 },
      { id: "spice-medium", label: "Medium", pricePaise: 0 },
      { id: "spice-hot", label: "Hot (gunpowder)", pricePaise: r(10) },
    ],
  },
  {
    id: "extras",
    label: "Add extras",
    min: 0,
    max: 4,
    choices: [
      { id: "x-cheese", label: "Cheese", pricePaise: r(40) },
      { id: "x-paneer", label: "Paneer", pricePaise: r(50) },
      { id: "x-onion", label: "Onion & chilli", pricePaise: r(20) },
      { id: "x-chutney", label: "Extra chutneys", pricePaise: r(15) },
    ],
  },
];

const dosaMeal = { label: "Make it a meal: + Medu Vada + Filter Coffee", pricePaise: r(99), includes: ["vada-1", "filter-coffee"] };

export const menuItems: MenuItem[] = [
  // Deals (combos, BK "value menu" style)
  {
    id: "deal-office-lunch", categoryId: "deals", name: "CP Office Lunch Box", sort: 0,
    description: "Mini masala dosa, 2 idli, vada, sambar, chutneys and a sweet. Weekdays 12 to 4.",
    pricePaise: r(249), diet: "veg", kcal: 780, tags: ["bestseller", "under299"], available: true, optionGroups: [],
  },
  {
    id: "deal-duo", categoryId: "deals", name: "Dosa Duo for Two", sort: 1,
    description: "Any 2 classic dosas, 2 filter coffees and a shared plate of vada.",
    pricePaise: r(449), diet: "veg", kcal: 1450, tags: ["value"], available: true, optionGroups: [],
  },
  {
    id: "deal-199", categoryId: "deals", name: "Under ₹199: Masala Dosa + Coffee", sort: 2,
    description: "Our signature masala dosa with a hot filter coffee.",
    pricePaise: r(189), diet: "veg", kcal: 560, tags: ["under199", "trending"], available: true, optionGroups: [],
  },
  // Dosas
  {
    id: "masala-dosa", categoryId: "dosa", name: "Masala Dosa", nameHi: "मसाला डोसा", sort: 0,
    description: "Crisp rice-lentil crepe with spiced potato, sambar and three chutneys.",
    pricePaise: r(159), diet: "veg", kcal: 420, spice: 1, tags: ["bestseller", "under199"], available: true,
    mealUpgrade: dosaMeal, optionGroups: dosaBuilder,
  },
  {
    id: "mysore-masala", categoryId: "dosa", name: "Mysore Masala Dosa", sort: 1,
    description: "Red garlic-chilli chutney spread inside, potato masala, crisp edges.",
    pricePaise: r(189), diet: "veg", kcal: 470, spice: 2, tags: ["chef"], available: true,
    mealUpgrade: dosaMeal, optionGroups: dosaBuilder,
  },
  {
    id: "ghee-roast", categoryId: "dosa", name: "Ghee Roast Dosa", sort: 2,
    description: "Golden, paper-thin and roasted in pure ghee. A Mangalore classic.",
    pricePaise: r(209), diet: "veg", kcal: 520, spice: 0, tags: ["bestseller"], available: true,
    mealUpgrade: dosaMeal, optionGroups: dosaBuilder,
  },
  {
    id: "paper-dosa", categoryId: "dosa", name: "Family Paper Roast (2 ft)", sort: 3,
    description: "The showstopper. Two feet of crisp dosa to share at the table.",
    pricePaise: r(299), diet: "veg", kcal: 680, tags: ["trending"], available: true, optionGroups: dosaBuilder,
  },
  {
    id: "onion-rava", categoryId: "dosa", name: "Onion Rava Masala Dosa", sort: 4,
    description: "Lacy semolina dosa with onion, green chilli and cumin.",
    pricePaise: r(199), diet: "veg", kcal: 490, spice: 1, tags: [], available: true,
    mealUpgrade: dosaMeal, optionGroups: dosaBuilder,
  },
  {
    id: "cheese-chilli", categoryId: "dosa", name: "Cheese Chilli Garlic Dosa", sort: 5,
    description: "Gen Z favourite: molten cheese, chilli flakes and garlic butter.",
    pricePaise: r(229), diet: "veg", kcal: 610, spice: 2, tags: ["new", "trending"], available: true,
    mealUpgrade: dosaMeal, optionGroups: dosaBuilder,
  },
  {
    id: "millet-dosa", categoryId: "dosa", name: "Ragi Millet Dosa", sort: 6,
    description: "Finger millet batter, high fibre, served with coconut chutney.",
    pricePaise: r(179), diet: "jain", kcal: 330, tags: ["healthy"], available: true, optionGroups: dosaBuilder,
  },
  {
    id: "egg-dosa", categoryId: "dosa", name: "Egg Dosa", sort: 7,
    description: "Street-style dosa with a spiced egg layer and pepper.",
    pricePaise: r(169), diet: "egg", kcal: 450, spice: 1, tags: [], available: true, optionGroups: [],
  },
  // Idli & vada
  {
    id: "idli-2", categoryId: "idli-vada", name: "Idli Sambar (2 pcs)", sort: 0,
    description: "Steamed, cloud-soft idlis with sambar and chutneys.",
    pricePaise: r(99), diet: "jain", kcal: 220, tags: ["healthy", "under199"], available: true, optionGroups: [],
  },
  {
    id: "vada-1", categoryId: "idli-vada", name: "Medu Vada (2 pcs)", sort: 1,
    description: "Crisp lentil doughnuts, fluffy inside.",
    pricePaise: r(109), diet: "veg", kcal: 330, tags: ["bestseller"], available: true, optionGroups: [],
  },
  {
    id: "podi-idli", categoryId: "idli-vada", name: "Ghee Podi Idli", sort: 2,
    description: "Mini idlis tossed in gunpowder and ghee.",
    pricePaise: r(149), diet: "veg", kcal: 360, spice: 2, tags: ["trending"], available: true, optionGroups: [],
  },
  // Uttapam
  {
    id: "onion-uttapam", categoryId: "uttapam", name: "Onion Tomato Uttapam", sort: 0,
    description: "Thick, soft pancake topped with onion, tomato and coriander.",
    pricePaise: r(169), diet: "veg", kcal: 430, tags: [], available: true, optionGroups: [],
  },
  // Meals
  {
    id: "south-thali", categoryId: "meals", name: "South Indian Thali", sort: 0,
    description: "Rice, sambar, rasam, two veg, curd, papad, pickle and payasam.",
    pricePaise: r(299), diet: "veg", kcal: 950, tags: ["chef"], available: true, optionGroups: [],
  },
  {
    id: "curd-rice", categoryId: "meals", name: "Curd Rice", sort: 1,
    description: "Cool, tempered curd rice with pomegranate.",
    pricePaise: r(139), diet: "veg", kcal: 380, tags: ["healthy"], available: true, optionGroups: [],
  },
  // Drinks
  {
    id: "filter-coffee", categoryId: "drinks", name: "Filter Coffee", nameHi: "फ़िल्टर कॉफ़ी", sort: 0,
    description: "Chicory-blend decoction, frothed the traditional way in a dabarah.",
    pricePaise: r(69), diet: "veg", kcal: 110, tags: ["bestseller", "under199"], available: true,
    optionGroups: [
      { id: "sugar", label: "Sugar", min: 1, max: 1, choices: [
        { id: "sugar-none", label: "No sugar", pricePaise: 0 },
        { id: "sugar-less", label: "Less sugar", pricePaise: 0 },
        { id: "sugar-regular", label: "Regular", pricePaise: 0 },
      ] },
      { id: "size", label: "Size", min: 1, max: 1, choices: [
        { id: "size-regular", label: "Regular", pricePaise: 0 },
        { id: "size-large", label: "Large", pricePaise: r(30) },
      ] },
      { id: "milk", label: "Milk", min: 1, max: 1, choices: [
        { id: "milk-dairy", label: "Dairy", pricePaise: 0 },
        { id: "milk-oat", label: "Oat milk", pricePaise: r(40) },
      ] },
    ],
  },
  {
    id: "cold-coffee", categoryId: "drinks", name: "Cold Filter Coffee", sort: 1,
    description: "Our decoction over ice with milk. Ask for it strong.",
    pricePaise: r(129), diet: "veg", kcal: 190, tags: ["trending"], available: true, optionGroups: [],
  },
  {
    id: "buttermilk", categoryId: "drinks", name: "Masala Buttermilk", sort: 2,
    description: "Neer mor with ginger, curry leaf and green chilli.",
    pricePaise: r(79), diet: "veg", kcal: 80, tags: ["healthy"], available: true, optionGroups: [],
  },
  // Sweets
  {
    id: "kesari", categoryId: "sweets", name: "Rava Kesari", sort: 0,
    description: "Warm semolina halwa with ghee, saffron and cashews.",
    pricePaise: r(89), diet: "veg", kcal: 310, tags: [], available: true, optionGroups: [],
  },
  {
    id: "payasam", categoryId: "sweets", name: "Semiya Payasam", sort: 1,
    description: "Vermicelli kheer with cardamom.",
    pricePaise: r(99), diet: "veg", kcal: 280, tags: [], available: true, optionGroups: [],
  },
];

/** Items suggested at checkout (BK-style "add a side?"). */
export const upsellIds = ["filter-coffee", "vada-1", "kesari", "buttermilk"];
