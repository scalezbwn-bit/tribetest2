export type MenuCategory =
  | 'All'
  | 'Pasta, Pizza & Bites'
  | 'Starters & Chinese'
  | 'Coffee & Shakes'
  | 'Mocktails & Coolers';

export interface MenuItemOption {
  label: string;
  choices: {
    name: string;
    priceDelta: number;
  }[];
}

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'All'>;
  originMeta: string;
  description: string;
  tastingNotes: string;
  price: number;
  image?: string;
  imageAlt?: string;
  typographicBadge?: string;
  roastLevel?: string;
  elevation?: string;
  motif?: 'espresso' | 'tea' | 'pastry' | 'beans';
  availabilityNote?: string;
  options: MenuItemOption[];
}

export interface EventItem {
  id: string;
  title: string;
  scheduleNote: string;
  description: string;
  format: string;
}

export interface MerchItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  spec: string;
  variant: 'tee' | 'mug' | 'tote' | 'coaster';
}

export const LOGO_IMAGE = {
  src: '/assets/tribe-logo.svg',
  alt: 'The Tribe | Eat. Vibe. Belong. dot-matrix logo',
};

export const HEADER_LOGO_IMAGE = {
  src: '/assets/tribe-logo-header.svg',
  alt: 'The Tribe',
};

export const HERO_IMAGE = {
  src: '/src/assets/images/tribe_hero_dining_1796755163209.jpg',
  alt: 'Cozy contemporary evening interior of The Tribe with warm pendant lights, cushioned booths, and coffee bar',
};

export const CAFE_CONTACT = {
  name: 'The Tribe',
  tagline: 'Eat. Vibe. Belong.',
  phoneDisplay: '+91 82500 31771',
  phoneHref: 'tel:+918250031771',
  whatsappNumber: '918250031771',
  addressLine1: 'Sundaram Building, More, Perbirhata',
  addressLine2: 'Sadharghat Road, Alisha (near Old LIC Office)',
  cityPin: 'Bardhaman, West Bengal 713103',
  hoursWeek: 'Mon – Fri & Sun: 1:00 PM – 11:00 PM',
  hoursSat: 'Saturday: 1:00 PM – 10:30 PM',
};

