import React, { useMemo, useState } from 'react';
import { ArrowRight, MapPin, X } from 'lucide-react';
import { formatEUR, Suite, SuiteCategory, SUITES } from '../data/hotelData';
import { useReveal } from '../hooks/useReveal';
import { SafeImage } from './SafeImage';

interface SuitesShowcaseProps {
  onSelectSuiteForBooking: (suiteId: string) => void;
  onLocateOnMap: (landmarkId: string) => void;
}

const FILTERS: { id: SuiteCategory; label: string }[] = [
  { id: 'all', label: 'All Suites' },
  { id: 'sea', label: 'Sea View' },
  { id: 'garden', label: 'Garden Pool' },
  { id: 'villa', label: 'Private Villa' },
];

export const SuitesShowcase: React.FC<SuitesShowcaseProps> = ({
  onSelectSuiteForBooking,
  onLocateOnMap,
}) => {
  const [filter, setFilter] = useState<SuiteCategory>('all');
  const [detailSuite, setDetailSuite] = useState<Suite | null>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState<0 | 1>(0);
  const { ref, isVisible } = useReveal(0.1);

  const visibleSuites = useMemo(() => {
    if (filter === 'all') return SUITES;
    return SUITES.filter((s) => s.category === filter);
  }, [filter]);

  const openDetail = (suite: Suite) => {
    setDetailSuite(suite);
    setActivePhotoIdx(0);
  };

  return (
    <section
      id="suites"
      ref={ref}
      className="no-print py-20 md:py-28 bg-[#F9F6F0]"
    >
      <div className={`max-w-7xl mx-auto px-6 md:px-10 reveal ${isVisible ? 'is-visible' : ''}`}>
        {/* Section Heading & Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10 border-b border-[#D8CFC0]">
          <div className="max-w-xl">
            <p className="text-xs tracking-[0.16em] uppercase text-[#787063] mb-3">
              Accommodations
            </p>
            <h2 className="font-editorial text-4xl md:text-5xl font-medium leading-[1.08] text-[#221F1A]">
              Rooms &amp; Coastal Suites
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#5C5449]">
              Fourteen limewash suites and one cliffside residence. Daily wood-oven breakfast,
              cove access, and evening aperitivo are included with every stay.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter suites by category"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE3D6] self-start md:self-auto"
          >
            {FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2B413A] text-[#F9F6F0]'
                      : 'text-[#5C5449] hover:text-[#221F1A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Suites Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-14">
          {visibleSuites.map((suite) => (
            <article
              key={suite.id}
              className="flex flex-col group border-b border-[#D8CFC0] pb-8"
            >
              <button
                type="button"
                onClick={() => openDetail(suite)}
                className="block text-left overflow-hidden aspect-[4/3] w-full cursor-pointer"
                aria-label={`Inspect ${suite.name}`}
              >
                <SafeImage
                  src={suite.image}
                  alt={suite.name}
                  fallbackTitle={suite.name}
                  className="w-full h-full"
                  imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </button>

              <div className="mt-6 flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-xs text-[#787063] mb-1.5 flex items-center gap-2">
                    <span>{suite.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{suite.sizeSqm} m²</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Up to {suite.maxGuests} guests</span>
                  </p>
                  <h3 className="font-editorial text-2xl md:text-3xl font-medium text-[#221F1A]">
                    {suite.name}
                  </h3>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-editorial text-2xl font-medium text-[#221F1A] tabular-nums">
                    {formatEUR(suite.rate)}
                  </span>
                  <span className="block text-xs text-[#787063]">per night</span>
                </div>
              </div>

              <p className="mt-3 text-[15px] leading-relaxed text-[#5C5449] flex-1">
                {suite.summary}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-5 text-sm">
                  <button
                    type="button"
                    onClick={() => openDetail(suite)}
                    className="font-medium text-[#221F1A] border-b border-[#221F1A]/40 hover:border-[#221F1A] pb-0.5 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    Inspect Suite
                  </button>
                  <button
                    type="button"
                    onClick={() => onLocateOnMap(suite.mapLandmarkId)}
                    className="inline-flex items-center gap-1.5 text-[#5C5449] hover:text-[#221F1A] whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View on Map</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectSuiteForBooking(suite.id)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#2B413A] text-[#F9F6F0] hover:bg-[#21332D] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <span>Select Suite</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Suite Detail Modal */}
      {detailSuite && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="suite-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-[#181612]/65 backdrop-blur-sm"
          onClick={() => setDetailSuite(null)}
        >
          <div
            className="relative bg-[#F9F6F0] text-[#221F1A] max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-[#D8CFC0]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setDetailSuite(null)}
              aria-label="Close suite details"
              className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center bg-[#F9F6F0]/90 text-[#221F1A] border border-[#D8CFC0] hover:bg-[#EAE3D6] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
              <div className="md:col-span-6 flex flex-col bg-[#EAE3D6]">
                <div className="aspect-[4/3] md:flex-1 w-full">
                  <SafeImage
                    src={activePhotoIdx === 0 ? detailSuite.image : detailSuite.secondaryImage}
                    alt={`${detailSuite.name} view ${activePhotoIdx + 1}`}
                    fallbackTitle={detailSuite.name}
                    className="w-full h-full"
                    loading="eager"
                  />
                </div>
                <div className="grid grid-cols-2 border-t border-[#D8CFC0]">
                  <button
                    type="button"
                    onClick={() => setActivePhotoIdx(0)}
                    className={`py-2.5 text-xs font-medium cursor-pointer transition-colors ${
                      activePhotoIdx === 0
                        ? 'bg-[#221F1A] text-[#F9F6F0]'
                        : 'text-[#5C5449] hover:text-[#221F1A]'
                    }`}
                  >
                    Primary View
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePhotoIdx(1)}
                    className={`py-2.5 text-xs font-medium cursor-pointer border-l border-[#D8CFC0] transition-colors ${
                      activePhotoIdx === 1
                        ? 'bg-[#221F1A] text-[#F9F6F0]'
                        : 'text-[#5C5449] hover:text-[#221F1A]'
                    }`}
                  >
                    Alternate View
                  </button>
                </div>
              </div>

              <div className="md:col-span-6 p-7 md:p-9 flex flex-col justify-between gap-6">
                <div>
                  <p className="text-xs text-[#787063] mb-2">
                    {detailSuite.categoryLabel} · {detailSuite.orientation}
                  </p>
                  <h3 id="suite-modal-title" className="font-editorial text-3xl md:text-4xl font-medium">
                    {detailSuite.name}
                  </h3>
                  <p className="mt-4 text-[15px] leading-relaxed text-[#5C5449]">
                    {detailSuite.description}
                  </p>

                  <dl className="mt-6 grid grid-cols-2 gap-y-3 gap-x-4 py-4 border-t border-b border-[#D8CFC0] text-sm">
                    <div>
                      <dt className="text-xs text-[#787063]">Nightly Rate</dt>
                      <dd className="font-medium tabular-nums">{formatEUR(detailSuite.rate)} / night</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#787063]">Floor Area</dt>
                      <dd className="font-medium tabular-nums">{detailSuite.sizeSqm} m²</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#787063]">Bedding</dt>
                      <dd className="font-medium">{detailSuite.bedConfig}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#787063]">Occupancy</dt>
                      <dd className="font-medium tabular-nums">Up to {detailSuite.maxGuests} guests</dd>
                    </div>
                  </dl>

                  <ul className="mt-5 space-y-2 text-sm text-[#3E3830]">
                    {detailSuite.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2.5">
                        <span className="mt-2 w-1.5 h-1.5 bg-[#8C6A45] shrink-0" aria-hidden="true" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const id = detailSuite.id;
                      setDetailSuite(null);
                      onSelectSuiteForBooking(id);
                    }}
                    className="flex-1 px-5 py-3 text-sm font-medium bg-[#2B413A] text-[#F9F6F0] hover:bg-[#21332D] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Reserve {detailSuite.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const lm = detailSuite.mapLandmarkId;
                      setDetailSuite(null);
                      onLocateOnMap(lm);
                    }}
                    className="px-4 py-3 text-sm font-medium border border-[#D8CFC0] text-[#221F1A] hover:bg-[#EAE3D6] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Locate on Map
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
