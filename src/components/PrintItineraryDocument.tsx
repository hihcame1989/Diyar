import React from 'react';
import { formatDisplayDate, ItineraryDay } from '../data/hotelData';

interface PrintItineraryDocumentProps {
  guestName: string;
  suiteName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  days: ItineraryDay[];
  reference?: string;
  previewMode?: boolean;
}

export const PrintItineraryDocument: React.FC<PrintItineraryDocumentProps> = ({
  guestName,
  suiteName,
  checkIn,
  checkOut,
  guests,
  days,
  reference,
  previewMode = false,
}) => {
  return (
    <div
      className={
        previewMode
          ? 'bg-white text-[#1F1C17] p-8 md:p-12 border border-[#D8CFC0]'
          : 'print-only-sheet bg-white text-[#1F1C17]'
      }
    >
      {/* Editorial Header */}
      <header className="pb-6 border-b border-[#221F1A]">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#6B6256] mb-1">
              Cala Solena · Mallorca
            </p>
            <h1 className="font-editorial text-4xl font-medium tracking-tight text-[#1F1C17]">
              Casa Solena
            </h1>
          </div>
          <div className="text-right text-xs text-[#5C5449] space-y-0.5 tabular-nums">
            <p className="font-medium text-[#1F1C17]">Private Stay Itinerary</p>
            {reference && <p>Ref: {reference}</p>}
            <p>+34 971 004 128</p>
          </div>
        </div>
      </header>

      {/* Stay Metadata Strip */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 py-5 border-b border-[#D8CFC0] text-xs">
        <div>
          <p className="text-[#787063] mb-0.5">Guest</p>
          <p className="font-medium text-sm text-[#1F1C17]">{guestName || 'Guest of Casa Solena'}</p>
        </div>
        <div>
          <p className="text-[#787063] mb-0.5">Accommodation</p>
          <p className="font-medium text-sm text-[#1F1C17]">{suiteName}</p>
        </div>
        <div>
          <p className="text-[#787063] mb-0.5">Stay Dates</p>
          <p className="font-medium text-sm text-[#1F1C17] tabular-nums">
            {checkIn && checkOut
              ? `${formatDisplayDate(checkIn)} — ${formatDisplayDate(checkOut)}`
              : 'Flexible dates'}
          </p>
        </div>
        <div>
          <p className="text-[#787063] mb-0.5">Party</p>
          <p className="font-medium text-sm text-[#1F1C17] tabular-nums">
            {guests} {guests === 1 ? 'guest' : 'guests'} · {days.length} {days.length === 1 ? 'day' : 'days'}
          </p>
        </div>
      </section>

      {/* Day-by-Day Editorial Schedule */}
      <div className="mt-7 space-y-7">
        {days.map((day) => (
          <section key={day.dayNumber} className="print-day-block print-avoid-break">
            <div className="flex items-baseline justify-between gap-4 pb-2 mb-4 border-b border-[#D8CFC0]">
              <h2 className="font-editorial text-2xl font-medium text-[#1F1C17]">
                Day {day.dayNumber} — {day.label}
              </h2>
              <span className="text-xs text-[#787063] tabular-nums">
                {day.items.length} {day.items.length === 1 ? 'moment' : 'moments'}
              </span>
            </div>

            {day.items.length === 0 ? (
              <p className="text-sm italic text-[#787063] py-2">
                An unscheduled day left open for swimming and rest.
              </p>
            ) : (
              <div className="divide-y divide-[#EAE3D6]">
                {day.items.map((item) => (
                  <div key={item.uid} className="py-3 grid grid-cols-12 gap-4 items-start">
                    <div className="col-span-3 sm:col-span-2 text-xs tabular-nums pt-0.5">
                      <p className="font-semibold text-[#1F1C17]">{item.time}</p>
                      <p className="text-[#787063]">{item.duration}</p>
                    </div>
                    <div className="col-span-9 sm:col-span-10">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-editorial text-xl font-medium text-[#1F1C17]">
                          {item.title}
                        </h3>
                        <span className="text-xs text-[#787063]">
                          {item.location} · {item.categoryLabel}
                        </span>
                      </div>
                      {item.notes && (
                        <p className="mt-1 text-xs leading-relaxed text-[#5C5449]">
                          {item.notes}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Estate Notes Footer */}
      <footer className="mt-10 pt-5 border-t border-[#D8CFC0] text-[11px] leading-relaxed text-[#6B6256] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p>
          Check-in from 15:00 · Departure by 12:00 · Wood-oven breakfast served 08:00–10:30 in the Main Courtyard.
        </p>
        <p className="whitespace-nowrap">concierge@casasolena.com</p>
      </footer>
    </div>
  );
};
