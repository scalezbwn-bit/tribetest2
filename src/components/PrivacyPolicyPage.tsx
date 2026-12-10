import { ArrowLeft } from 'lucide-react';
import { CAFE_CONTACT } from '../data/cafeData';

interface PrivacyPolicyPageProps {
  onBackHome: (sectionId?: string) => void;
}

export function PrivacyPolicyPage({ onBackHome }: PrivacyPolicyPageProps) {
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
          Privacy Policy
        </h1>
        <p className="text-sm text-zinc-600">
          Effective Date: December 2026 · {CAFE_CONTACT.addressLine1}, {CAFE_CONTACT.cityPin}
        </p>
      </header>

      <div className="py-10 space-y-8 text-sm text-zinc-700 leading-relaxed">
        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            1. Information We Collect
          </h2>
          <p>
            You can browse menus, cafe hours, and contact information on The Tribe website without creating an account. We only collect personal details when you choose to use specific features:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <span className="font-medium text-[#141413]">Tribe Pass (Google Sign-In):</span> If you sign in with Google to activate a Tribe Pass, we store your name, Google email address, Google User UID, generated Tribe Pass ID, optional phone or WhatsApp number you add, and your token transaction ledger in Google Firebase Firestore.
            </li>
            <li>
              <span className="font-medium text-[#141413]">Table Reservations &amp; Launch Alerts:</span> Table booking preferences on the home page and optional email reminder entries on the Events and Merchandise pages are saved locally in your browser&apos;s storage so your details stay visible on your device.
            </li>
            <li>
              <span className="font-medium text-[#141413]">Call &amp; WhatsApp Orders:</span> Address notes entered in the WhatsApp delivery helper are formatted on your device so you can send them directly to our cafe phone number ({CAFE_CONTACT.phoneDisplay}) via WhatsApp.
            </li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            2. How We Use Your Information
          </h2>
          <p>Information provided by guests is used strictly for operating The Tribe&apos;s services:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Maintaining your TR!BE Reward Token balance and transaction history across sessions.</li>
            <li>Identifying your Tribe Pass at counter billing or on phone and WhatsApp delivery orders.</li>
            <li>Confirming table seating preferences and delivery addresses shared by you.</li>
          </ul>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            3. Data Storage &amp; Security
          </h2>
          <p>
            Tribe Pass accounts and token records are stored in Google Firebase Authentication and Cloud Firestore with access rules restricting private contact records to the signed-in account holder and authorized cafe counter staff. We do not sell, rent, or trade guest data to third-party advertisers.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            4. Your Choices &amp; Deletion Requests
          </h2>
          <p>
            You may sign out of your Tribe Pass at any time from the Rewards page, edit your display name and phone number, or clear local browser data for table reservations and alert emails directly on your device. To request deletion of your Tribe Pass account records, contact us directly at our Perbirhata cafe counter, call{' '}
            <a href={CAFE_CONTACT.phoneHref} className="font-medium text-[#523018] hover:underline">
              {CAFE_CONTACT.phoneDisplay}
            </a>
            , or email{' '}
            <a
              href="mailto:shamimkhan66051@gmail.com"
              className="font-medium text-[#523018] hover:underline"
            >
              shamimkhan66051@gmail.com
            </a>
            .
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            5. Contact Us
          </h2>
          <p>
            {CAFE_CONTACT.name}, {CAFE_CONTACT.addressLine1}, {CAFE_CONTACT.addressLine2},{' '}
            {CAFE_CONTACT.cityPin}. Phone: {CAFE_CONTACT.phoneDisplay}.
          </p>
        </section>
      </div>
    </section>
  );
}
