export type DietaryType = 'veg' | 'nonveg' | 'neutral';

export interface SinglePriceMenuItem {
  name: string;
  price: string;
  dietary?: DietaryType;
  note?: string;
}

export interface MultiPriceMenuItem {
  name: string;
  prices: (string | number | null)[];
  dietary?: DietaryType;
  note?: string;
}

export interface MenuGroup {
  id: string;
  title: string;
  filterGroup: string;
  layout: 'single' | 'matrix';
  columns?: string[];
  subSections?: {
    label?: string;
    dietary?: DietaryType;
    items: SinglePriceMenuItem[];
  }[];
  matrixRows?: MultiPriceMenuItem[];
  footerNotes?: {
    heading: string;
    items: string[];
  }[];
}

export const FOOD_MENU_PDF =
  '/assets/aistudio/The_Tribe_Burdwan_Menu_Revised_Dec2026_32f942d3.pdf';
export const BEVERAGES_MENU_PDF =
  '/assets/aistudio/The_Tribe_Beverages_Menu_Revised_Dec2026_8696da63.pdf';

export const FOOD_FILTER_TABS = [
  'All',
  'Appetizers',
  'Soup, Dimsum & Salads',
  'Tandoor',
  'Snacking & Pasta',
  'Pizza',
  'Noodles, Rice & Sides',
  'Indian Mains & Breads',
  'Chef Specials',
  'Sizzlers & Desserts',
];

export const BEVERAGE_FILTER_TABS = [
  'All',
  'Hot Brews',
  'Cold Beverages',
  'Boba Drinks',
  'Mocktails',
  'Cold Brew',
  'Iced Tea',
];

