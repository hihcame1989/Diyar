import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Plus,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import {
  CURATED_EXPERIENCES,
  ExperienceCategory,
  ItineraryDay,
  ItineraryItem,
} from '../data/hotelData';
import { useReveal } from '../hooks/useReveal';
import { PrintItineraryDocument } from './PrintItineraryDocument';

interface ItineraryBuilderProps {
  days: ItineraryDay[];
  onChangeDays: (days: ItineraryDay[]) => void;
  activeDayNumber: number;
  onChangeActiveDay: (num: number) => void;
  guestName: string;
  suiteName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  reference?: string;
}

const EXP_FILTERS: { id: 'all' | ExperienceCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'sea', label: 'Sea' },
  { id: 'dining', label: 'Dining' },
  { id: 'wellness', label: 'Wellness' },
  { id: 'culture', label: 'Culture' },
];

export const ItineraryBuilder: React.FC<ItineraryBuilderProps> = ({
  days,
  onChangeDays,
  activeDayNumber,
  onChangeActiveDay,
  guestName,
  suiteName,
  checkIn,
  checkOut,
  guests,
  reference,
}) => {
  const [expFilter, setExpFilter] = useState<'all' | ExperienceCategory>('all');
  const [customTitle, setCustomTitle] = useState('');
  const [customTime, setCustomTime] = useState('18:00');
  const [customLocation, setCustomLocation] = useState('Estate Grounds');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [travelerName, setTravelerName] = useState(guestName);
  const { ref, isVisible } = useReveal(0.08);

  const effectiveGuestName = travelerName.trim() || guestName || 'Guest of Casa Solena';

  const currentDay = days.find((d) => d.dayNumber === activeDayNumber) || days[0];

  const filteredExperiences = useMemo(() => {
    if (expFilter === 'all') return CURATED_EXPERIENCES;
    return CURATED_EXPERIENCES.filter((e) => e.category === expFilter);
  }, [expFilter]);

  const updateCurrentDay = (updater: (day: ItineraryDay) => ItineraryDay) => {
    onChangeDays(days.map((d) => (d.dayNumber === currentDay.dayNumber ? updater(d) : d)));
  };

  const addExperience = (expId: string) => {
    const exp = CURATED_EXPERIENCES.find((e) => e.id === expId);
    if (!exp) return;
    const nextItem: ItineraryItem = {
      uid: `it-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: exp.title,
      time: exp.defaultTime,
      duration: exp.duration,
      location: exp.location,
      categoryLabel: exp.categoryLabel,
      notes: exp.description,
    };
    updateCurrentDay((day) => ({
      ...day,
      items: [...day.items, nextItem].sort((a, b) => a.time.localeCompare(b.time)),
    }));
  };

  const addCustomMoment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    const nextItem: ItineraryItem = {
      uid: `cust-${Date.now()}`,
      title: customTitle.trim(),
      time: customTime || '18:00',
      duration: '1 hr',
      location: customLocation.trim() || 'Estate Grounds',
      categoryLabel: 'Personal',
      notes: '',
    };
    updateCurrentDay((day) => ({
      ...day,
      items: [...day.items, nextItem],
    }));
    setCustomTitle('');
    setShowCustomForm(false);
  };

  const removeItem = (uid: string) => {
    updateCurrentDay((day) => ({
      ...day,
      items: day.items.filter((item) => item.uid !== uid),
    }));
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= currentDay.items.length) return;
    updateCurrentDay((day) => {
      const next = [...day.items];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...day, items: next };
    });
  };

  const updateItemField = (uid: string, field: 'time' | 'notes', value: string) => {
    updateCurrentDay((day) => ({
      ...day,
      items: day.items.map((item) => (item.uid === uid ? { ...item, [field]: value } : item)),
    }));
  };

  const addDay = () => {
    const nextNum = days.length + 1;
    onChangeDays([
      ...days,
      { dayNumber: nextNum, label: 'Coastal Leisure', items: [] },
    ]);
    onChangeActiveDay(nextNum);
  };

  const removeDay = (num: number) => {
    if (days.length <= 1) return;
    const next = days
      .filter((d) => d.dayNumber !== num)
      .map((d, idx) => ({ ...d, dayNumber: idx + 1 }));
    onChangeDays(next);
    onChangeActiveDay(Math.min(activeDayNumber, next.length));
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <>
      <section
        id="itinerary"
        ref={ref}
        className="no-print py-20 md:py-28 bg-[#F4EFE6] border-t border-[#D8CFC0]"
      >
        <div className={`max-w-7xl mx-auto px-6 md:px-10 reveal ${isVisible ? 'is-visible' : ''}`}>
          {/* Header & Export PDF Actions */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-[#D8CFC0]">
            <div className="max-w-xl">
              <p className="text-xs tracking-[0.16em] uppercase text-[#787063] mb-3">
                Bespoke Stay Planner
              </p>
              <h2 className="font-editorial text-4xl md:text-5xl font-medium leading-[1.08] text-[#221F1A]">
                Custom Itinerary Builder
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#5C5449]">
                Compose your days across the sea, courtyard, and bathhouse. Export a crisp,
                typeset PDF ready to print or carry offline to Mallorca.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                aria-label="Guest name for printed itinerary"
                value={travelerName}
                onChange={(e) => setTravelerName(e.target.value)}
                placeholder={guestName || 'Your name for PDF header'}
                className="px-3.5 py-2.5 text-sm bg-[#F9F6F0] border border-[#D8CFC0] text-[#221F1A] w-56"
              />
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-[#D8CFC0] bg-[#F9F6F0] text-[#221F1A] hover:bg-[#EAE3D6] whitespace-nowrap cursor-pointer transition-colors"
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
                <span>Preview PDF</span>
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#2B413A] text-[#F9F6F0] hover:bg-[#21332D] whitespace-nowrap cursor-pointer transition-colors"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Export Printable PDF</span>
              </button>
            </div>
          </div>

          {/* Two-Column Builder Workspace */}
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left: Curated Experiences Catalog */}
            <div className="lg:col-span-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-editorial text-2xl font-medium text-[#221F1A]">
                  Curated Moments
                </h3>
                <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE3D6]">
                  {EXP_FILTERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setExpFilter(f.id)}
                      className={`px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                        expFilter === f.id
                          ? 'bg-[#2B413A] text-[#F9F6F0]'
                          : 'text-[#5C5449] hover:text-[#221F1A]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-[#D8CFC0] border-t border-b border-[#D8CFC0] max-h-[620px] overflow-y-auto pr-1">
                {filteredExperiences.map((exp) => (
                  <div key={exp.id} className="py-4 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-[#787063] tabular-nums">
                        {exp.categoryLabel} · {exp.defaultTime} · {exp.duration} · {exp.costLabel}
                      </p>
                      <h4 className="font-editorial text-xl font-medium text-[#221F1A]">
                        {exp.title}
                      </h4>
                      <p className="text-xs leading-relaxed text-[#5C5449]">
                        {exp.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addExperience(exp.id)}
                      aria-label={`Add ${exp.title} to Day ${currentDay.dayNumber}`}
                      className="mt-1 px-3 py-2 text-xs font-medium border border-[#D8CFC0] bg-[#F9F6F0] text-[#221F1A] hover:bg-[#2B413A] hover:text-[#F9F6F0] hover:border-[#2B413A] whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Day {currentDay.dayNumber}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Active Multi-Day Timeline */}
            <div className="lg:col-span-7 bg-[#F9F6F0] border border-[#D8CFC0] p-6 md:p-8">
              {/* Day Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#D8CFC0]">
                <div className="flex flex-wrap items-center gap-2">
                  {days.map((d) => {
                    const active = d.dayNumber === currentDay.dayNumber;
                    return (
                      <button
                        key={d.dayNumber}
                        type="button"
                        onClick={() => onChangeActiveDay(d.dayNumber)}
                        className={`px-4 py-2 text-xs font-medium border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#2B413A] text-[#F9F6F0] border-[#2B413A]'
                            : 'bg-transparent text-[#5C5449] border-[#D8CFC0] hover:text-[#221F1A]'
                        }`}
                      >
                        Day {d.dayNumber}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={addDay}
                    className="px-3 py-2 text-xs font-medium border border-dashed border-[#B7AB97] text-[#5C5449] hover:text-[#221F1A] cursor-pointer inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    <span>Add Day</span>
                  </button>
                </div>

                {days.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeDay(currentDay.dayNumber)}
                    className="text-xs text-[#787063] hover:text-[#8F2D22] cursor-pointer"
                  >
                    Remove Day {currentDay.dayNumber}
                  </button>
                )}
              </div>

              {/* Editable Day Theme Title */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex-1 min-w-[200px]">
                  <label htmlFor="day-theme" className="sr-only">
                    Day theme title
                  </label>
                  <input
                    id="day-theme"
                    type="text"
                    value={currentDay.label}
                    onChange={(e) =>
                      updateCurrentDay((day) => ({ ...day, label: e.target.value }))
                    }
                    className="font-editorial text-2xl md:text-3xl font-medium text-[#221F1A] bg-transparent border-b border-transparent focus:border-[#D8CFC0] w-full pb-1"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowCustomForm((prev) => !prev)}
                  className="text-xs font-medium text-[#2B413A] border-b border-[#2B413A] pb-0.5 cursor-pointer whitespace-nowrap"
                >
                  {showCustomForm ? 'Close Custom Entry' : '+ Add Custom Moment'}
                </button>
              </div>

              {/* Inline Custom Moment Form */}
              {showCustomForm && (
                <form
                  onSubmit={addCustomMoment}
                  className="mt-4 p-4 bg-[#F4EFE6] border border-[#D8CFC0] grid grid-cols-1 sm:grid-cols-12 gap-3"
                >
                  <input
                    type="text"
                    required
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="Reading by the fig tree"
                    className="sm:col-span-6 px-3 py-2 text-sm bg-[#F9F6F0] border border-[#D8CFC0]"
                  />
                  <input
                    type="time"
                    value={customTime}
                    onChange={(e) => setCustomTime(e.target.value)}
                    className="sm:col-span-2 px-2 py-2 text-sm bg-[#F9F6F0] border border-[#D8CFC0] tabular-nums"
                  />
                  <input
                    type="text"
                    value={customLocation}
                    onChange={(e) => setCustomLocation(e.target.value)}
                    placeholder="Location"
                    className="sm:col-span-2 px-2.5 py-2 text-sm bg-[#F9F6F0] border border-[#D8CFC0]"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 px-3 py-2 text-xs font-medium bg-[#2B413A] text-[#F9F6F0] hover:bg-[#21332D] cursor-pointer"
                  >
                    Add
                  </button>
                </form>
              )}

              {/* Day Schedule Items */}
              <div className="mt-6 space-y-4">
                {currentDay.items.length === 0 ? (
                  <div className="py-12 text-center border border-dashed border-[#D8CFC0] text-sm text-[#787063]">
                    Day {currentDay.dayNumber} is currently open for leisure. Add a curated moment
                    from the left or select a landmark from the Estate Map.
                  </div>
                ) : (
                  currentDay.items.map((item, idx) => (
                    <div
                      key={item.uid}
                      className="p-4 border border-[#D8CFC0] bg-[#F4EFE6]/60 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-4 flex-1 min-w-[200px]">
                          <input
                            type="text"
                            aria-label={`Time for ${item.title}`}
                            value={item.time}
                            onChange={(e) => updateItemField(item.uid, 'time', e.target.value)}
                            className="w-16 px-2 py-1 text-xs font-medium tabular-nums bg-[#F9F6F0] border border-[#D8CFC0] text-center"
                          />
                          <div>
                            <h4 className="font-editorial text-xl font-medium text-[#221F1A] leading-tight">
                              {item.title}
                            </h4>
                            <p className="text-xs text-[#787063] mt-0.5">
                              {item.location} · {item.duration} · {item.categoryLabel}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-label="Move up"
                            disabled={idx === 0}
                            onClick={() => moveItem(idx, -1)}
                            className="p-1.5 text-[#5C5449] hover:text-[#221F1A] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Move down"
                            disabled={idx === currentDay.items.length - 1}
                            onClick={() => moveItem(idx, 1)}
                            className="p-1.5 text-[#5C5449] hover:text-[#221F1A] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove ${item.title}`}
                            onClick={() => removeItem(item.uid)}
                            className="p-1.5 text-[#5C5449] hover:text-[#8F2D22] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        aria-label={`Notes for ${item.title}`}
                        value={item.notes}
                        onChange={(e) => updateItemField(item.uid, 'notes', e.target.value)}
                        placeholder="Add personal note (e.g., table preference, bring hat)..."
                        className="w-full px-3 py-1.5 text-xs bg-[#F9F6F0] border border-[#EAE3D6] text-[#5C5449] focus:border-[#2B413A]"
                      />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PDF Preview Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Printable PDF itinerary preview"
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-[#181612]/65 backdrop-blur-sm"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="bg-[#EAE3D6] max-w-3xl w-full max-h-[90vh] flex flex-col border border-[#D8CFC0]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#D8CFC0] bg-[#F9F6F0] flex items-center justify-between gap-4">
              <div>
                <h3 className="font-editorial text-2xl font-medium text-[#221F1A]">
                  Print &amp; PDF Preview
                </h3>
                <p className="text-xs text-[#787063]">
                  Formatted cleanly for A4 portrait — choose “Save as PDF” in your print dialog.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#2B413A] text-[#F9F6F0] hover:bg-[#21332D] cursor-pointer"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Close preview"
                  className="p-2 border border-[#D8CFC0] hover:bg-[#EAE3D6] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <PrintItineraryDocument
                previewMode
                guestName={effectiveGuestName}
                suiteName={suiteName}
                checkIn={checkIn}
                checkOut={checkOut}
                guests={guests}
                days={days}
                reference={reference}
              />
            </div>
          </div>
        </div>
      )}

      {/* Hidden DOM node displayed exclusively during @media print for vector PDF output */}
      <PrintItineraryDocument
        guestName={effectiveGuestName}
        suiteName={suiteName}
        checkIn={checkIn}
        checkOut={checkOut}
        guests={guests}
        days={days}
        reference={reference}
      />
    </>
  );
};
