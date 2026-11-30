
export const menuCategories = [
  "All",
  "Waffles",
  "Pancakes",
  "Burgers",
  "Shawarma",
  "Sides"
];

export const products = [
  {
    id: 1,
    name: "Waffles, Sausage & Honey",
    description: "Fresh waffles served with sausage and sweet honey.",
    price: 5500,
    category: "Waffles",
    popular: true
  },
  {
    id: 2,
    name: "Waffles, Pancakes & Eggs",
    description: "6 waffles, 2 pancakes and scrambled eggs.",
    price: 6500,
    category: "Waffles",
    popular: true
  },
  {
    id: 3,
    name: "Fiddy's Special Breakfast",
    description: "4 mini pancakes, sausage, 4 waffles, scrambled eggs and chicken drumsticks.",
    price: 10000,
    category: "Waffles",
    popular: true
  },
  {
    id: 4,
    name: "Chocolate Waffle Treat",
    description: "2 waffles with chocolate toppings, 2 mini pancakes and honey syrup.",
    price: 4000,
    category: "Waffles",
    popular: false
  },
  {
    id: 5,
    name: "Classic Waffle & Chicken",
    description: "Plain waffles, 2 pancakes and 1 piece of chicken.",
    price: 5000,
    category: "Waffles",
    popular: false
  },
  {
    id: 6,
    name: "Pancake Breakfast Pack",
    description: "Pancakes served with 2 sausages and scrambled egg.",
    price: 3500,
    category: "Pancakes",
    popular: true
  },
  {
    id: 7,
    name: "Honey",
    description: "Extra honey serving.",
    price: 500,
    category: "Sides"
  },
  {
    id: 8,
    name: "Baked Beans",
    description: "A delicious serving of baked beans.",
    price: 1500,
    category: "Sides"
  },
  {
    id: 9,
    name: "Eggs",
    description: "Extra egg serving.",
    price: 1000,
    category: "Sides"
  },
  {
    id: 10,
    name: "Grilled Chicken",
    description: "Freshly grilled chicken.",
    price: 3000,
    category: "Sides"
  },
  {
    id: 11,
    name: "Sausage",
    description: "Extra sausage serving.",
    price: 1000,
    category: "Sides"
  },
  {
    id: 12,
    name: "Sprinkles",
    description: "Ask us for today's price.",
    price: null,
    category: "Sides"
  }
];

export const businessInfo = {
  name: "Treats By Fiddy",
  tagline: "Wholesome taste",
  phone: "+2347044618052",
  currency: "NGN",
  location: "Ahoada East - West Road, Port Harcourt, Nigeria"
};

export function formatPrice(price) {
  if (price === null) return "Ask for price";

  return "₦" + price.toLocaleString("en-NG");
}
