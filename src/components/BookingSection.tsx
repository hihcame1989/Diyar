import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
} from 'lucide-react';
import {
  BOOKING_ENHANCEMENTS,
  formatDisplayDate,
  formatEUR,
  nightsBetween,
  SUITES,
} from '../data/hotelData';
import { useReveal } from '../hooks/useReveal';
import { SafeImage } from './SafeImage';

export interface StayReservation {
  reference: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  suiteId: string;
  enhancements: string[];
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  notes: string;
  totalEUR: number;
}

interface BookingSectionProps {
  selectedSuiteId: string;
  onChangeSuite: (suiteId: string) => void;
  checkIn: string;
  checkOut: string;
  guests: number;
  onChangeDates: (checkIn: string, checkOut: string) => void;
  onChangeGuests: (guests: number) => void;
  confirmedBooking: StayReservation | null;
  onConfirmBooking: (booking: StayReservation) => void;
  onResetBooking: () => void;
  onOpenItinerary: () => void;
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function toISO(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  selectedSuiteId,
  onChangeSuite,
  checkIn,
  checkOut,
  guests,
  onChangeDates,
  onChangeGuests,
  confirmedBooking,
  onConfirmBooking,
  onResetBooking,
  onOpenItinerary,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  // Start calendar cleanly at June 2027 (prime coastal season) or check-in month
  const initialDate = checkIn ? new Date(`${checkIn}T12:00:00`) : new Date(2027, 5, 1);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectedEnhancements, setSelectedEnhancements] = useState<string[]>([]);

  const [guestName, setGuestName] = useState(confirmedBooking?.guestName || '');
  const [guestEmail, setGuestEmail] = useState(confirmedBooking?.guestEmail || '');
  const [guestPhone, setGuestPhone] = useState(confirmedBooking?.guestPhone || '');
  const [notes, setNotes] = useState(confirmedBooking?.notes || '');
  const [formError, setFormError] = useState<string | null>(null);
  const { ref, isVisible } = useReveal(0.08);

  const nights = nightsBetween(checkIn, checkOut);
  const selectedSuite = SUITES.find((s) => s.id === selectedSuiteId) || SUITES[0];

  // Subtle seasonal adjustment: July-Aug high season +12%
  const seasonMultiplier = useMemo(() => {
    if (!checkIn) return 1;
    const month = Number(checkIn.split('-')[1]);
    if (month === 7 || month === 8) return 1.12;
    return 1;
  }, [checkIn]);

  const effectiveRate = Math.round(selectedSuite.rate * seasonMultiplier);
  const accommodationTotal = effectiveRate * Math.max(nights, 0);
  const enhancementsTotal = selectedEnhancements.reduce((sum, id) => {
    const enh = BOOKING_ENHANCEMENTS.find((e) => e.id === id);
    if (!enh) return sum;
    return sum + (enh.billing === 'night' ? enh.price * Math.max(nights, 1) : enh.price);
  }, 0);
  const ecoTaxTotal = Math.max(nights, 0) * guests * 4;
  const grandTotal = accommodationTotal + enhancementsTotal + ecoTaxTotal;

  // Calendar math (Monday-first grid)
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const mondayOffset = (firstDayOfMonth + 6) % 7;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleDayClick = (iso: string) => {
    if (!checkIn || (checkIn && checkOut)) {
      onChangeDates(iso, '');
    } else if (iso <= checkIn) {
      onChangeDates(iso, '');
    } else {
      onChangeDates(checkIn, iso);
    }
  };

