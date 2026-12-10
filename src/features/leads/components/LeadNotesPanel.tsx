import { StickyNote, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { IconButton } from '@/components/common/IconButton';
import { Panel } from '@/components/common/Panel';
import { TextareaField } from '@/components/forms/TextareaField';
import { ConfirmDialog } from '@/components/overlays/ConfirmDialog';
import { formatDateTime, formatRelative } from '@/utils/format';

import { useLeadActions } from '../hooks/useLeads';
import type { Lead } from '../types/lead.types';

/** Internal notes: never shared with the lead. */
export const LeadNotesPanel = ({ lead }: { lead: Lead }) => {
  const { addNote, deleteNote } = useLeadActions(lead.id);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const submit = () => {
    if (!text.trim()) {
      setError('Write a note first.');
      return;
    }
    setError(null);
    addNote.mutate(text, {
      onSuccess: () => {
        setText('');
      },
    });
  };

  return (
    <Panel title="Internal notes" description="Only your team sees these.">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="flex flex-col gap-3"
      >
        <TextareaField
          label="Add a note"
          rows={3}
          placeholder="Budget confirmed with the bank; prefers weekend visits…"
          value={text}
          error={error ?? undefined}
          onChange={(event) => {
            setText(event.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) submit();
          }}
        />
        <div className="flex justify-end">
          <Button type="submit" size="sm" variant="secondary" loading={addNote.isPending}>
            Add note
          </Button>
        </div>
      </form>

      {lead.notes.length === 0 ? (
        <p className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-sm text-ink-muted">
          <StickyNote className="size-4" strokeWidth={1.75} aria-hidden />
          No notes yet. Add what you learn after each call or visit.
        </p>
      ) : (
        <ul className="mt-5 flex flex-col divide-y divide-line border-t border-line">
          {lead.notes.map((note) => (
            <li key={note.id} className="flex items-start gap-3 py-3.5">
              <div className="min-w-0 flex-1">
                <p className="text-base leading-relaxed whitespace-pre-line text-ink">
                  {note.text}
                </p>
                <p className="mt-1 text-xs text-ink-muted" title={formatDateTime(note.createdAt)}>
                  {formatRelative(note.createdAt)}
                </p>
              </div>
              <IconButton
                icon={Trash2}
                label="Delete note"
                size="sm"
                className="hover:text-danger"
                onClick={() => {
                  setPendingDelete(note.id);
                }}
              />
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => {
          setPendingDelete(null);
        }}
        onConfirm={() => {
          if (!pendingDelete) return;
          deleteNote.mutate(pendingDelete, {
            onSettled: () => {
              setPendingDelete(null);
            },
          });
        }}
        loading={deleteNote.isPending}
        title="Delete this note?"
        description="The note is removed permanently. The activity history keeps a record that it was added."
        confirmLabel="Delete note"
        tone="danger"
      />
    </Panel>
  );
};