export const CAFE_INFO_STRIP = [
  {
    label: 'Opening Hours',
    value: '1:00 PM – 11:00 PM',
    detail: 'Sat: 1:00 PM – 10:30 PM · Open Daily',
  },
  {
    label: 'Location',
    value: 'Sundaram Building, Perbirhata',
    detail: 'Sadharghat Rd, Alisha, Bardhaman 713103',
  },
  {
    label: 'Order by Call',
    value: '+91 82500 31771',
    detail: 'Call & send delivery address on WhatsApp',
  },
  {
    label: 'Kitchen & Bar',
    value: 'Food & Beverages',
    detail: 'Continental, Chinese, Tandoor, Coffee & Mocktails',
  },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'creamy-alfredo-pasta',
    name: 'Penne Alfredo',
    category: 'Pasta, Pizza & Bites',
    originMeta: 'Pasta · Veg / Chicken',
    description:
      'Penne tossed in creamy parmesan white sauce with herbs and garlic notes (Veg ₹339 / Chicken ₹389).',
    tastingNotes: 'Aged parmesan, garlic herbs, cracked pepper',
    price: 339,
    image: '/src/assets/images/tribe_pasta_alfredo_1796755163121.jpg',
    imageAlt: 'Creamy white sauce penne alfredo pasta with olives and herbs beside toasted garlic bread',
    options: [
      {
        label: 'Preparation',
        choices: [
          { name: 'Veg', priceDelta: 0 },
          { name: 'Chicken', priceDelta: 50 },
        ],
      },
    ],
  },
  {
    id: 'pan-tossed-chilli-chicken',
    name: 'Chilli Chicken',
    category: 'Starters & Chinese',
    originMeta: 'Chinese Sides · Paneer / Chicken / Fish',
    description:
      'Wok-tossed chilli gravy or dry preparation with bell peppers, onions, and scallions (Paneer / Chicken ₹339 · Fish ₹459).',
    tastingNotes: 'Smoky wok sear, roasted garlic, green chilli',
    price: 339,
    image: '/src/assets/images/tribe_chilli_chicken_1796755162937.jpg',
    imageAlt: 'Indo-Chinese pan-tossed chilli chicken with bell peppers and scallions on a dark stoneware platter',
    options: [
      {
        label: 'Protein',
        choices: [
          { name: 'Chicken / Paneer', priceDelta: 0 },
          { name: 'Fish', priceDelta: 120 },
        ],
      },
    ],
  },
  {
    id: 'farmhouse-cheesy-pizza',
    name: 'Veg Farmhouse Pizza',
    category: 'Pasta, Pizza & Bites',
    originMeta: 'Pizza · Regular / Medium / Large',
    description:
      'Hand-stretched crust with fresh vegetables and mozzarella in Cheese Burst, Thin Crust, or Regular (₹269 / ₹379 / ₹479).',
    tastingNotes: 'Crisp crust, sweet basil, melted mozzarella',
    price: 269,
    image: '/src/assets/images/tribe_loaded_pizza_1796755162978.jpg',
    imageAlt: 'Freshly baked thin-crust cheesy farmhouse pizza on a timber serving board',
    options: [
      {
        label: 'Size',
        choices: [
          { name: 'Regular', priceDelta: 0 },
          { name: 'Medium', priceDelta: 110 },
          { name: 'Large', priceDelta: 210 },
        ],
      },
    ],
  },
  {
    id: 'tribe-cappuccino-cold-coffee',
    name: 'House Cappuccino & Cold Coffee',
    category: 'Coffee & Shakes',
    originMeta: 'Espresso Bar · Hot or Chilled',
    description:
      'Freshly pulled espresso balanced with steamed microfoam for a warm cappuccino or blended thick over ice for classic cafe cold coffee.',
    tastingNotes: 'Roasted cocoa, toasted hazelnut, creamy froth',
    price: 160,
    image: '/src/assets/images/tribe_coffee_cappuccino_1796755163224.jpg',
    imageAlt: 'Hot cappuccino with rosetta foam art beside a tall iced cold coffee glass on an oak table',
    options: [
      {
        label: 'Serve Style',
        choices: [
          { name: 'Hot Cappuccino', priceDelta: 0 },
          { name: 'Classic Cold Coffee', priceDelta: 20 },
        ],
      },
    ],
  },
  {
    id: 'fresh-mint-virgin-mojito',
    name: 'Fresh Mint Virgin Mojito',
    category: 'Mocktails & Coolers',
    originMeta: 'Chilled Mocktail · Muddled to Order',
    description:
      'Hand-muddled garden mint leaves, fresh lime wedges, raw cane syrup, and sparkling fizz served tall over crushed ice.',
    tastingNotes: 'Crisp garden mint, bright lime zest, sparkling finish',
    price: 150,
    image: '/src/assets/images/tribe_mint_mojito_1796755163613.jpg',
    imageAlt: 'Tall glass of fresh mint virgin mojito mocktail with crushed ice and lime wedges',
    options: [
      {
        label: 'Flavor Variation',
        choices: [
          { name: 'Classic Lime & Mint', priceDelta: 0 },
          { name: 'Blue Lagoon / Green Apple', priceDelta: 20 },
        ],
      },
    ],
  },
  {
    id: 'crispy-chilli-baby-corn',
    name: 'Crispy Chilli Baby Corn',
    category: 'Starters & Chinese',
    originMeta: 'Indo-Chinese · Wok-Tossed Veg',
    description:
      'Golden batter-fried baby corn spears tossed with crushed black pepper, ginger, spring onions, and tangy Schezwan glaze.',
    tastingNotes: 'Crisp crunch, ginger-garlic heat, sweet soy',
    price: 220,
    typographicBadge: '06',
    roastLevel: 'High-Flame Wok',
    elevation: 'Shareable Plate',
    motif: 'pastry',
    options: [
      {
        label: 'Spice Preference',
        choices: [
          { name: 'Medium Spice', priceDelta: 0 },
          { name: 'Extra Schezwan', priceDelta: 0 },
        ],
      },
    ],
  },
  {
    id: 'hakka-noodles-combo',
    name: 'Wok Hakka Noodles & Manchurian Bowl',
    category: 'Starters & Chinese',
    originMeta: 'Main Combo · Single or Sharing',
    description:
      'Smoky street-style Hakka noodles stir-fried with julienned cabbage and carrots, paired with savory vegetable or chicken Manchurian gravy.',
    tastingNotes: 'Toasted sesame oil, white pepper, savory soy',
    price: 280,
    typographicBadge: '07',
    roastLevel: 'Dinner Favorite',
    elevation: 'Full Meal',
    motif: 'pastry',
    options: [
      {
        label: 'Protein',
        choices: [
          { name: 'Veg Manchurian', priceDelta: 0 },
          { name: 'Egg & Chicken Hakka', priceDelta: 50 },
        ],
      },
    ],
  },
  {
    id: 'belgian-chocolate-shake',
    name: 'Thick Belgian Chocolate Shake',
    category: 'Coffee & Shakes',
    originMeta: 'Creamery Shake · Tall Glass',
    description:
      'Velvety dark chocolate ice cream spun with chilled milk, cocoa fudge drizzle, and shaved chocolate curls.',
    tastingNotes: 'Rich dark cocoa, sweet cream, fudge finish',
    price: 190,
    typographicBadge: '08',
    roastLevel: 'Chilled Blend',
    elevation: '350 ml Glass',
    motif: 'espresso',
    options: [
      {
        label: 'Add-ons',
        choices: [
          { name: 'Classic Belgian Cocoa', priceDelta: 0 },
          { name: 'Oreo Crunch / Hazelnut', priceDelta: 30 },
        ],
      },
    ],
  },
  {
    id: 'crispy-chicken-burger-fries',
    name: 'Crispy Herb Burger & Peri-Peri Fries',
    category: 'Pasta, Pizza & Bites',
    originMeta: 'Quick Bites · Brioche Bun',
    description:
      'Crunchy spiced fillet layered with cheddar melt, crisp iceberg lettuce, and house garlic mayo, served with seasoned peri-peri fries.',
    tastingNotes: 'Smoky peri-peri, melted cheddar, toasted brioche',
    price: 240,
    typographicBadge: '09',
    roastLevel: 'Griddle Fresh',
    elevation: 'Served with Fries',
    motif: 'beans',
    options: [
      {
        label: 'Patty Choice',
        choices: [
          { name: 'Crispy Veg & Cheese', priceDelta: 0 },
          { name: 'Crispy Chicken Fillet', priceDelta: 30 },
        ],
      },
    ],
  },
];