export const FOOD_MENU_GROUPS: MenuGroup[] = [
  {
    id: 'appetizers',
    title: 'Appetizers',
    filterGroup: 'Appetizers',
    layout: 'single',
    subSections: [
      {
        label: 'Non-Veg',
        dietary: 'nonveg',
        items: [
          { name: 'Chicken Popcorn', price: '259', dietary: 'nonveg' },
          { name: 'Chilli Basil Chicken', price: '289', dietary: 'nonveg' },
          { name: 'Fish Finger (6 Pcs)', price: '349', dietary: 'nonveg' },
          { name: 'Bhetki Fish Finger (4 Pcs)', price: '369', dietary: 'nonveg' },
          { name: 'Drums of Heaven (5 Pcs)', price: '299', dietary: 'nonveg' },
          { name: 'Fish & Chips', price: '359', dietary: 'nonveg' },
          { name: 'Gondhoraj Fish', price: '339', dietary: 'nonveg' },
          { name: 'Chicken Quesadilla', price: '299', dietary: 'nonveg' },
          { name: "Lemon Zaa'tar Chicken", price: '289', dietary: 'nonveg' },
          { name: 'Indonesian Chicken Skewers (5 Pcs)', price: '299', dietary: 'nonveg' },
          { name: 'Pan Fried Fish (6 Pcs)', price: '389', dietary: 'nonveg' },
          { name: 'Butter Garlic Prawns (8 Pcs)', price: '459', dietary: 'nonveg' },
        ],
      },
      {
        label: 'Veg',
        dietary: 'veg',
        items: [
          {
            name: 'French Fries',
            note: 'Salted / Peri Peri / Cheesy',
            price: '159 / 179 / 209',
            dietary: 'veg',
          },
          { name: 'Crispy Chilli Babycorn', price: '229', dietary: 'veg' },
          { name: 'Honey Chilli Potato', price: '209', dietary: 'veg' },
          { name: 'Cheese Garlic Bread (6 Pcs)', price: '239', dietary: 'veg' },
          { name: 'American Corn Salt & Pepper', price: '239', dietary: 'veg' },
          { name: 'Mushroom Salt & Pepper', price: '249', dietary: 'veg' },
        ],
      },
    ],
  },
  {
    id: 'soup',
    title: 'Soup',
    filterGroup: 'Soup, Dimsum & Salads',
    layout: 'matrix',
    columns: ['Veg', 'Chicken'],
    matrixRows: [
      { name: 'Hot & Sour', prices: [159, 189] },
      { name: 'Clear', prices: [139, 169] },
      { name: 'Manchow', prices: [169, 199] },
      { name: 'Cream of Mushroom', prices: [209, null] },
      { name: 'Cream of Chicken', prices: [null, 229] },
      { name: 'Tom Kha', prices: [239, 269] },
      { name: 'Miso Ramen Bowl', prices: [null, 319] },
      { name: 'Spicy Schezwan Ramen Bowl', prices: [null, 339] },
    ],
  },
  {
    id: 'dimsum',
    title: 'Dimsum',
    filterGroup: 'Soup, Dimsum & Salads',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Veg Crystal', price: '209', dietary: 'veg' },
          { name: 'Thai Basil Chicken', price: '229', dietary: 'nonveg' },
          { name: 'Prawn Hargao', price: '289', dietary: 'nonveg' },
          { name: 'Sriracha Chicken', price: '259', dietary: 'nonveg' },
        ],
      },
    ],
  },
  {
    id: 'salads',
    title: 'Salads',
    filterGroup: 'Soup, Dimsum & Salads',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Garden Fresh', price: '229', dietary: 'veg' },
          { name: 'Chicken Caesar Salad', price: '249', dietary: 'nonveg' },
          { name: 'Tribe Special', price: '259', dietary: 'nonveg' },
        ],
      },
    ],
  },
  {
    id: 'tandoor',
    title: 'Tandoor',
    filterGroup: 'Tandoor',
    layout: 'single',
    subSections: [
      {
        label: 'Non-Veg',
        dietary: 'nonveg',
        items: [
          { name: 'Chicken Tikka (6 Pcs)', price: '329', dietary: 'nonveg' },
          { name: 'Tribe Special (6 Pcs)', price: '339', dietary: 'nonveg' },
          { name: 'Chicken Reshmi (6 Pcs)', price: '359', dietary: 'nonveg' },
          { name: 'Murgh Malai Tikka (6 Pcs)', price: '419', dietary: 'nonveg' },
          { name: 'Mutton Galawati (5 Pcs)', price: '439', dietary: 'nonveg' },
          { name: 'Amritsari Fish Tikka (5 Pcs)', price: '439', dietary: 'nonveg' },
          { name: 'Chef Special Fish Tikka (5 Pcs)', price: '439', dietary: 'nonveg' },
          { name: 'Tandoori Prawns (8 Pcs)', price: '469', dietary: 'nonveg' },
          { name: 'Mutton Seekh (6 Pcs)', price: '469', dietary: 'nonveg' },
          { name: 'Chicken Seekh (6 Pcs)', price: '369', dietary: 'nonveg' },
          { name: 'Tandoori Chicken (Half / Full)', price: '369 / 579', dietary: 'nonveg' },
        ],
      },
      {
        label: 'Veg',
        dietary: 'veg',
        items: [
          { name: 'Paneer Tikka (6 Pcs)', price: '319', dietary: 'veg' },
          { name: 'Tribe Special Paneer Makhmali (6 Pcs)', price: '369', dietary: 'veg' },
          { name: 'Dahi Ke Sholey (5 Pcs)', price: '359', dietary: 'veg' },
        ],
      },
    ],
  },
  {
    id: 'snacking',
    title: 'Snacking',
    filterGroup: 'Snacking & Pasta',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Grilled Chicken Wrap', price: '249', dietary: 'nonveg' },
          { name: 'Chicken Kebab Wrap', price: '229', dietary: 'nonveg' },
          { name: 'Cheesy Chicken Overload Wrap', price: '289', dietary: 'nonveg' },
          { name: 'Paneer Tikka Wrap', price: '229', dietary: 'veg' },
          { name: 'Cheesy Paneer Overload Wrap', price: '289', dietary: 'veg' },
          { name: 'Paneer Tikka Sandwich', price: '229', dietary: 'veg' },
          { name: 'Grilled Chicken Sandwich', price: '229', dietary: 'nonveg' },
          { name: 'Chicken Club Sandwich', price: '269', dietary: 'nonveg' },
          { name: 'Crispy Chicken Burger', price: '229', dietary: 'nonveg' },
          { name: 'Grilled Chicken Burger', price: '239', dietary: 'nonveg' },
          { name: 'Tribe Special Burger', price: '269', dietary: 'nonveg' },
        ],
      },
    ],
  },
  {
    id: 'pasta',
    title: 'Pasta',
    filterGroup: 'Snacking & Pasta',
    layout: 'matrix',
    columns: ['Veg', 'Chicken'],
    matrixRows: [
      { name: 'Penne Alfredo', prices: [339, 389] },
      { name: 'Penne Arrabbiata', prices: [319, 369] },
      { name: 'Baked Tetrazzini', prices: [null, 479] },
      { name: 'Aglio-e-Olio', prices: [329, 379] },
      { name: 'Mac & Cheese', prices: [339, 389] },
      { name: 'Mixed Sauce', prices: [349, 399] },
      { name: 'Creamy Pesto', prices: [369, 419] },
    ],
  },
  {
    id: 'pizza',
    title: 'Pizza',
    filterGroup: 'Pizza',
    layout: 'matrix',
    columns: ['Regular', 'Medium', 'Large'],
    matrixRows: [
      { name: 'Veg Supreme', prices: [249, 359, 459], dietary: 'veg' },
      { name: 'Veg Farmhouse', prices: [269, 379, 479], dietary: 'veg' },
      { name: 'Tandoori Paneer Mania', prices: [299, 399, 499], dietary: 'veg' },
      { name: 'Peri Peri Paneer', prices: [289, 389, 499], dietary: 'veg' },
      { name: 'Paneer Makhni', prices: [299, 399, 499], dietary: 'veg' },
      { name: 'Chicken Mexicano', prices: [299, 399, 499], dietary: 'nonveg' },
      { name: 'Chicken Tikka', prices: [289, 389, 499], dietary: 'nonveg' },
      { name: 'Peri Peri Chicken', prices: [279, 379, 479], dietary: 'nonveg' },
      { name: "Meat O' Clock", prices: [339, 439, 549], dietary: 'nonveg' },
      { name: 'Fire Me Up', prices: [319, 419, 529], dietary: 'nonveg' },
      { name: 'Pollo Makhni', prices: [299, 399, 499], dietary: 'nonveg' },
      { name: 'Chicken Pepperoni', prices: [299, 399, 499], dietary: 'nonveg' },
    ],
    footerNotes: [
      {
        heading: 'Add Ons',
        items: ['Cheese', 'Chicken', 'Paneer', 'Veggies'],
      },
      {
        heading: 'Choice of Crust',
        items: ['Cheese Burst', 'Thin Crust', 'Regular'],
      },
    ],
  },
  {
    id: 'noodles',
    title: 'Noodles',
    filterGroup: 'Noodles, Rice & Sides',
    layout: 'matrix',
    columns: ['Veg', 'Non Veg', 'Mixed'],
    matrixRows: [
      { name: 'Wok Tossed Hakka', prices: [199, 249, 289] },
      { name: 'Chilli Garlic', prices: [219, 269, 319] },
      { name: 'Schezwan', prices: [209, 269, 299] },
      { name: 'Pad Thai', prices: [null, 289, null] },
    ],
  },
  {
    id: 'fried-rice',
    title: 'Fried Rice',
    filterGroup: 'Noodles, Rice & Sides',
    layout: 'matrix',
    columns: ['Veg', 'Non Veg', 'Mixed'],
    matrixRows: [
      { name: 'Kolkata Style', prices: [199, 259, 299] },
      { name: 'Thai Basil', prices: [229, 289, 339] },
      { name: 'Schezwan', prices: [209, 269, 319] },
      { name: 'Burnt Garlic', prices: [229, 299, 339] },
    ],
  },
  {
    id: 'sides',
    title: 'Sides',
    filterGroup: 'Noodles, Rice & Sides',
    layout: 'matrix',
    columns: ['Paneer', 'Chicken', 'Fish'],
    matrixRows: [
      { name: 'Schezwan', prices: [349, 349, 469] },
      { name: 'Kung Pao', prices: [369, 369, 489] },
      { name: 'Chilli', prices: [339, 339, 459] },
      { name: 'Hot Garlic', prices: [359, 359, 479] },
      { name: 'Hunan', prices: [null, 379, 499] },
      { name: 'Sweet & Sour', prices: [null, 359, 479] },
    ],
  },
  {
    id: 'indian-rice',
    title: 'Indian Rice',
    filterGroup: 'Indian Mains & Breads',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Steam Rice', price: '129', dietary: 'veg' },
          { name: 'Jeera Rice', price: '189', dietary: 'veg' },
          { name: 'Veg Pulao', price: '209', dietary: 'veg' },
          { name: 'Green Peas Pulao', price: '229', dietary: 'veg' },
          { name: 'Tribe Special Chicken Pulao', price: '299', dietary: 'nonveg' },
        ],
      },
    ],
  },
  {
    id: 'indian-bread',
    title: 'Indian Bread',
    filterGroup: 'Indian Mains & Breads',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Butter Tandoori Roti', price: '59', dietary: 'veg' },
          { name: 'Plain Naan', price: '69', dietary: 'veg' },
          { name: 'Butter Naan', price: '79', dietary: 'veg' },
          { name: 'Garlic Naan', price: '99', dietary: 'veg' },
          { name: 'Cheese Garlic Naan', price: '129', dietary: 'veg' },
          { name: 'Masala Kulcha', price: '119', dietary: 'veg' },
        ],
      },
    ],
  },
  {
    id: 'accompaniments',
    title: 'Accompaniments',
    filterGroup: 'Indian Mains & Breads',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Green Salad', price: '89', dietary: 'veg' },
          { name: 'Onion Salad', price: '89', dietary: 'veg' },
        ],
      },
    ],
  },
  {
    id: 'main-course',
    title: 'Main Course',
    filterGroup: 'Indian Mains & Breads',
    layout: 'single',
    subSections: [
      {
        label: 'Non-Veg',
        dietary: 'nonveg',
        items: [
          { name: 'Chicken Kosha', price: '289', dietary: 'nonveg' },
          { name: 'Cafe Special Butter Chicken', price: '419', dietary: 'nonveg' },
          { name: 'Chicken Tikka Masala', price: '399', dietary: 'nonveg' },
          { name: 'Kadai Chicken', price: '309', dietary: 'nonveg' },
          { name: 'Chicken Lababdar', price: '339', dietary: 'nonveg' },
          { name: 'Chicken Bharta', price: '289', dietary: 'nonveg' },
          { name: 'Chicken Keema Masala', price: '399', dietary: 'nonveg' },
          { name: 'Bhuna Mutton', price: '549', dietary: 'nonveg' },
          { name: 'Mutton Kosha', price: '529', dietary: 'nonveg' },
          { name: 'Golbari Style Mutton', price: '549', dietary: 'nonveg' },
        ],
      },
      {
        label: 'Veg',
        dietary: 'veg',
        items: [
          { name: 'Mixed Veg', price: '249', dietary: 'veg' },
          { name: 'Dal Makhani', price: '289', dietary: 'veg' },
          { name: 'Paneer Tikka Masala', price: '359', dietary: 'veg' },
          { name: 'Paneer Butter Masala', price: '369', dietary: 'veg' },
          { name: 'Kadai Paneer', price: '319', dietary: 'veg' },
          { name: 'Mushroom Masala', price: '339', dietary: 'veg' },
        ],
      },
    ],
  },
  {
    id: 'chef-specials',
    title: 'Chef Specials',
    filterGroup: 'Chef Specials',
    layout: 'single',
    subSections: [
      {
        items: [
          {
            name: 'Chicken Steak',
            note: 'In pepper mushroom / peri peri sauce with mashed potato / herbed rice & sautéed veggies',
            price: '419',
          },
          {
            name: 'Pan Seared Fish',
            note: 'In lemon butter / capers sauce with mashed potato / herbed rice & sautéed veggies',
            price: '529',
          },
          {
            name: 'Ala Kiev',
            note: 'Chicken Kiev stuffed with rich garlic herb butter and served with mashed veggies and sautéed peas',
            price: '349',
          },
          {
            name: 'Non Veg Chelow Kebab',
            note: 'Succulent seekh kebabs served with buttered rice, roasted tomato and fried egg; a wholesome feast',
            price: '529',
          },
          {
            name: 'Cheese Stuffed Bhetki',
            note: 'Bhetki fillet stuffed with cheese, fried to perfection & served with crispy fries & classic tartar sauce',
            price: '419',
          },
          {
            name: 'Thai Curry (Red / Green)',
            note: 'A silky, warming curry simmered in coconut cream with seasonal vegetables, and served with steamed rice',
            price: '439',
          },
          {
            name: 'Tribe Special',
            note: 'A surprise delicacy, crafted with patience, the finest ingredients, and lots of love',
            price: '519',
          },
        ],
      },
    ],
  },
  {
    id: 'sizzlers',
    title: 'Sizzlers',
    filterGroup: 'Sizzlers & Desserts',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Oriental Non Veg Sizzler', price: '519', dietary: 'nonveg' },
          { name: 'Chicken Steak Sizzler', price: '519', dietary: 'nonveg' },
          { name: 'Chicken Kebab Sizzler', price: '519', dietary: 'nonveg' },
          { name: 'Oriental Veg Sizzler', price: '469', dietary: 'veg' },
        ],
      },
    ],
  },
  {
    id: 'desserts',
    title: 'Desserts',
    filterGroup: 'Sizzlers & Desserts',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Sizzling Brownie', price: '259' },
          { name: 'Brownie', price: '129' },
          { name: 'Brownie With Ice Cream', price: '189' },
          { name: 'Blueberry Cheesecake', price: '229' },
          { name: 'Tribe Special', price: '259' },
          { name: 'Biscoff Cheesecake', price: '299' },
          { name: 'Ice Cream', price: '89' },
          {
            name: 'Waffle With Icecream',
            note: 'Classic Butter / Nutella / Chocolate',
            price: '199',
          },
        ],
      },
    ],
  },
];

