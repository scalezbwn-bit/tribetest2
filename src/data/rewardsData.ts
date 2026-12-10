export interface RewardCatalogItem {
  id: string;
  title: string;
  category: string;
  tokenCost: number;
  specLabel: string;
  description: string;
  comingSoon: true;
}

export const TOKENS_PER_100_INR = 10;

export const REWARD_CATALOG: RewardCatalogItem[] = [
  {
    id: 'merch-coaster-pack',
    title: 'The Tribe Cork Coaster & Sticker Set',
    category: 'Merchandise · Tabletop',
    tokenCost: 120,
    specLabel: '4 Coasters + 4 Matte Vinyl Stickers',
    description:
      'Claim a complimentary set of laser-etched cork coasters and die-cut TR!BE crest stickers once our first merch drop arrives.',
    comingSoon: true,
  },
  {
    id: 'merch-canvas-tote',
    title: 'Eat. Vibe. Belong. Canvas Tote',
    category: 'Merchandise · Carry',
    tokenCost: 200,
    specLabel: '12 oz Natural Canvas · Espresso Screenprint',
    description:
      'Redeem tokens for a heavy natural cotton tote with reinforced straps, launching soon at Sundaram Building.',
    comingSoon: true,
  },
  {
    id: 'merch-stoneware-mug',
    title: 'The Tribe Ceramic Dining Mug',
    category: 'Merchandise · Drinkware',
    tokenCost: 250,
    specLabel: '320 ml Matte Speckle Stoneware',
    description:
      'Bring home our matte ceramic mug stamped with the official TR!BE emblem when the merchandise counter opens.',
    comingSoon: true,
  },
  {
    id: 'merch-heavyweight-tee',
    title: 'The TR!BE Heavyweight Crew Tee',
    category: 'Merchandise · Apparel',
    tokenCost: 450,
    specLabel: '240 GSM Combed Cotton · S / M / L / XL',
    description:
      'Redeem accumulated tokens for our signature off-white and espresso relaxed-fit crew tee upon official drop.',
    comingSoon: true,
  },
];

export function calculateTokensFromBill(billAmountInr: number): number {
  if (!Number.isFinite(billAmountInr) || billAmountInr < 10) return 0;
  return Math.floor((billAmountInr / 100) * TOKENS_PER_100_INR);
}

export function getMemberTier(lifetimeEarned: number): {
  name: 'Newcomer' | 'Tribe Regular' | 'Tribe Insider';
  nextTierName: string | null;
  tokensToNext: number;
  perkNote: string;
} {
  if (lifetimeEarned >= 500) {
    return {
      name: 'Tribe Insider',
      nextTierName: null,
      tokensToNext: 0,
      perkNote: 'First access when TR!BE Merchandise drops open for token claims.',
    };
  }
  if (lifetimeEarned >= 200) {
    return {
      name: 'Tribe Regular',
      nextTierName: 'Tribe Insider',
      tokensToNext: 500 - lifetimeEarned,
      perkNote: 'Save TR!BE Tokens from every meal toward upcoming café merchandise.',
    };
  }
  return {
    name: 'Newcomer',
    nextTierName: 'Tribe Regular',
    tokensToNext: 200 - lifetimeEarned,
    perkNote: 'Earn 10 Tokens per ₹100 spent to unlock upcoming TR!BE Merchandise for free.',
  };
}