export const UPCOMING_EVENTS: EventItem[] = [
  {
    id: 'acoustic-fridays',
    title: 'Acoustic Sessions at The Tribe',
    scheduleNote: 'Coming Soon · Friday Evenings',
    description:
      'Unplugged indie, Bengali folk-fusion, and acoustic guitar sets under warm pendant lights with special evening snack platters.',
    format: 'Live Music · Indoor Lounge',
  },
  {
    id: 'open-mic-poetry',
    title: 'Perbirhata Open Mic & Storytelling',
    scheduleNote: 'Coming Soon · Bi-Weekly Saturdays',
    description:
      'An intimate stage for local poets, storytellers, stand-up comics, and singer-songwriters across Bardhaman.',
    format: 'Community Stage · Open Entry',
  },
  {
    id: 'weekend-board-adda',
    title: 'Sunday Tabletop & Match Screenings',
    scheduleNote: 'Coming Soon · Sunday Afternoons',
    description:
      'Board game tables, group trivia, and big-screen sports nights paired with shareable fries, pizzas, and chilled mocktails.',
    format: 'Social Hangout · Group Tables',
  },
];

export const MERCH_ITEMS: MerchItem[] = [
  {
    id: 'tribe-heavyweight-tee',
    name: 'The TR!BE Heavyweight Crew Tee',
    category: 'Apparel · Limited Batch',
    price: 699,
    description:
      '240 GSM combed cotton relaxed-fit t-shirt featuring our espresso brown TR!BE chest mark and EAT. VIBE. BELONG. back print.',
    spec: 'Sizes S / M / L / XL · Off-White & Espresso',
    variant: 'tee',
  },
  {
    id: 'tribe-stoneware-mug',
    name: 'The Tribe Ceramic Dining Mug',
    category: 'Drinkware · In-Cafe Exclusive',
    price: 399,
    description:
      'Matte speckle stoneware 320 ml mug stamped with the TR!BE emblem, sized for morning filter coffee or evening chai.',
    spec: '320 ml · Microwave & Dishwasher Safe',
    variant: 'mug',
  },
  {
    id: 'tribe-canvas-tote',
    name: 'Eat. Vibe. Belong. Canvas Tote',
    category: 'Carry · Everyday Cotton',
    price: 349,
    description:
      'Heavy natural 12 oz canvas tote with reinforced shoulder straps built for campus books, vinyls, or daily errands around Bardhaman.',
    spec: '12 oz Natural Canvas · Espresso Screenprint',
    variant: 'tote',
  },
  {
    id: 'tribe-coaster-pack',
    name: 'The Tribe Cork Coaster & Sticker Set',
    category: 'Tabletop · Collectibles',
    price: 199,
    description:
      'Four laser-etched cork coasters paired with die-cut vinyl stickers of the TR!BE spoon-and-fork crest.',
    spec: '4 Coasters + 4 Matte Vinyl Stickers',
    variant: 'coaster',
  },
];

