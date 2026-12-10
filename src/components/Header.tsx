import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { HEADER_LOGO_IMAGE } from '../data/cafeData';
import type { CloudMemberPass } from '../lib/tribePassService';
import { SafeImage } from './SafeImage';

export type ActivePage =
  | 'home'
  | 'menu'
  | 'rewards'
  | 'events'
  | 'order'
  | 'merchandise'
  | 'about'
  | 'privacy'
  | 'terms';

interface HeaderProps {
  activePage: ActivePage;
  memberPass: CloudMemberPass | null;
  onNavigate: (page: ActivePage, sectionId?: string) => void;
}

const NAV_ITEMS: { label: string; page: ActivePage; sectionId?: string }[] = [
  { label: 'Home', page: 'home', sectionId: 'top' },
  { label: 'Menu', page: 'menu' },
  { label: 'Reserve Table', page: 'home', sectionId: 'reserve' },
  { label: 'Rewards', page: 'rewards' },
  { label: 'Events', page: 'events' },
  { label: 'Order', page: 'order' },
  { label: 'Merch', page: 'merchandise' },
  { label: 'About', page: 'about' },
];

export function Header({ activePage, memberPass, onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (page: ActivePage, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(page, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F8F6]/95 backdrop-blur-sm border-b border-zinc-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand logo mark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home', 'top')}
          aria-label="The Tribe Home"
          className="shrink-0 cursor-pointer flex items-center py-1"
        >
          <SafeImage
            src={HEADER_LOGO_IMAGE.src}
            alt={HEADER_LOGO_IMAGE.alt}
            fallbackLabel="The Tribe"
            className="h-6 sm:h-7 w-auto object-contain"
          />
        </button>

        {/* Zone 2: Short single-line top navigation buttons */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-3 lg:gap-5 xl:gap-6 text-xs lg:text-sm font-medium text-zinc-600"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.sectionId === 'reserve'
                ? false
                : activePage === item.page;
            return (
              <button
                key={`${item.page}-${item.label}`}
                type="button"
                onClick={() => handleLinkClick(item.page, item.sectionId)}
                className={`hover:text-[#141413] underline-offset-4 hover:underline transition-colors duration-150 whitespace-nowrap shrink-0 py-2 cursor-pointer ${
                  isActive ? 'text-[#523018] font-semibold underline' : ''
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Become Member / My Tribe Pass + mobile drawer trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('rewards')}
            className="px-3.5 sm:px-4 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-white bg-[#523018] hover:bg-[#3F2412] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {memberPass ? 'My Tribe Pass' : 'Become Member'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-zinc-300 text-[#141413] hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-zinc-200 bg-[#F8F8F6] px-4 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.sectionId === 'reserve'
                ? false
                : activePage === item.page;
            return (
              <button
                key={`${item.page}-${item.label}`}
                type="button"
                onClick={() => handleLinkClick(item.page, item.sectionId)}
                className={`text-left px-2 py-3 text-sm font-medium border-b border-zinc-200/70 last:border-b-0 cursor-pointer ${
                  isActive ? 'text-[#523018] font-semibold' : 'text-zinc-800 hover:text-[#523018]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