  const toggleEnhancement = (id: string) => {
    setSelectedEnhancements((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const eligibleSuites = SUITES.filter((s) => s.maxGuests >= guests);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || guestName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (nights < 2) {
      setFormError('Please select a minimum stay of 2 nights.');
      return;
    }
    setFormError(null);
    const refNumber = `SOL-${Math.floor(1000 + Math.random() * 8999)}`;
    onConfirmBooking({
      reference: refNumber,
      checkIn,
      checkOut,
      guests,
      suiteId: selectedSuite.id,
      enhancements: selectedEnhancements,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      guestPhone: guestPhone.trim(),
      notes: notes.trim(),
      totalEUR: grandTotal,
    });
  };

  return (
    <section
      id="booking"
      ref={ref}
      className="no-print py-20 md:py-28 bg-[#F9F6F0] border-t border-[#D8CFC0]"
    >
      <div className={`max-w-7xl mx-auto px-6 md:px-10 reveal ${isVisible ? 'is-visible' : ''}`}>
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#D8CFC0]">
          <div className="max-w-xl">
            <p className="text-xs tracking-[0.16em] uppercase text-[#787063] mb-3">
              Reservations
            </p>
            <h2 className="font-editorial text-4xl md:text-5xl font-medium leading-[1.08] text-[#221F1A]">
              Plan Your Coastal Stay
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#5C5449]">
              Minimum two-night stays April through October. Daily breakfast, cove mooring access,
              and flexible date changes up to 14 days before arrival.
            </p>
          </div>

          {!confirmedBooking && (
            <div className="flex items-center gap-6 text-sm" role="navigation" aria-label="Booking steps">
              {[
                { n: 1 as const, label: '01. Dates' },
                { n: 2 as const, label: '02. Suite' },
                { n: 3 as const, label: '03. Details' },
              ].map((item) => {
                const active = step === item.n;
                const done = step > item.n;
                return (
                  <button
                    key={item.n}
                    type="button"
                    onClick={() => {
                      if (item.n === 1 || nights >= 2) setStep(item.n);
                    }}
                    className={`pb-1 border-b whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? 'text-[#221F1A] border-[#2B413A] font-medium'
                        : done
                        ? 'text-[#2B413A] border-transparent'
                        : 'text-[#787063] border-transparent'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Confirmed State */}
        {confirmedBooking ? (
          <div className="mt-10 bg-[#F4EFE6] border border-[#D8CFC0] p-8 md:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#2B413A]">
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Reservation Request Saved · Ref {confirmedBooking.reference}</span>
                </div>
                <h3 className="font-editorial text-3xl md:text-4xl font-medium text-[#221F1A]">
                  We look forward to welcoming you, {confirmedBooking.guestName}.
                </h3>
                <p className="text-[15px] leading-relaxed text-[#5C5449] max-w-xl">
                  Your stay request for{' '}
                  <strong className="font-medium text-[#221F1A]">
                    {SUITES.find((s) => s.id === confirmedBooking.suiteId)?.name}
                  </strong>{' '}
                  has been saved locally in this browser. Your dates and guest details are now linked
                  directly to the Itinerary Builder below so you can export a printable PDF.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-3">
                  <button
                    type="button"
                    onClick={onOpenItinerary}
                    className="px-5 py-3 text-sm font-medium bg-[#2B413A] text-[#F9F6F0] hover:bg-[#21332D] transition-colors cursor-pointer"
                  >
                    Customize Printable Itinerary
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetBooking();
                      setStep(1);
                    }}
                    className="px-5 py-3 text-sm font-medium border border-[#D8CFC0] text-[#221F1A] hover:bg-[#EAE3D6] transition-colors cursor-pointer"
                  >
                    Modify Reservation
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#D8CFC0] pt-6 lg:pt-0 lg:pl-8 space-y-3 text-sm">
                <p className="font-editorial text-xl text-[#221F1A] mb-3">Summary</p>
                <div className="flex justify-between">
                  <span className="text-[#787063]">Check-in</span>
                  <span className="font-medium tabular-nums">{formatDisplayDate(confirmedBooking.checkIn)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#787063]">Check-out</span>
                  <span className="font-medium tabular-nums">{formatDisplayDate(confirmedBooking.checkOut)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#787063]">Guests</span>
                  <span className="font-medium tabular-nums">{confirmedBooking.guests} guests</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#787063]">Confirmation email</span>
                  <span className="font-medium truncate max-w-[200px]">{confirmedBooking.guestEmail}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#D8CFC0] text-base">
                  <span className="font-medium text-[#221F1A]">Estimated Total</span>
                  <span className="font-editorial text-2xl font-medium tabular-nums">
                    {formatEUR(confirmedBooking.totalEUR)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Active Booking Steps + Persistent Rate Summary */
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8">
              {/* STEP 1: Dates & Guests */}
              {step === 1 && (
                <div className="bg-[#F4EFE6] border border-[#D8CFC0] p-6 md:p-8 space-y-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#D8CFC0]">
                    <div>
                      <h3 className="font-editorial text-2xl md:text-3xl font-medium text-[#221F1A]">
                        Select Stay Dates &amp; Guests
                      </h3>
                      <p className="text-sm text-[#5C5449] mt-1">
                        Click a check-in day and a check-out day on the calendar.
                      </p>
                    </div>

                    {/* Guests stepper */}
                    <div className="flex items-center gap-4 border border-[#D8CFC0] bg-[#F9F6F0] px-4 py-2">
                      <span className="text-xs text-[#787063]">Guests</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          aria-label="Decrease guests"
                          disabled={guests <= 1}
                          onClick={() => onChangeGuests(Math.max(1, guests - 1))}
                          className="w-7 h-7 flex items-center justify-center border border-[#D8CFC0] disabled:opacity-40 cursor-pointer hover:bg-[#EAE3D6]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-sm font-medium tabular-nums w-4 text-center">{guests}</span>
                        <button
                          type="button"
                          aria-label="Increase guests"
                          disabled={guests >= 6}
                          onClick={() => onChangeGuests(Math.min(6, guests + 1))}
                          className="w-7 h-7 flex items-center justify-center border border-[#D8CFC0] disabled:opacity-40 cursor-pointer hover:bg-[#EAE3D6]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Visual Month Calendar */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <button
                        type="button"
                        aria-label="Previous month"
                        onClick={() => shiftMonth(-1)}
                        className="w-9 h-9 flex items-center justify-center border border-[#D8CFC0] bg-[#F9F6F0] hover:bg-[#EAE3D6] cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="font-editorial text-2xl font-medium text-[#221F1A]">
                        {monthLabel}
                      </span>
                      <button
                        type="button"
                        aria-label="Next month"
                        onClick={() => shiftMonth(1)}
                        className="w-9 h-9 flex items-center justify-center border border-[#D8CFC0] bg-[#F9F6F0] hover:bg-[#EAE3D6] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-7 gap-1 mb-1 text-center text-xs text-[#787063]">
                      {WEEKDAYS.map((wd) => (
                        <div key={wd} className="py-2 font-medium">
                          {wd}
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1">
                      {Array.from({ length: mondayOffset }).map((_, i) => (
                        <div key={`empty-${i}`} />
                      ))}
                      {Array.from({ length: daysInMonth }).map((_, idx) => {
                        const day = idx + 1;
                        const iso = toISO(viewYear, viewMonth, day);
                        const isStart = iso === checkIn;
                        const isEnd = iso === checkOut;
                        const inRange = checkIn && checkOut && iso > checkIn && iso < checkOut;

                        return (
                          <button
                            key={iso}
                            type="button"
                            onClick={() => handleDayClick(iso)}
                            className={`h-11 text-sm tabular-nums transition-colors cursor-pointer ${
                              isStart || isEnd
                                ? 'bg-[#2B413A] text-[#F9F6F0] font-medium'
                                : inRange
                                ? 'bg-[#DCE3E0] text-[#221F1A]'
                                : 'bg-[#F9F6F0] text-[#221F1A] hover:bg-[#EAE3D6]'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-sm text-[#5C5449]">
                      <div className="flex items-center gap-2">
                        <CalendarIcon className="w-4 h-4 text-[#8C6A45]" aria-hidden="true" />
                        <span>
                          {checkIn && checkOut
                            ? `${formatDisplayDate(checkIn)} — ${formatDisplayDate(checkOut)} (${nights} nights)`
                            : checkIn
                            ? `Check-in ${formatDisplayDate(checkIn)} · Choose check-out date`
                            : 'Choose check-in and check-out dates'}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={nights < 2}
                        onClick={() => setStep(2)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#2B413A] text-[#F9F6F0] hover:bg-[#21332D] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <span>Continue to Suite Selection</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Suite & Enhancements */}
              {step === 2 && (
                <div className="space-y-8">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="font-editorial text-2xl md:text-3xl font-medium text-[#221F1A]">
                        Choose Your Suite
                      </h3>
                      <p className="text-sm text-[#5C5449] mt-1 tabular-nums">
                        Showing accommodations suitable for {guests} {guests === 1 ? 'guest' : 'guests'}.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-1.5 text-sm text-[#5C5449] hover:text-[#221F1A] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Edit Dates</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {eligibleSuites.map((suite) => {
                      const active = suite.id === selectedSuite.id;
                      const nightRate = Math.round(suite.rate * seasonMultiplier);
                      return (
                        <button
                          key={suite.id}
                          type="button"
                          onClick={() => onChangeSuite(suite.id)}
                          className={`w-full text-left grid grid-cols-1 sm:grid-cols-12 border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#2B413A] bg-[#F4EFE6]'
                              : 'border-[#D8CFC0] bg-[#F9F6F0] hover:bg-[#F4EFE6]'
                          }`}
                        >
                          <div className="sm:col-span-4 aspect-[4/3] sm:aspect-auto">
                            <SafeImage
                              src={suite.image}
                              alt={suite.name}
                              fallbackTitle={suite.name}
                              className="w-full h-full min-h-[140px]"
                            />
                          </div>
                          <div className="sm:col-span-8 p-5 md:p-6 flex flex-col justify-between gap-4">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="text-xs text-[#787063] mb-1">
                                  {suite.categoryLabel} · {suite.sizeSqm} m² · Up to {suite.maxGuests}
                                </p>
                                <h4 className="font-editorial text-2xl font-medium text-[#221F1A]">
                                  {suite.name}
                                </h4>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="font-editorial text-2xl font-medium tabular-nums">
                                  {formatEUR(nightRate)}
                                </span>
                                <span className="block text-xs text-[#787063]">/ night</span>
                              </div>
                            </div>
                            <p className="text-sm text-[#5C5449]">{suite.summary}</p>
                            <div className="flex items-center gap-2 text-xs font-medium text-[#2B413A]">
                              {active ? (
                                <>
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Selected for your stay</span>
                                </>
                              ) : (
                                <span className="text-[#5C5449]">Click to select this suite</span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Optional Enhancements */}
                  <div className="pt-6 border-t border-[#D8CFC0]">
                    <h4 className="font-editorial text-2xl font-medium text-[#221F1A] mb-4">
                      Optional Arrival Touches
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {BOOKING_ENHANCEMENTS.map((enh) => {
                        const checked = selectedEnhancements.includes(enh.id);
                        return (
                          <button
                            key={enh.id}
                            type="button"
                            aria-pressed={checked}
                            onClick={() => toggleEnhancement(enh.id)}
                            className={`p-4 text-left border transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                              checked
                                ? 'border-[#2B413A] bg-[#F4EFE6]'
                                : 'border-[#D8CFC0] bg-[#F9F6F0] hover:bg-[#F4EFE6]'
                            }`}
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-sm font-medium text-[#221F1A]">{enh.label}</span>
                                <span className="text-sm tabular-nums text-[#2B413A] shrink-0">
                                  {formatEUR(enh.price)}
                                </span>
                              </div>
                              <p className="text-xs text-[#5C5449] mt-2 leading-relaxed">
                                {enh.description}
                              </p>
                            </div>
                            <span className="text-xs font-medium text-[#2B413A]">
                              {checked ? 'Added to stay' : '+ Add to stay'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#2B413A] text-[#F9F6F0] hover:bg-[#21332D] transition-colors cursor-pointer"
                    >
                      <span>Continue to Guest Details</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Guest Details Form */}
              {step === 3 && (
                <form
                  onSubmit={handleSubmit}
                  className="bg-[#F4EFE6] border border-[#D8CFC0] p-6 md:p-8 space-y-6"
                  noValidate
                >
                  <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#D8CFC0]">
                    <h3 className="font-editorial text-2xl md:text-3xl font-medium text-[#221F1A]">
                      Guest Details
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-1.5 text-sm text-[#5C5449] hover:text-[#221F1A] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Back to Suites</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="guest-name" className="block text-xs font-medium text-[#5C5449] mb-2">
                        Full Name
                      </label>
                      <input
                        id="guest-name"
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Clara Lindqvist"
                        className="w-full px-3.5 py-2.5 bg-[#F9F6F0] border border-[#D8CFC0] text-sm text-[#221F1A] focus:border-[#2B413A]"
                      />
                    </div>
                    <div>
                      <label htmlFor="guest-email" className="block text-xs font-medium text-[#5C5449] mb-2">
                        Email Address
                      </label>
                      <input
                        id="guest-email"
                        type="email"
                        required
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="clara@example.com"
                        className="w-full px-3.5 py-2.5 bg-[#F9F6F0] border border-[#D8CFC0] text-sm text-[#221F1A] focus:border-[#2B413A]"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="guest-phone" className="block text-xs font-medium text-[#5C5449] mb-2">
                        Telephone (optional)
                      </label>
                      <input
                        id="guest-phone"
                        type="tel"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="+34 971 000 000"
                        className="w-full px-3.5 py-2.5 bg-[#F9F6F0] border border-[#D8CFC0] text-sm text-[#221F1A] focus:border-[#2B413A]"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="guest-notes" className="block text-xs font-medium text-[#5C5449] mb-2">
                        Arrival Time &amp; Dietary Notes
                      </label>
                      <textarea
                        id="guest-notes"
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Evening arrival around 18:30, vegetarian table preferences..."
                        className="w-full px-3.5 py-2.5 bg-[#F9F6F0] border border-[#D8CFC0] text-sm text-[#221F1A] focus:border-[#2B413A]"
                      />
                    </div>
                  </div>

                  {formError && (
                    <p role="alert" className="text-sm text-[#8F2D22] font-medium">
                      {formError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-[#787063]">
                      No card charge today. Confirmation request is stored locally for preview.
                    </p>
                    <button
                      type="submit"
                      className="px-6 py-3 text-sm font-medium bg-[#2B413A] text-[#F9F6F0] hover:bg-[#21332D] transition-colors cursor-pointer"
                    >
                      Confirm Stay Request
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Sticky Rate Breakdown Ledger */}
            <aside className="lg:col-span-4 bg-[#F4EFE6] border border-[#D8CFC0] p-6 md:p-7 lg:sticky lg:top-24">
              <p className="text-xs tracking-[0.14em] uppercase text-[#787063] mb-3">
                Stay Summary
              </p>
              <h3 className="font-editorial text-2xl font-medium text-[#221F1A]">
                {selectedSuite.name}
              </h3>
              <p className="text-xs text-[#5C5449] mt-1">
                {checkIn ? formatDisplayDate(checkIn) : 'Select arrival'} —{' '}
                {checkOut ? formatDisplayDate(checkOut) : 'Select departure'}
              </p>

              <dl className="mt-6 pt-5 border-t border-[#D8CFC0] space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#5C5449]">
                    {formatEUR(effectiveRate)} × {nights} {nights === 1 ? 'night' : 'nights'}
                  </dt>
                  <dd className="font-medium tabular-nums">{formatEUR(accommodationTotal)}</dd>
                </div>

                {seasonMultiplier > 1 && (
                  <p className="text-xs text-[#8C6A45]">
                    Includes high-season coastal adjustment (July–August).
                  </p>
                )}

                {selectedEnhancements.map((id) => {
                  const enh = BOOKING_ENHANCEMENTS.find((e) => e.id === id);
                  if (!enh) return null;
                  return (
                    <div key={id} className="flex justify-between gap-4">
                      <dt className="text-[#5C5449] truncate">{enh.label}</dt>
                      <dd className="font-medium tabular-nums shrink-0">{formatEUR(enh.price)}</dd>
                    </div>
                  );
                })}

                <div className="flex justify-between gap-4">
                  <dt className="text-[#5C5449]">
                    Island eco-tax ({guests} guests)
                  </dt>
                  <dd className="font-medium tabular-nums">{formatEUR(ecoTaxTotal)}</dd>
                </div>

                <div className="flex justify-between items-baseline pt-4 border-t border-[#D8CFC0]">
                  <dt className="font-medium text-[#221F1A]">Estimated Total</dt>
                  <dd className="font-editorial text-3xl font-medium text-[#221F1A] tabular-nums">
                    {formatEUR(grandTotal)}
                  </dd>
                </div>
              </dl>

              <p className="mt-5 pt-4 border-t border-[#EAE3D6] text-xs leading-relaxed text-[#787063]">
                Included with every reservation: wood-oven breakfast, cove towels, morning yoga, and
                curated estate map dossier.
              </p>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
};