export const CRAFT_PILLARS = [
  {
    number: '01.',
    title: 'Multi-Cuisine Kitchen',
    body: 'From creamy continental pastas and thin-crust pizzas to wok-tossed Indo-Chinese starters and tandoor kebabs, every plate is cooked fresh to order.',
    metric: 'Veg & Non-Veg · Cooked to Order',
  },
  {
    number: '02.',
    title: 'Coffee Bar, Shakes & Coolers',
    body: 'Pair evening conversations with steaming cappuccinos, thick Belgian chocolate shakes, boba drinks, or tall mint mojito coolers muddled at the bar.',
    metric: 'Espresso · Thick Shakes · Fresh Mocktails',
  },
  {
    number: '03.',
    title: 'Eat. Vibe. Belong.',
    body: 'Situated at Sundaram Building near Old LIC Office, our warm lighting and cushioned booths welcome friends, families, and weekend gatherings.',
    metric: '1:00 PM – 11:00 PM · Sadharghat Road, Bardhaman',
  },
];

export const FOUNDERS_STORY = {
  headline: 'Built in Perbirhata as an everyday cafe and dining room.',
  lead: 'The Tribe started with a clear goal from its founders: give people in Bardhaman a calm, well-lit dining room where students, friends, and families can share a meal without feeling rushed.',
  pillars: [
    {
      title: 'The Founders’ Vision',
      text: 'Built at Sundaram Building, More, Perbirhata, the founders wanted a local room that pairs straightforward multi-cuisine cooking with comfortable booth seating for unhurried dining.',
    },
    {
      title: 'Why “Eat. Vibe. Belong.”',
      text: 'Food brings people to the table, warm lighting sets a relaxed pace, and attentive counter service makes every visit easy. That simple idea guides each plate and upcoming event at The Tribe.',
    },
    {
      title: 'Community & Upcoming Nights',
      text: 'Alongside daily service from 1:00 PM to 11:00 PM, the founders are planning local acoustic music evenings, open mics, and official TR!BE merchandise drops in Bardhaman.',
    },
  ],
};
