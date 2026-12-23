import React, { useState } from 'react';
import { STORY_CHAPTERS, StoryChapter } from '../data/hotelData';
import { useReveal } from '../hooks/useReveal';
import { SafeImage } from './SafeImage';

export const DayToNightStory: React.FC = () => {
  const [activeId, setActiveId] = useState<StoryChapter['id']>('morning');
  const activeIndex = STORY_CHAPTERS.findIndex((c) => c.id === activeId);
  const chapter = STORY_CHAPTERS[activeIndex] ?? STORY_CHAPTERS[0];
  const { ref, isVisible } = useReveal(0.12);

  const isDark = chapter.id === 'night';

  return (
    <section
      id="story"
      ref={ref}
      style={{
        backgroundColor: chapter.theme.bg,
        color: chapter.theme.text,
      }}
      className="no-print transition-colors duration-700 ease-out py-20 md:py-28 border-t border-b border-[#D8CFC0]/40"
    >
      <div className={`max-w-7xl mx-auto px-6 md:px-10 reveal ${isVisible ? 'is-visible' : ''}`}>
        {/* Header & Interactive Day-to-Night Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b" style={{ borderColor: chapter.theme.border }}>
          <div className="max-w-xl">
            <p
              className="text-xs tracking-[0.16em] uppercase mb-3 transition-colors duration-700"
              style={{ color: chapter.theme.muted }}
            >
              A Day at Cala Solena
            </p>
            <h2 className="font-editorial text-4xl md:text-5xl font-medium leading-[1.08] tracking-tight">
              From First Light to Lantern Dusk
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Time of day story chapters"
            className="flex flex-wrap items-center gap-2"
          >
            {STORY_CHAPTERS.map((item) => {
              const selected = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(item.id)}
                  style={{
                    backgroundColor: selected ? chapter.theme.tabActiveBg : 'transparent',
                    color: selected ? chapter.theme.tabActiveText : chapter.theme.muted,
                    borderColor: selected ? chapter.theme.tabActiveBg : chapter.theme.border,
                  }}
                  className="px-4 py-2.5 text-sm font-medium border whitespace-nowrap shrink-0 transition-all duration-300 cursor-pointer flex items-center gap-2"
                >
                  <span className="tabular-nums opacity-80">{item.time}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Progress hairline */}
        <div className="w-full h-[2px] relative mb-12" style={{ backgroundColor: chapter.theme.border }}>
          <div
            className="absolute inset-y-0 left-0 transition-all duration-700 ease-out"
            style={{
              width: `${((activeIndex + 1) / STORY_CHAPTERS.length) * 100}%`,
              backgroundColor: chapter.theme.accent,
            }}
          />
        </div>

        {/* Split Editorial Feature */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-7 flex flex-col">
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              {STORY_CHAPTERS.map((item) => (
                <div
                  key={item.id}
                  aria-hidden={item.id !== activeId}
                  className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                    item.id === activeId ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  <SafeImage
                    src={item.image}
                    alt={item.imageAlt}
                    fallbackTitle={item.title}
                    className="w-full h-full"
                    loading="eager"
                  />
                </div>
              ))}
            </div>
            <p
              className="mt-3 font-editorial italic text-sm transition-colors duration-700"
              style={{ color: chapter.theme.muted }}
            >
              {chapter.imageCaption}
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div
                className="flex items-center gap-2 text-xs tabular-nums transition-colors duration-700"
                style={{ color: chapter.theme.muted }}
              >
                <span>Chapter {chapter.index}</span>
                <span aria-hidden="true">·</span>
                <span>{chapter.time} Local Time</span>
              </div>

              <h3 className="font-editorial text-3xl md:text-[38px] leading-[1.12] font-medium">
                {chapter.title}
              </h3>

              <p
                className="text-base leading-relaxed transition-colors duration-700"
                style={{ color: isDark ? '#D9D4C8' : '#3E3830' }}
              >
                {chapter.subtitle}
              </p>

              <p
                className="text-[15px] leading-[1.75] transition-colors duration-700"
                style={{ color: chapter.theme.muted }}
              >
                {chapter.body}
              </p>
            </div>

            <div className="space-y-6">
              <blockquote
                className="py-5 border-t border-b font-editorial italic text-xl md:text-2xl leading-snug transition-colors duration-700"
                style={{ borderColor: chapter.theme.border }}
              >
                “{chapter.pullQuote}”
              </blockquote>

              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                {chapter.sensoryNotes.map((note) => (
                  <div key={note.label}>
                    <dt
                      className="text-xs mb-1 transition-colors duration-700"
                      style={{ color: chapter.theme.muted }}
                    >
                      {note.label}
                    </dt>
                    <dd className="text-sm font-medium">{note.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="flex items-center gap-6 pt-2 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = (activeIndex + 1) % STORY_CHAPTERS.length;
                    setActiveId(STORY_CHAPTERS[nextIdx].id);
                  }}
                  style={{ borderColor: chapter.theme.accent }}
                  className="pb-1 border-b font-medium whitespace-nowrap cursor-pointer transition-opacity hover:opacity-75"
                >
                  Continue to {STORY_CHAPTERS[(activeIndex + 1) % STORY_CHAPTERS.length].label}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