export const BEVERAGES_MENU_GROUPS: MenuGroup[] = [
  {
    id: 'hot-brews',
    title: 'Hot Brews',
    filterGroup: 'Hot Brews',
    layout: 'single',
    subSections: [
      {
        label: 'Artisanal Teas',
        items: [
          { name: 'Blue Tea', price: '109' },
          { name: 'Green Tea', price: '99' },
          { name: 'Lemon Ginger Tea', price: '119' },
          { name: 'Darjeeling Tea', price: '129' },
          { name: 'Earl Grey', price: '149' },
        ],
      },
      {
        label: 'Espresso & Lattes',
        items: [
          { name: 'Americano', price: '99' },
          { name: 'Cappuccino', price: '149' },
          { name: 'Mocha', price: '169' },
          { name: 'Irish Coffee', price: '179' },
          { name: 'Cinnamon Latte', price: '189' },
          { name: 'Vanilla Latte', price: '189' },
          { name: 'Hazelnut Latte', price: '189' },
          { name: 'Butterscotch Latte', price: '189' },
          { name: 'Biscoff Latte', price: '249' },
          { name: 'Caramel Latte', price: '189' },
        ],
      },
      {
        label: 'Hot Chocolate',
        items: [
          { name: 'Classic Hot Chocolate', price: '269' },
          { name: 'Hazelnut Hot Chocolate', price: '289' },
        ],
      },
    ],
  },
  {
    id: 'cold-beverages',
    title: 'Cold Beverages',
    filterGroup: 'Cold Beverages',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Espresso Affogato', price: '149' },
          { name: 'Choco Brownie Smoothie', price: '189' },
          { name: 'Cold Coffee', price: '159' },
          { name: 'Citrus Americano', price: '169' },
          { name: 'Vietnamese Iced Coffee', price: '229' },
          { name: 'Hazelnut Cold Coffee', price: '179' },
          { name: 'Cookie Caramel Iced Coffee', price: '219' },
          { name: 'Brownie Affogato', price: '199' },
          {
            name: 'Ice Cream Shakes',
            note: 'Vanilla / Chocolate / Strawberry / Butterscotch',
            price: '189',
          },
          { name: 'Lotus Biscoff Shake', price: '269' },
          { name: 'Hazelnut Nutella Shake', price: '269' },
        ],
      },
    ],
  },
  {
    id: 'boba-drinks',
    title: 'Boba Drinks',
    filterGroup: 'Boba Drinks',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Cookies N Cream', price: '229' },
          { name: 'Taro Milk', price: '259' },
          { name: 'French Vanilla', price: '229' },
          { name: 'Hazelnut Cream', price: '229' },
          { name: 'Mint N Berry', price: '199' },
          { name: 'Watermelon N Lychee', price: '199' },
          { name: 'Strawberry N Lychee', price: '199' },
        ],
      },
    ],
  },
  {
    id: 'mocktails',
    title: 'Mocktails',
    filterGroup: 'Mocktails',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Berry Lychee Fizz', note: 'Strawberry | Lychee', price: '199' },
          { name: 'Mango Chilli', note: 'Mango | Jalapeno | Lychee', price: '229' },
          { name: 'Blue Lagoon', note: 'Blue Curacao | Mint | Lime', price: '169' },
          { name: 'Aam Panna', note: 'Raw Mango Pulp | Mint | Lime', price: '149' },
          { name: 'Mango Peach', note: 'Mango | Peach | Lime', price: '189' },
          { name: 'Virgin Mojito', note: 'Mint | Lime', price: '159' },
          { name: 'Passionfruit Picante', note: 'Passionfruit | Jalapeno | Lime', price: '179' },
          { name: 'Appletini', note: 'Green Apple | Cucumber | Lime', price: '189' },
          { name: 'Tropical Tang', note: 'Kiwi | Triple Sec | Ginger Ale', price: '199' },
          { name: 'Sparkling Blueberry', note: 'Blueberry | Blackcurrant | Lime', price: '189' },
          { name: 'Vibe Tribe', note: 'Orange | Lychee | Lime', price: '259' },
          { name: 'Lavender Blossom', note: 'Lychee | Lavender | Lime', price: '189' },
        ],
      },
    ],
  },
  {
    id: 'cold-brew',
    title: 'Cold Brew',
    filterGroup: 'Cold Brew',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Pistachio Iced Latte', price: '259' },
          { name: 'Mango Iced Latte', price: '199' },
          { name: 'Blueberry Iced Latte', price: '199' },
          { name: 'Strawberry Iced Latte', price: '199' },
          { name: 'Classic Iced Latte', price: '199' },
        ],
      },
    ],
  },
  {
    id: 'iced-tea',
    title: 'Iced Tea',
    filterGroup: 'Iced Tea',
    layout: 'single',
    subSections: [
      {
        items: [
          { name: 'Peach Iced Tea', price: '159' },
          { name: 'Lemon Iced Tea', price: '159' },
          { name: 'Watermelon Iced Tea', price: '159' },
          { name: 'Strawberry Iced Tea', price: '159' },
        ],
      },
    ],
  },
];

