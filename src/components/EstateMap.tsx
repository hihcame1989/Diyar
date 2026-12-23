import React, { useMemo, useState } from 'react';
import { Check, Compass, Plus } from 'lucide-react';
import {
  CURATED_EXPERIENCES,
  ESTATE_LANDMARKS,
  EstateLandmark,
  MapCategory,
} from '../data/hotelData';
import { useReveal } from '../hooks/useReveal';
import { SafeImage } from './SafeImage';

interface EstateMapProps {
  selectedLandmarkId: string;
  onSelectLandmark: (id: string) => void;
  onAddExperienceToItinerary: (experienceId: string) => void;
}

const MAP_FILTERS: { id: MapCategory; label: string }[] = [
  { id: 'all', label: 'All Grounds' },
  { id: 'suites', label: 'Suites' },
  { id: 'dining', label: 'Dining & Pool' },
  { id: 'wellness', label: 'Sea & Wellness' },
];

export const EstateMap: React.FC<EstateMapProps> = ({
  selectedLandmarkId,
  onSelectLandmark,
  onAddExperienceToItinerary,
}) => {
  const [filter, setFilter] = useState<MapCategory>('all');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const { ref, isVisible } = useReveal(0.1);

  const visibleLandmarks = useMemo(() => {
    if (filter === 'all') return ESTATE_LANDMARKS;
    return ESTATE_LANDMARKS.filter((l) => l.category === filter);
  }, [filter]);

  const activeLandmark: EstateLandmark =
    ESTATE_LANDMARKS.find((l) => l.id === selectedLandmarkId) || ESTATE_LANDMARKS[0];

  const courtyard = ESTATE_LANDMARKS[0];

  const linkedExperience = activeLandmark.experienceId
    ? CURATED_EXPERIENCES.find((e) => e.id === activeLandmark.experienceId)
    : undefined;

  const handleAdd = (expId: string) => {
    onAddExperienceToItinerary(expId);
    setRecentlyAddedId(expId);
    window.setTimeout(() => setRecentlyAddedId(null), 1800);
  };

  return (
    <section
      id="estate-map"
      ref={ref}
      className="no-print py-20 md:py-28 bg-[#F4EFE6] border-t border-[#D8CFC0]"
    >
      <div className={`max-w-7xl mx-auto px-6 md:px-10 reveal ${isVisible ? 'is-visible' : ''}`}>
        {/* Header & Map Filters */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10 border-b border-[#D8CFC0]">
          <div className="max-w-xl">
            <p className="text-xs tracking-[0.16em] uppercase text-[#787063] mb-3">
              The Headland Grounds
            </p>
            <h2 className="font-editorial text-4xl md:text-5xl font-medium leading-[1.08] text-[#221F1A]">
              Interactive Estate Map
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#5C5449]">
              Six terraced hectares descending from dry-stone olive groves to our sheltered
              Mediterranean swimming ledge. Select any marker to inspect walking times and best light.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter estate landmarks"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE3D6] self-start md:self-auto"
          >
            {MAP_FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setFilter(item.id);
                    if (item.id !== 'all') {
                      const first = ESTATE_LANDMARKS.find((l) => l.category === item.id);
                      if (first) onSelectLandmark(first.id);
                    }
                  }}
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

        {/* Map Canvas + Dossier Sidebar */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Architectural Topographical Map */}
          <div className="lg:col-span-8 bg-[#EAE3D6] border border-[#D8CFC0] relative overflow-hidden">
            <svg
              viewBox="0 0 900 540"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Illustrated architectural map of the Casa Solena coastal estate"
            >
              <defs>
                <linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#BFD0CC" />
                  <stop offset="100%" stopColor="#9AB5B1" />
                </linearGradient>
                <pattern id="oliveDot" width="28" height="28" patternUnits="userSpaceOnUse">
                  <circle cx="8" cy="10" r="3" fill="#B5B7A3" opacity="0.55" />
                  <circle cx="21" cy="22" r="2.2" fill="#A4A892" opacity="0.45" />
                </pattern>
              </defs>

              {/* Land canvas */}
              <rect x="0" y="0" width="900" height="540" fill="#ECE6D9" />

              {/* Sea / Cala Solena cove */}
              <path
                d="M0 375 C110 355, 195 395, 295 415 C365 430, 395 452, 435 452 C485 452, 520 400, 615 375 C705 352, 795 362, 900 328 L900 540 L0 540 Z"
                fill="url(#seaGrad)"
              />
              {/* Subtle shoreline contour ripples */}
              <path
                d="M0 398 C115 378, 195 416, 300 436 C375 450, 405 470, 442 468 C495 466, 535 416, 628 394 C715 372, 800 380, 900 348"
                fill="none"
                stroke="#F4EFE6"
                strokeWidth="1.5"
                strokeOpacity="0.65"
              />
              <path
                d="M0 432 C125 412, 215 445, 315 465 C385 478, 420 498, 460 492 C520 484, 565 442, 650 422 C740 402, 815 410, 900 382"
                fill="none"
                stroke="#F4EFE6"
                strokeWidth="1"
                strokeOpacity="0.4"
              />

              {/* Olive grove terraced zones */}
              <path
                d="M55 95 C155 60, 290 75, 355 150 C340 245, 275 305, 175 315 C95 300, 45 205, 55 95 Z"
                fill="url(#oliveDot)"
              />
              <path
                d="M580 75 C675 55, 790 85, 835 165 C815 240, 745 275, 650 250 C595 215, 565 140, 580 75 Z"
                fill="url(#oliveDot)"
              />

              {/* Limestone elevation contours */}
              <path
                d="M40 120 Q230 55 460 95 T860 110"
                fill="none"
                stroke="#CFC4B0"
                strokeWidth="1"
              />
              <path
                d="M25 185 Q240 125 470 160 T880 175"
                fill="none"
                stroke="#CFC4B0"
                strokeWidth="1"
              />
              <path
                d="M15 265 Q235 205 465 255 T885 248"
                fill="none"
                stroke="#CFC4B0"
                strokeWidth="1"
              />
              <path
                d="M0 342 Q220 295 450 348 T900 305"
                fill="none"
                stroke="#C3B69F"
                strokeWidth="1.2"
              />

              {/* Stone walking paths between estate areas */}
              <g fill="none" stroke="#B6A891" strokeWidth="2.5" strokeLinecap="round">
                <path d="M430 235 L375 175" />
                <path d="M430 235 L525 300" />
                <path d="M430 235 Q330 220 245 225" />
                <path d="M430 235 Q505 180 575 170" />
                <path d="M575 170 Q645 190 685 235" />
                <path d="M245 225 Q225 275 225 325" />
                <path d="M430 235 Q412 315 415 398" />
                <path d="M525 300 Q465 340 415 398" />
              </g>

              {/* Architectural building footprints */}
              <g fill="#F9F6F0" stroke="#9B8E79" strokeWidth="1.2">
                {/* Main Courtyard & Arcade */}
                <rect x="404" y="216" width="52" height="36" rx="1" />
                <rect x="416" y="226" width="28" height="16" fill="#E3DAC9" />
                {/* Infinity pool */}
                <rect x="498" y="287" width="58" height="24" fill="#9BBDB8" stroke="#769A95" />
                {/* Upper House suites */}
                <rect x="348" y="161" width="56" height="24" rx="1" />
                {/* Olive casitas */}
                <rect x="218" y="205" width="22" height="18" />
                <rect x="247" y="214" width="22" height="18" />
                <rect x="228" y="236" width="22" height="18" />
                {/* East wing */}
                <rect x="551" y="156" width="48" height="26" rx="1" />
                {/* Solena Residence */}
                <rect x="658" y="219" width="52" height="28" rx="1" />
                <rect x="666" y="251" width="36" height="12" fill="#9BBDB8" stroke="#769A95" />
                {/* Cove pergola */}
                <rect x="399" y="387" width="32" height="18" fill="#DFD4C2" />
                {/* Spa bathhouse */}
                <rect x="206" y="312" width="38" height="24" />
              </g>

              {/* Dashed active route from Main Courtyard to selected landmark */}
              {activeLandmark.id !== courtyard.id && (
                <line
                  x1={courtyard.x}
                  y1={courtyard.y}
                  x2={activeLandmark.x}
                  y2={activeLandmark.y}
                  stroke="#2B413A"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  strokeOpacity="0.85"
                />
              )}

              {/* Subtle typographic zone labels */}
              <g fontFamily="Cormorant Garamond, Georgia, serif" fill="#5C5449" fontSize="14" fontStyle="italic">
                <text x="112" y="148">Centenary Olive Groves</text>
                <text x="642" y="128">Eastern Ridge</text>
                <text x="382" y="492" fill="#2A4440" fontSize="18" letterSpacing="2">CALA SOLENA</text>
                <text x="74" y="468" fill="#395753" fontSize="13">Mediterranean Sea</text>
              </g>

              {/* North Compass indicator */}
              <g transform="translate(835, 62)" stroke="#5C5449" fill="#5C5449">
                <circle cx="0" cy="0" r="22" fill="#F9F6F0" fillOpacity="0.7" stroke="#BFB29E" strokeWidth="1" />
                <line x1="0" y1="14" x2="0" y2="-14" strokeWidth="1.2" />
                <polygon points="0,-14 -4,-6 4,-6" />
                <text x="0" y="-27" textAnchor="middle" fontSize="10" fontFamily="DM Sans, sans-serif" letterSpacing="1.5">N</text>
              </g>

              {/* Interactive Markers */}
              {visibleLandmarks.map((landmark) => {
                const isSelected = landmark.id === activeLandmark.id;
                return (
                  <g
                    key={landmark.id}
                    transform={`translate(${landmark.x}, ${landmark.y})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${landmark.code} ${landmark.name}`}
                    aria-pressed={isSelected}
                    onClick={() => onSelectLandmark(landmark.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectLandmark(landmark.id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    {isSelected && (
                      <circle
                        r="24"
                        fill="#2B413A"
                        fillOpacity="0.16"
                        stroke="#2B413A"
                        strokeWidth="1.5"
                      />
                    )}
                    <circle
                      r={isSelected ? 16 : 13}
                      fill={isSelected ? '#2B413A' : '#F9F6F0'}
                      stroke={isSelected ? '#F9F6F0' : '#221F1A'}
                      strokeWidth={isSelected ? 2 : 1.4}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="10.5"
                      fontWeight="600"
                      fontFamily="DM Sans, sans-serif"
                      fill={isSelected ? '#F9F6F0' : '#221F1A'}
                    >
                      {landmark.code}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Quick legend strip */}
            <div className="px-5 py-3 border-t border-[#D8CFC0] bg-[#F4EFE6] flex flex-wrap items-center justify-between gap-4 text-xs text-[#5C5449]">
              <div className="flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 text-[#8C6A45]" aria-hidden="true" />
                <span>Scale: 1 cm ≈ 35 m · Dashed line shows direct path from Courtyard</span>
              </div>
              <span className="tabular-nums">
                {visibleLandmarks.length} {visibleLandmarks.length === 1 ? 'point' : 'points'} shown
              </span>
            </div>
          </div>

          {/* Editorial Landmark Dossier */}
          <div className="lg:col-span-4 bg-[#F9F6F0] border border-[#D8CFC0] flex flex-col justify-between">
            <div>
              <div className="aspect-[16/10] w-full">
                <SafeImage
                  src={activeLandmark.image}
                  alt={activeLandmark.name}
                  fallbackTitle={activeLandmark.name}
                  className="w-full h-full"
                />
              </div>

              <div className="p-6 md:p-7">
                <div className="flex items-center gap-2 text-xs text-[#787063] mb-2">
                  <span className="tabular-nums">Point {activeLandmark.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeLandmark.categoryLabel}</span>
                </div>

                <h3 className="font-editorial text-2xl md:text-3xl font-medium text-[#221F1A]">
                  {activeLandmark.name}
                </h3>

                <p className="mt-3 text-[15px] leading-relaxed text-[#5C5449]">
                  {activeLandmark.description}
                </p>

                <dl className="mt-5 pt-4 border-t border-[#D8CFC0] space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#787063]">Walking Distance</dt>
                    <dd className="font-medium text-[#221F1A] text-right">{activeLandmark.walkTime}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#787063]">Best Light</dt>
                    <dd className="font-medium text-[#221F1A] text-right tabular-nums">{activeLandmark.bestLight}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="px-6 md:px-7 pb-6 md:pb-7">
              {linkedExperience ? (
                <button
                  type="button"
                  onClick={() => handleAdd(linkedExperience.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium bg-[#2B413A] text-[#F9F6F0] hover:bg-[#21332D] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {recentlyAddedId === linkedExperience.id ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Added to Itinerary</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Add to Itinerary: {linkedExperience.title}</span>
                    </>
                  )}
                </button>
              ) : (
                <p className="text-xs text-[#787063] pt-2 border-t border-[#EAE3D6]">
                  Select another marker to inspect its curated experience or add moments in the Itinerary Builder below.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Horizontal Index Row of Landmarks */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {ESTATE_LANDMARKS.map((lm) => {
            const active = lm.id === activeLandmark.id;
            return (
              <button
                key={lm.id}
                type="button"
                onClick={() => onSelectLandmark(lm.id)}
                className={`p-3 text-left border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2B413A] text-[#F9F6F0] border-[#2B413A]'
                    : 'bg-[#F9F6F0] text-[#221F1A] border-[#D8CFC0] hover:bg-[#EAE3D6]'
                }`}
              >
                <span className={`block text-[11px] tabular-nums mb-1 ${active ? 'text-[#D8CFC0]' : 'text-[#787063]'}`}>
                  {lm.code}
                </span>
                <span className="block text-xs font-medium leading-tight truncate">
                  {lm.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
