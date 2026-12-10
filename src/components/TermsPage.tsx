import { ArrowLeft } from 'lucide-react';
import { CAFE_CONTACT } from '../data/cafeData';

interface TermsPageProps {
  onBackHome: (sectionId?: string) => void;
}

export function TermsPage({ onBackHome }: TermsPageProps) {
  return (
    <section className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="mb-8">
        <button
          type="button"
          onClick={() => onBackHome('top')}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-[#141413] transition-colors cursor-pointer py-1"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </button>
      </div>

      <header className="pb-8 border-b border-zinc-200 space-y-3">
        <p className="text-xs text-zinc-500">Legal Information · The Tribe, Bardhaman</p>
        <h1 className="font-display text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.1] tracking-tight text-[#141413]">
          Terms and Conditions
        </h1>
        <p className="text-sm text-zinc-600">
          Effective Date: December 2026 · {CAFE_CONTACT.addressLine1}, {CAFE_CONTACT.cityPin}
        </p>
      </header>

      <div className="py-10 space-y-8 text-sm text-zinc-700 leading-relaxed">
        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            1. Menu Pricing &amp; Taxes
          </h2>
          <p>
            All menu prices listed on this website are in Indian Rupees (INR). As stated on our official menus, 5% GST is added to dining and beverage bills in accordance with applicable government regulations. Menu availability and seasonal items are subject to kitchen stock at our Perbirhata location.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            2. Table Reservations
          </h2>
          <p>
            Table reservation requests submitted through the website record your preferred date, arrival slot, seating zone, and party size. Walk-ins are seated based on availability during operating hours ({CAFE_CONTACT.hoursWeek}; {CAFE_CONTACT.hoursSat}). For urgent group bookings or schedule changes, please call{' '}
            <a href={CAFE_CONTACT.phoneHref} className="font-medium text-[#523018] hover:underline">
              {CAFE_CONTACT.phoneDisplay}
            </a>
            .
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            3. Ordering by Call &amp; WhatsApp
          </h2>
          <p>
            Delivery orders are accepted only after phone confirmation at {CAFE_CONTACT.phoneDisplay} and receipt of your Bardhaman street address and landmark via WhatsApp. Dispatch timing depends on kitchen load, order size, and local delivery distance from Sundaram Building.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            4. Tribe Reward Tokens Program
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              Signed-in members earn 10 TR!BE Tokens per ₹100 spent on qualifying dine-in and call orders when credited by counter staff using their Tribe Pass ID.
            </li>
            <li>
              TR!BE Reward Tokens carry zero cash value, cannot be exchanged for currency, and cannot be redeemed for free food, beverages, or bill discounts.
            </li>
            <li>
              Tokens are redeemable solely for official upcoming TR!BE merchandise items once merchandise distribution opens, subject to item stock.
            </li>
            <li>
              The Tribe reserves the right to adjust token thresholds or revoke passes involved in fraudulent activity.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            5. Website Content &amp; Contact
          </h2>
          <p>
            All logos, brand marks (&ldquo;The Tribe&rdquo;, &ldquo;TR!BE&rdquo;, &ldquo;Eat. Vibe. Belong.&rdquo;), and menu designs belong to The Tribe, Bardhaman. For questions regarding these terms, reach us at{' '}
            <a
              href="mailto:shamimkhan66051@gmail.com"
              className="font-medium text-[#523018] hover:underline"
            >
              shamimkhan66051@gmail.com
            </a>{' '}
            or call {CAFE_CONTACT.phoneDisplay}.
          </p>
        </section>
      </div>
    </section>
  );
}