export interface OrderableVariant {
  key: string;
  label: string;
  price: number;
}

export interface OrderableMenuItem {
  id: string;
  menuKind: 'food' | 'beverages';
  groupTitle: string;
  filterGroup: string;
  name: string;
  dietary?: DietaryType;
  note?: string;
  variants: OrderableVariant[];
}

function slugifyKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function parseSinglePriceVariants(
  item: SinglePriceMenuItem,
  baseId: string
): OrderableVariant[] {
  if (!item.price.includes('/')) {
    const parsed = Number(item.price.trim());
    return [
      {
        key: `${baseId}::std`,
        label: 'Regular',
        price: Number.isFinite(parsed) ? parsed : 0,
      },
    ];
  }

  const priceParts = item.price
    .split('/')
    .map((p) => Number(p.trim()))
    .filter((n) => Number.isFinite(n));

  let labels: string[] = [];
  if (item.note && item.note.includes('/')) {
    labels = item.note.split('/').map((s) => s.trim());
  } else if (item.name.includes('(') && item.name.includes('/')) {
    const inner = item.name.slice(item.name.indexOf('(') + 1, item.name.indexOf(')'));
    labels = inner.split('/').map((s) => s.trim());
  }

  return priceParts.map((price, idx) => {
    const label = labels[idx] || `Option ${idx + 1}`;
    return {
      key: `${baseId}::${slugifyKey(label)}`,
      label,
      price,
    };
  });
}

