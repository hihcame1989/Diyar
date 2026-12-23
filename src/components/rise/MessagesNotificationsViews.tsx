import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CheckCheck,
  Send,
  Trash2,
} from 'lucide-react';
import { useRise } from '../../context/RiseContext';
import { usePrefs } from '../../context/PreferencesContext';

function formatClock(iso: string, lang: string): string {
  return new Date(iso).toLocaleTimeString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const MessagesView: React.FC = () => {
  const {
    conversations,
    agents,
    activeConversationId,
    setActiveConversationId,
    sendMessage,
    deleteAllChats,
  } = useRise();
  const { lang, t } = usePrefs();

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const activeConvo =
    conversations.find((c) => c.id === activeConversationId) || conversations[0] || null;
  const activeAgent = activeConvo
    ? agents.find((a) => a.id === activeConvo.agentId)
    : undefined;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConvo || !draft.trim() || sending) return;
    setSendError(null);
    setSending(true);
    try {
      await sendMessage(activeConvo.id, draft);
      setDraft('');
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'Could not send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 pt-6 md:pt-8 space-y-5">
      <div className="flex items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="text-xs font-semibold text-[var(--accent-text)] mb-1">{t.directAdvisory}</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{t.navMessages}</h1>
        </div>
        {conversations.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.deleteAllChat}</span>
          </button>
        )}
      </div>

      {conversations.length === 0 ? (
        <div className="py-20 px-6 text-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2">
          <h2 className="text-xl font-bold">{t.noConvosTitle}</h2>
          <p className="text-sm text-[var(--text-secondary)]">{t.noConvosBody}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden min-h-[520px] shadow-[var(--shadow-card)]">
          {/* Threads */}
          <aside className="md:col-span-4 border-b md:border-b-0 md:border-e border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
            {conversations.map((c) => {
              const ag = agents.find((a) => a.id === c.agentId);
              const lastMsg = c.messages[c.messages.length - 1];
              const isSelected = activeConvo?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveConversationId(c.id)}
                  className={`w-full text-start p-4 flex items-center gap-3 cursor-pointer transition-colors ${
                    isSelected ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <div
                    style={{ backgroundColor: ag?.accentBg || '#0F6A52' }}
                    className="w-11 h-11 rounded-full shrink-0 text-white text-sm font-bold flex items-center justify-center"
                  >
                    {ag?.initials || 'DY'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-bold text-[var(--text-primary)] truncate">
                        {ag?.fullName || t.advisor}
                      </span>
                      {lastMsg && (
                        <span className="text-[11px] text-[var(--text-muted)] tabular-nums shrink-0">
                          {formatClock(lastMsg.createdAt, lang)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">
                      {lastMsg?.body || '...'}
                    </p>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Active Chat */}
          <div className="md:col-span-8 flex flex-col">
            <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {activeAgent?.fullName || t.advisor}
                </p>
                <p className="text-xs text-[var(--text-muted)]">{activeAgent?.title || 'Diyar'}</p>
              </div>
              <span className="text-[11px] font-medium text-[var(--accent-text)]">
                {t.realtimeThread}
              </span>
            </div>

            <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px]">
              {activeConvo?.messages.map((m) => {
                const mine = m.senderId === 'me';
                return (
                  <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        mine
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                      }`}
                    >
                      <p>{m.body}</p>
                      <div
                        className={`mt-1 flex items-center justify-end gap-1 text-[10px] tabular-nums ${
                          mine ? 'text-emerald-100' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        <span>{formatClock(m.createdAt, lang)}</span>
                        {mine && <CheckCheck className="w-3 h-3" aria-hidden="true" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {sendError && (
              <p className="px-4 py-1.5 text-xs text-[var(--danger)] bg-[var(--danger-soft)]">
                {sendError}
              </p>
            )}
            <form
              onSubmit={handleSend}
              className="p-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center gap-2.5"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t.messagePlaceholder}
                className="flex-1 h-11 px-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
              />
              <button
                type="submit"
                disabled={sending}
                aria-label={t.send}
                className="h-11 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white inline-flex items-center gap-2 text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">{sending ? t.sending : t.send}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {confirmDeleteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-7 max-w-sm w-full space-y-4 shadow-[var(--shadow-float)]">
            <h2 className="text-xl font-bold">{t.deleteChatsModalTitle}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{t.deleteChatsModalBody}</p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="flex-1 h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-sm font-semibold cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteAllChats();
                  setConfirmDeleteOpen(false);
                }}
                className="flex-1 h-11 rounded-xl bg-red-600 text-white text-sm font-bold cursor-pointer"
              >
                {t.deleteAll}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const NotificationsView: React.FC = () => {
  const { notifications, markAllNotificationsRead, markNotificationRead, setRoute } = useRise();
  const { t, isRtl } = usePrefs();
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const today = new Date().toDateString();
  const todayItems = notifications.filter((n) => new Date(n.createdAt).toDateString() === today);
  const olderItems = notifications.filter((n) => new Date(n.createdAt).toDateString() !== today);

  const renderGroup = (label: string, items: typeof notifications) => {
    if (items.length === 0) return null;
    return (
      <section className="space-y-2.5">
        <h2 className="text-xs font-bold text-[var(--text-muted)]">{label}</h2>
        <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          {items.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => markNotificationRead(n.id)}
              className={`w-full text-start p-4 flex items-start gap-3 cursor-pointer transition-colors hover:bg-[var(--bg-subtle)] ${
                n.isRead ? 'opacity-75' : 'bg-[var(--accent-soft)]/50'
              }`}
            >
              <Bell className="w-4 h-4 mt-0.5 text-[var(--accent)] shrink-0" aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-bold text-[var(--text-primary)]">{n.title}</p>
                  {!n.isRead && (
                    <span className="text-[11px] font-bold text-[var(--accent-text)] shrink-0">
                      {t.newLabel}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                  {n.body}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-8 pt-6 md:pt-8 space-y-6">
      <div className="flex items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <button
            type="button"
            onClick={() => setRoute('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] mb-2 cursor-pointer"
          >
            <BackIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.backHome}</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t.notifications}
          </h1>
        </div>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
        >
          {t.markAllRead}
        </button>
      </div>

      {renderGroup(t.today, todayItems)}
      {renderGroup(t.older, olderItems)}
    </div>
  );
};
