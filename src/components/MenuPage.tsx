import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, FileText, Phone, Search, X } from 'lucide-react';
import { CAFE_CONTACT } from '../data/cafeData';
import {
  BEVERAGES_MENU_GROUPS,
  BEVERAGES_MENU_PDF,
  BEVERAGE_FILTER_TABS,
  DietaryType,
  FOOD_FILTER_TABS,
  FOOD_MENU_GROUPS,
  FOOD_MENU_PDF,
  MenuGroup,
} from '../data/fullMenus';

export type MenuKind = 'food' | 'beverages';

interface MenuPageProps {
  menuKind: MenuKind;
  onSwitchMenuKind: (kind: MenuKind) => void;
  onBackHome: (sectionId?: string) => void;
  onOpenOrderByCall: () => void;
}

function DietaryMark({ type }: { type?: DietaryType }) {
  if (!type || type === 'neutral') return null;
  const isVeg = type === 'veg';
  return (
    <span
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-[2px] shrink-0 ${
        isVeg ? 'border-emerald-700' : 'border-red-700'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isVeg ? 'bg-emerald-700' : 'bg-red-700'
        }`}
      />
    </span>
  );
}

export function MenuPage({
  menuKind,
  onSwitchMenuKind,
  onBackHome,
  onOpenOrderByCall,
}: MenuPageProps) {
  const [selectedTab, setSelectedTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setSelectedTab('All');
    setSearchQuery('');
  }, [menuKind]);

  const isFood = menuKind === 'food';
  const tabs = isFood ? FOOD_FILTER_TABS : BEVERAGE_FILTER_TABS;
  const rawGroups = isFood ? FOOD_MENU_GROUPS : BEVERAGES_MENU_GROUPS;
  const pdfHref = isFood ? FOOD_MENU_PDF : BEVERAGES_MENU_PDF;

  const filteredGroups = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return rawGroups
      .filter((group) => selectedTab === 'All' || group.filterGroup === selectedTab)
      .map((group): MenuGroup | null => {
        if (!query) return group;

        const groupTitleMatches = group.title.toLowerCase().includes(query);
        if (groupTitleMatches) return group;

        if (group.layout === 'single' && group.subSections) {
          const filteredSubSections = group.subSections
            .map((sub) => ({
              ...sub,
              items: sub.items.filter(
                (item) =>
                  item.name.toLowerCase().includes(query) ||
                  (item.note && item.note.toLowerCase().includes(query))
              ),
            }))
            .filter((sub) => sub.items.length > 0);

          if (filteredSubSections.length === 0) return null;
          return { ...group, subSections: filteredSubSections };
        }

        if (group.layout === 'matrix' && group.matrixRows) {
          const filteredRows = group.matrixRows.filter(
            (row) =>
              row.name.toLowerCase().includes(query) ||
              (row.note && row.note.toLowerCase().includes(query))
          );
          if (filteredRows.length === 0) return null;
          return { ...group, matrixRows: filteredRows };
        }

        return null;
      })
      .filter((g): g is MenuGroup => g !== null);
  }, [rawGroups, selectedTab, searchQuery]);

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="mb-6">
        <button
          type="button"
          onClick={() => onBackHome('top')}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-[#141413] transition-colors cursor-pointer py-1"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </button>
      </div>

      {/* Single Menu Folder Containing Two Separate Menus */}
      <div
        role="group"
        aria-label="Choose menu inside Menu folder"
        className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8"
      >
        <button
          type="button"
          onClick={() => onSwitchMenuKind('food')}
          className={`text-left px-5 py-4 rounded-xl border transition-colors cursor-pointer ${
            isFood
              ? 'bg-[#523018] border-[#523018] text-white'
              : 'bg-white border-zinc-200 text-[#141413] hover:border-[#523018]'
          }`}
        >
          <div className={`text-xs font-mono tabular-nums ${isFood ? 'text-white/80' : 'text-zinc-500'}`}>
            Menu 01
          </div>
          <div className="font-display text-lg font-semibold mt-0.5">
            Food &amp; Dining Menu
          </div>
          <div className={`text-xs mt-1 ${isFood ? 'text-white/85' : 'text-zinc-600'}`}>
            Appetizers, Tandoor, Pasta, Pizza, Chinese, Mains, Sizzlers &amp; Desserts
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSwitchMenuKind('beverages')}
          className={`text-left px-5 py-4 rounded-xl border transition-colors cursor-pointer ${
            !isFood
              ? 'bg-[#523018] border-[#523018] text-white'
              : 'bg-white border-zinc-200 text-[#141413] hover:border-[#523018]'
          }`}
        >
          <div className={`text-xs font-mono tabular-nums ${!isFood ? 'text-white/80' : 'text-zinc-500'}`}>
            Menu 02
          </div>
          <div className="font-display text-lg font-semibold mt-0.5">
            Beverages Menu
          </div>
          <div className={`text-xs mt-1 ${!isFood ? 'text-white/85' : 'text-zinc-600'}`}>
            Hot Brews, Cold Coffees, Shakes, Boba Drinks, Mocktails, Cold Brew &amp; Iced Tea
          </div>
        </button>
      </div>

      {/* Menu Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-zinc-200">
        <div className="space-y-3 max-w-2xl">
          <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-2">
            <span>The Tribe</span>
            <span aria-hidden="true">·</span>
            <span>Birhata More, Burdwan</span>
            <span aria-hidden="true">·</span>
            <span>5% GST to be added as per Govt Regulations</span>
          </div>
          <h1 className="font-display text-[clamp(2.25rem,4vw,3.25rem)] font-semibold leading-[1.1] tracking-tight text-[#141413] text-balance">
            {isFood ? 'Food & Dining Menu' : 'Beverages Menu'}
          </h1>
          <p className="text-base text-zinc-600 leading-relaxed">
            {isFood
              ? 'Appetizers, soups, dimsums, tandoor kebabs, wraps, pastas, pizzas, Chinese noodles and rice, Indian main courses, chef specials, sizzlers, and desserts.'
              : 'Artisanal teas, hot brews and lattes, cold coffees, thick ice cream shakes, boba drinks, signature mocktails, cold brews, and iced teas.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label={`Search ${isFood ? 'food' : 'beverages'} menu`}
              placeholder={
                isFood ? 'Search tandoor, pizza, momos...' : 'Search latte, boba, mojito...'
              }
              className="w-full pl-10 pr-9 py-2.5 min-h-[44px] text-sm bg-white border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <a
            href={pdfHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] border border-zinc-300 bg-white hover:border-[#523018] text-xs font-medium text-[#141413] rounded-md transition-colors whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-[#523018]" aria-hidden="true" />
            View Official {isFood ? 'Food' : 'Beverages'} Menu PDF
          </a>
        </div>
      </div>

      {/* Section Filter Tabs */}
      <div
        role="tablist"
        aria-label="Menu sections"
        className="flex items-center gap-2 overflow-x-auto py-6"
      >
        {tabs.map((tab) => {
          const active = selectedTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedTab(tab)}
              className={`px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-md border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#523018] border-[#523018] text-white'
                  : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400 hover:text-[#141413]'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Menu Sections */}
      {filteredGroups.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-[#141413]">
            No items match &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="text-sm text-zinc-600">
            Clear your search or switch between the Food &amp; Dining and Beverages menus.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTab('All');
              setSearchQuery('');
            }}
            className="mt-2 px-4 py-2 min-h-[44px] bg-[#523018] text-white text-xs font-medium rounded-md hover:bg-[#3F2412] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {filteredGroups.map((group) => (
            <article
              key={group.id}
              className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-7 space-y-5"
            >
              <div className="pb-3 border-b border-zinc-200 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-2xl font-semibold text-[#523018]">
                  {group.title}
                </h2>
                <span className="text-xs text-zinc-500">INR (₹)</span>
              </div>

              {group.layout === 'single' && group.subSections && (
                <div className="space-y-6">
                  {group.subSections.map((sub, sIdx) => (
                    <div key={`${group.id}-sub-${sIdx}`} className="space-y-3">
                      {sub.label && (
                        <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-zinc-500">
                          <DietaryMark type={sub.dietary} />
                          <span>{sub.label}</span>
                        </div>
                      )}

                      <ul className="divide-y divide-zinc-100">
                        {sub.items.map((item) => (
                          <li
                            key={`${group.id}-${item.name}`}
                            className="py-2.5 flex items-baseline justify-between gap-4"
                          >
                            <div className="space-y-0.5 min-w-0">
                              <div className="flex items-center gap-2">
                                <DietaryMark type={item.dietary} />
                                <span className="text-sm font-medium text-[#141413]">
                                  {item.name}
                                </span>
                              </div>
                              {item.note && (
                                <p className="text-xs text-zinc-500 leading-relaxed">
                                  {item.note}
                                </p>
                              )}
                            </div>

                            <span className="text-sm font-semibold text-[#141413] tabular-nums shrink-0">
                              ₹{item.price}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {group.layout === 'matrix' && group.columns && group.matrixRows && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-200 text-xs text-zinc-500">
                        <th className="py-2 pr-4 font-medium">Item</th>
                        {group.columns.map((col) => (
                          <th
                            key={col}
                            className="py-2 px-2 text-right font-medium whitespace-nowrap"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {group.matrixRows.map((row) => (
                        <tr key={`${group.id}-${row.name}`}>
                          <td className="py-2.5 pr-4">
                            <div className="flex items-center gap-2">
                              <DietaryMark type={row.dietary} />
                              <span className="text-sm font-medium text-[#141413]">
                                {row.name}
                              </span>
                            </div>
                          </td>
                          {row.prices.map((priceVal, pIdx) => (
                            <td
                              key={pIdx}
                              className="py-2.5 px-2 text-right text-sm font-semibold text-[#141413] tabular-nums whitespace-nowrap"
                            >
                              {priceVal !== null ? `₹${priceVal}` : '-'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {group.footerNotes && (
                <div className="pt-4 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-zinc-600">
                  {group.footerNotes.map((fn) => (
                    <div key={fn.heading} className="space-y-1">
                      <div className="font-semibold text-[#141413]">{fn.heading}</div>
                      <div>{fn.items.join(' · ')}</div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Footer note matching PDF + CTA */}
      <div className="mt-14 pt-8 border-t border-zinc-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <p className="text-sm text-zinc-600">
          5% GST to be added as per Govt Regulations. For home delivery, call{' '}
          <a
            href={CAFE_CONTACT.phoneHref}
            className="font-semibold text-[#523018] hover:underline tabular-nums"
          >
            {CAFE_CONTACT.phoneDisplay}
          </a>{' '}
          and share your address on WhatsApp.
        </p>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenOrderByCall}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] border border-zinc-300 bg-white hover:border-[#141413] text-sm font-medium text-[#141413] rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            Order by Call
          </button>
          <button
            type="button"
            onClick={() => onBackHome('reserve')}
            className="px-5 py-2.5 min-h-[44px] bg-[#523018] hover:bg-[#3F2412] text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            Reserve a Table
          </button>
        </div>
      </div>
    </section>
  );
}
