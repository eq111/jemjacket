import React, { useCallback, useEffect, useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ContactMessageRecord } from '../../types/catalog';

interface AdminMessagesTabProps {
  onNotify: (type: 'success' | 'error', msg: string) => void;
  onConfirmDelete: (title: string, action: () => Promise<void>) => void;
  onStatsChange: () => Promise<void>;
}

export function AdminMessagesTab({
  onNotify,
  onConfirmDelete,
  onStatsChange,
}: AdminMessagesTabProps) {
  const { getIdToken } = useAuth();
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/admin/messages', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Unable to load inquiries.');
      const data = await res.json();
      setMessages(data);
    } catch (err: any) {
      onNotify('error', err?.message || 'Unable to load inquiries.');
    } finally {
      setLoading(false);
    }
  }, [getIdToken, onNotify]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const markRead = async (id: number) => {
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/admin/messages/${id}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to mark as read.');
      await loadMessages();
      await onStatsChange();
    } catch (err: any) {
      onNotify('error', err?.message || 'Update failed.');
    }
  };

  const removeMessage = (msg: ContactMessageRecord) => {
    onConfirmDelete(`Delete inquiry from "${msg.name}"?`, async () => {
      const token = await getIdToken();
      const res = await fetch(`/api/admin/messages/${msg.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete message.');
      onNotify('success', 'Inquiry deleted.');
      await loadMessages();
      await onStatsChange();
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[var(--jj-ink)]">Contact Inquiries</h2>
        <p className="text-sm text-[var(--jj-ink-soft)]">
          Messages submitted through the Contact Us page.
        </p>
      </div>

      {loading ? (
        <div className="p-8 bg-[var(--jj-bg)] border border-[var(--jj-border)] text-sm text-[var(--jj-ink-soft)]">
          Loading messages...
        </div>
      ) : messages.length === 0 ? (
        <div className="p-12 text-center bg-[var(--jj-bg)] border border-[var(--jj-border)] text-sm text-[var(--jj-ink-soft)]">
          No customer inquiries received yet.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`bg-[var(--jj-bg)] border p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                msg.isRead ? 'border-[var(--jj-border)]' : 'border-[var(--jj-ink)]'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--jj-ink-soft)]">
                  <span className="text-sm font-bold text-[var(--jj-ink)]">{msg.name}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular" dir="ltr">{msg.phone}</span>
                  <span aria-hidden="true">·</span>
                  <span>{new Date(msg.createdAt).toLocaleDateString()}</span>
                  {!msg.isRead && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[var(--jj-accent)]">Unread</span>
                    </>
                  )}
                </div>
                <p className="text-sm text-[var(--jj-ink)] leading-relaxed whitespace-pre-line">
                  {msg.message}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!msg.isRead && (
                  <button
                    type="button"
                    onClick={() => markRead(msg.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-[var(--jj-border)] hover:border-[var(--jj-ink)] cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Mark Read</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeMessage(msg)}
                  className="p-2 text-[var(--jj-danger)] border border-[var(--jj-border)] hover:bg-[var(--jj-danger)] hover:text-white transition-colors cursor-pointer"
                  aria-label="Delete inquiry"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