function groupsToOrderable(
  groups: MenuGroup[],
  menuKind: 'food' | 'beverages'
): OrderableMenuItem[] {
  const result: OrderableMenuItem[] = [];

  for (const group of groups) {
    if (group.layout === 'single' && group.subSections) {
      for (const sub of group.subSections) {
        for (const item of sub.items) {
          const baseId = `${menuKind}-${group.id}-${slugifyKey(item.name)}`;
          result.push({
            id: baseId,
            menuKind,
            groupTitle: group.title,
            filterGroup: group.filterGroup,
            name: item.name,
            dietary: item.dietary || sub.dietary,
            note: item.note,
            variants: parseSinglePriceVariants(item, baseId),
          });
        }
      }
    } else if (group.layout === 'matrix' && group.columns && group.matrixRows) {
      for (const row of group.matrixRows) {
        const baseId = `${menuKind}-${group.id}-${slugifyKey(row.name)}`;
        const variants: OrderableVariant[] = [];
        row.prices.forEach((p, idx) => {
          if (p !== null) {
            const num = Number(p);
            const colLabel = group.columns?.[idx] || `Option ${idx + 1}`;
            if (Number.isFinite(num)) {
              variants.push({
                key: `${baseId}::${slugifyKey(colLabel)}`,
                label: colLabel,
                price: num,
              });
            }
          }
        });
        if (variants.length > 0) {
          result.push({
            id: baseId,
            menuKind,
            groupTitle: group.title,
            filterGroup: group.filterGroup,
            name: row.name,
            dietary: row.dietary,
            note: row.note,
            variants,
          });
        }
      }
    }
  }

  return result;
}

export const ORDERABLE_MENU_ITEMS: OrderableMenuItem[] = [
  ...groupsToOrderable(FOOD_MENU_GROUPS, 'food'),
  ...groupsToOrderable(BEVERAGES_MENU_GROUPS, 'beverages'),
];

