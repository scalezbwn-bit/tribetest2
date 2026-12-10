import { useState, type FormEvent } from 'react';
import { ArrowRight, CalendarCheck2, MapPin, Phone } from 'lucide-react';
import { CAFE_CONTACT, CRAFT_PILLARS } from '../data/cafeData';
import type { CloudMemberPass } from '../lib/tribePassService';

export interface TableReservation {
  confirmationCode: string;
  name: string;
  email: string;
  date: string;
  timeSlot: string;
  partySize: number;
  seating: string;
}

interface ReservationSectionProps {
  savedReservation: TableReservation | null;
  memberPass: CloudMemberPass | null;
  onReserve: (reservation: TableReservation) => void;
  onCancelReservation: () => void;
  onOpenAbout: () => void;
  onOpenRewards: () => void;
}

const TIME_SLOTS = ['1:30 PM', '4:00 PM', '7:00 PM', '9:00 PM'];
const SEATING_AREAS = ['Cushioned Booth', 'Lounge Corner', 'Group Dining Table'];

function getDefaultDate(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

export function ReservationSection({
  savedReservation,
  memberPass,
  onReserve,
  onCancelReservation,
  onOpenAbout,
  onOpenRewards,
}: ReservationSectionProps) {
  const [partySize, setPartySize] = useState(2);
  const [seating, setSeating] = useState(SEATING_AREAS[0]);
  const [date, setDate] = useState(getDefaultDate);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[2]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Please enter the guest name for the reservation.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address for your booking confirmation.');
      return;
    }

    if (!date) {
      setError('Please select a reservation date.');
      return;
    }

    setError('');
    const confirmationCode = `TRB-${Math.floor(1000 + Math.random() * 9000)}`;
    onReserve({
      confirmationCode,
      name: trimmedName,
      email: trimmedEmail,
      date,
      timeSlot,
      partySize,
      seating,
    });
    setName('');
    setEmail('');
  };

  return (
    <section id="contact" className="bg-[#181412] text-[#F8F8F6] py-20 lg:py-24">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Column: Contact Us & About The Tribe */}
          <div className="lg:col-span-6 space-y-10">
            <div className="space-y-4">
              <p className="text-xs tracking-[0.04em] text-zinc-400">
                Contact Us &amp; About The Tribe
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
                Eat. Vibe. Belong. in the heart of Perbirhata.
              </h2>
              <p className="text-base text-zinc-300 leading-relaxed max-w-xl">
                Located along Sadharghat Road in Alisha, The Tribe brings together continental favorites, Indo-Chinese starters, and cafe beverages in a warm contemporary lounge.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4 text-sm">
                <a
                  href={CAFE_CONTACT.phoneHref}
                  className="inline-flex items-center gap-2 text-white font-medium hover:underline tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#D6B08E]" aria-hidden="true" />
                  {CAFE_CONTACT.phoneDisplay}
                </a>
                <span className="text-zinc-600" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-2 text-zinc-300">
                  <MapPin className="w-4 h-4 text-[#D6B08E]" aria-hidden="true" />
                  Sundaram Building, Bardhaman 713103
                </span>
              </div>
            </div>

            <div className="divide-y divide-zinc-800 border-y border-zinc-800">
              {CRAFT_PILLARS.map((pillar) => (
                <div key={pillar.number} className="py-5 space-y-1.5">
                  <h3 className="font-display text-lg font-semibold text-white">
                    <span className="font-mono text-sm text-zinc-400 mr-2 tabular-nums">
                      {pillar.number}
                    </span>
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-zinc-300 leading-relaxed">{pillar.body}</p>
                  <p className="text-xs font-mono text-zinc-400 pt-1 tabular-nums">
                    {pillar.metric}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={onOpenAbout}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D6B08E] hover:underline whitespace-nowrap cursor-pointer"
              >
                Read About The Tribe &amp; Founders
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Column: Table Reservation Form */}
          <div
            id="reserve"
            className="lg:col-span-6 bg-[#211B18] border border-zinc-800 rounded-xl p-6 sm:p-8 space-y-6"
          >
            <div className="space-y-2">
              <p className="text-xs text-zinc-400">Table Reservation</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                Reserve a Table
              </h2>
              <p className="text-sm text-zinc-300">
                Walk-ins are welcome daily from 1:00 PM. Book ahead for evening group seating, birthdays, or weekend dinners, or call {CAFE_CONTACT.phoneDisplay}.
              </p>
            </div>

            {savedReservation ? (
              <div className="bg-[#181412] border border-zinc-700 rounded-lg p-6 space-y-5">
                <div className="flex items-start gap-3">
                  <CalendarCheck2
                    className="w-5 h-5 text-[#D6B08E] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-white">
                      Reservation Request Saved ({savedReservation.confirmationCode})
                    </h3>
                    <p className="text-sm text-zinc-300">
                      Table preference ({savedReservation.seating}) noted for {savedReservation.name}.
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-800 text-sm">
                  <div>
                    <dt className="text-xs text-zinc-400">Date</dt>
                    <dd className="text-white font-medium tabular-nums mt-0.5">
                      {savedReservation.date}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-400">Arrival Time</dt>
                    <dd className="text-white font-medium tabular-nums mt-0.5">
                      {savedReservation.timeSlot}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-400">Party Size</dt>
                    <dd className="text-white font-medium tabular-nums mt-0.5">
                      {savedReservation.partySize}{' '}
                      {savedReservation.partySize === 1 ? 'Guest' : 'Guests'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-400">Seating</dt>
                    <dd className="text-white font-medium mt-0.5">{savedReservation.seating}</dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={onCancelReservation}
                  className="w-full min-h-[44px] px-4 py-2.5 border border-zinc-700 hover:border-zinc-500 text-zinc-200 text-sm font-medium rounded-md transition-colors cursor-pointer"
                >
                  Modify or Cancel Reservation
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="reserve-date"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Date
                    </label>
                    <input
                      id="reserve-date"
                      type="date"
                      value={date}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#181412] border border-zinc-700 text-white rounded-md focus:border-[#D6B08E] focus:outline-none tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reserve-guests"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Party Size
                    </label>
                    <select
                      id="reserve-guests"
                      value={partySize}
                      onChange={(e) => setPartySize(Number(e.target.value))}
                      className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#181412] border border-zinc-700 text-white rounded-md focus:border-[#D6B08E] focus:outline-none tabular-nums"
                    >
                      {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                        <option key={num} value={num}>
                          {num} {num === 1 ? 'Guest' : 'Guests'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-zinc-300">Arrival Time</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={`min-h-[44px] px-2 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                          timeSlot === slot
                            ? 'bg-[#523018] border-[#784826] text-white'
                            : 'bg-[#181412] border-zinc-700 text-zinc-300 hover:border-zinc-500'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-zinc-300">Seating Area</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {SEATING_AREAS.map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => setSeating(area)}
                        className={`min-h-[44px] px-3 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                          seating === area
                            ? 'bg-[#523018] border-[#784826] text-white'
                            : 'bg-[#181412] border-zinc-700 text-zinc-300 hover:border-zinc-500'
                        }`}
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="reserve-name"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Guest Name
                    </label>
                    <input
                      id="reserve-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#181412] border border-zinc-700 text-white placeholder:text-zinc-500 rounded-md focus:border-[#D6B08E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reserve-email"
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="reserve-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#181412] border border-zinc-700 text-white placeholder:text-zinc-500 rounded-md focus:border-[#D6B08E] focus:outline-none"
                    />
                  </div>
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-red-400">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[46px] px-6 py-3 bg-[#523018] hover:bg-[#6A4021] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                >
                  Confirm Table Reservation
                </button>

                <div className="pt-3 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-zinc-400">
                    {memberPass
                      ? `Tribe Pass active: ${memberPass.memberId} (${memberPass.balance} Tokens)`
                      : 'Want to collect TR!BE Tokens toward free upcoming merch?'}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenRewards}
                    className="font-semibold text-[#D6B08E] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    {memberPass ? 'Open My Tribe Pass →' : 'Become a Member →'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
