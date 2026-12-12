import { CheckCircle2, Loader2, MessageSquareReply, ShieldAlert, Star, Trash2, Undo2, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { supabase, type Review } from '../lib/supabase';
import { useAuth } from '../lib/auth';

interface PendingReview extends Review {
  photo_url: string | null;
  is_approved: boolean;
  reply: string | null;
  replied_at: string | null;
}

function ReplyComposer({
  reviewId,
  existingReply,
  onSaved,
}: {
  reviewId: string;
  existingReply: string | null;
  onSaved: () => Promise<void> | void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(existingReply ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = async (clear: boolean) => {
    const value = text.trim();
    if (!clear && (value.length < 2 || value.length > 1000)) {
      setError('A reply must be between 2 and 1000 characters.');
      return;
    }
    setBusy(true);
    setError('');
    const { error: err } = await supabase.rpc('reply_to_review', {
      p_review_id: reviewId,
      p_reply: clear ? null : value,
    });
    if (err) {
      setError('Could not save the reply. Please try again.');
      setBusy(false);
      return;
    }
    setBusy(false);
    setOpen(false);
    await onSaved();
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setText(existingReply ?? '');
          setOpen(true);
        }}
        className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3.5 py-2 text-xs font-medium text-[#FFFFFF] hover:bg-white/10 transition-colors"
      >
        <MessageSquareReply className="h-3.5 w-3.5" aria-hidden="true" />
        {existingReply ? 'Edit reply' : 'Reply'}
      </button>
    );
  }

  return (
    <div className="mt-3 rounded-lg border border-white/15 bg-[#0D130F]/80 p-3">
      <label htmlFor={`reply-${reviewId}`} className="block text-xs font-medium text-[#F4F5F7]">
        {existingReply ? 'Edit your reply' : 'Write a public reply'}
      </label>
      <textarea
        id={`reply-${reviewId}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={1000}
        rows={3}
        placeholder="Thank the reviewer, answer a question, or explain a fix…"
        className="mt-2 w-full resize-y rounded-lg border border-white/20 bg-[#090D0A]/80 px-3 py-2 text-sm leading-relaxed text-[#FFFFFF] placeholder-[#8E9B92] focus:border-[#F2B432] focus:outline-none transition-colors"
      />
      {error && (
        <p role="alert" className="mt-2 text-xs text-[#FFB3B3]">
          {error}
        </p>
      )}
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => save(false)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#F2B432] px-3.5 py-2 text-xs font-semibold text-[#090A0D] hover:bg-[#F7C65E] transition-colors disabled:opacity-60"
        >
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
          Save reply
        </button>
        {existingReply && (
          <button
            type="button"
            disabled={busy}
            onClick={() => save(true)}
            className="rounded-lg border border-white/25 px-3.5 py-2 text-xs font-medium text-[#FFB3B3] hover:bg-red-500/15 transition-colors disabled:opacity-60"
          >
            Remove reply
          </button>
        )}
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg px-3.5 py-2 text-xs font-medium text-[#8E9B92] hover:text-white transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function Stars({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`h-4 w-4 ${s <= value ? 'fill-[#F2B432] text-[#F2B432]' : 'text-white/30'}`}
        />
      ))}
    </div>
  );
}

export function AdminDashboard() {
  const { isAdmin, loading: authLoading, signOut, user } = useAuth();
  const [reviews, setReviews] = useState<PendingReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actingId, setActingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const { data, error: err } = await supabase
      .from('reviews')
      .select('id, name, rating, feedback, photo_path, reply, replied_at, user_id, is_approved, created_at')
      .order('created_at', { ascending: false })
      .limit(200);
    if (err) {
      setError('Could not load reviews. Make sure you are signed in as the admin.');
      setLoading(false);
      return;
    }
    const rows = (data ?? []) as unknown as PendingReview[];
    const withUrls = await Promise.all(
      rows.map(async (r) => {
        if (!r.photo_path) return { ...r, photo_url: null, reply: r.reply ?? null, replied_at: r.replied_at ?? null };
        const { data: urlData } = await supabase.storage
          .from('review-photos')
          .createSignedUrl(r.photo_path, 3600);
        return { ...r, photo_url: urlData?.signedUrl ?? null };
      }),
    );
    setReviews(withUrls);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!authLoading && isAdmin) load();
    else if (!authLoading) setLoading(false);
  }, [authLoading, isAdmin, load]);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center gap-3 py-20 text-[#D5DDD7]">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        <span className="text-sm">Checking your account…</span>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-5 py-20 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-[#F2B432]" aria-hidden="true" />
        <h2 className="mt-4 text-xl font-bold text-[#FFFFFF]">Admin access only</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#D5DDD7]">
          Sign in with the owner account ({user ? user.email : 'see below'}) to moderate reviews.
        </p>
      </div>
    );
  }

  const pending = reviews.filter((r) => !r.is_approved);
  const approved = reviews.filter((r) => r.is_approved);

  const act = async (id: string, action: 'approve' | 'unapprove' | 'delete') => {
    setActingId(id);
    setError('');
    if (action === 'delete') {
      const { error: err } = await supabase.rpc('delete_review', { p_review_id: id });
      if (err) setError('Could not delete that review.');
    } else {
      const { error: err } = await supabase.rpc('moderate_review', {
        p_review_id: id,
        p_approve: action === 'approve',
      });
      if (err) setError('Could not update that review.');
    }
    await load();
    setActingId(null);
  };

  const ReviewCard = ({ r, isPending }: { r: PendingReview; isPending: boolean }) => (
    <motion.li
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-white/12 bg-[#090D0A]/70 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-[#FFFFFF]">{r.name}</span>
          <Stars value={r.rating} />
          {isPending && (
            <span className="rounded-full bg-[#F2B432]/15 px-2 py-0.5 text-xs font-semibold text-[#F2B432]">
              Pending
            </span>
          )}
        </div>
        <span className="text-xs text-[#8E9B92]">
          {new Date(r.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
        </span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-[#D5DDD7]">{r.feedback}</p>
      {r.photo_url && (
        <img
          src={r.photo_url}
          alt={`Photo attached to review by ${r.name}`}
          className="mt-3 max-h-40 rounded-lg border border-white/15 object-cover"
        />
      )}
      {r.reply && (
        <div className="mt-3 rounded-lg border-l-2 border-[#F2B432] bg-white/5 px-4 py-3">
          <p className="text-xs font-semibold text-[#F2B432]">Your reply</p>
          <p className="mt-1 text-sm leading-relaxed text-[#EFF4F0]">{r.reply}</p>
        </div>
      )}
      <ReplyComposer reviewId={r.id} existingReply={r.reply} onSaved={load} />

      <div className="mt-3 flex flex-wrap gap-2">
        {isPending ? (
          <button
            type="button"
            disabled={actingId === r.id}
            onClick={() => act(r.id, 'approve')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#3E7B4F]/90 px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#4C9160] transition-colors disabled:opacity-60"
          >
            <CheckCircle2 className="h-3.5 w-3.5" /> Approve
          </button>
        ) : (
          <button
            type="button"
            disabled={actingId === r.id}
            onClick={() => act(r.id, 'unapprove')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3.5 py-2 text-xs font-medium text-[#FFFFFF] hover:bg-white/10 transition-colors disabled:opacity-60"
          >
            <Undo2 className="h-3.5 w-3.5" /> Un-approve
          </button>
        )}
        <button
          type="button"
          disabled={actingId === r.id}
          onClick={() => act(r.id, 'delete')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/40 px-3.5 py-2 text-xs font-medium text-[#FFB3B3] hover:bg-red-500/15 transition-colors disabled:opacity-60"
        >
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </button>
      </div>
    </motion.li>
  );

  return (
    <div className="mx-auto max-w-[900px] px-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#FFFFFF]">Moderation dashboard</h1>
          <p className="mt-1 text-sm text-[#D5DDD7]">
            Signed in as {user?.email} ·{' '}
            <button type="button" onClick={signOut} className="text-[#F2B432] hover:underline">
              Sign out
            </button>
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="rounded-lg border border-white/25 px-4 py-2 text-xs font-medium text-[#FFFFFF] hover:bg-white/10 transition-colors"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm text-[#FFB3B3]">
          {error}
        </p>
      )}

      <section className="mt-7">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[#F2B432]">
          <XCircle className="h-4 w-4" /> Awaiting approval ({pending.length})
        </h2>
        {loading ? (
          <div className="mt-3 flex items-center gap-2 text-sm text-[#D5DDD7]">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </div>
        ) : pending.length === 0 ? (
          <p className="mt-3 text-sm text-[#8E9B92]">Nothing waiting — all caught up.</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-3">
            {pending.map((r) => (
              <ReviewCard key={r.id} r={r} isPending />
            ))}
          </ul>
        )}
      </section>

      <section className="mt-9 pb-16">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[#7FD99A]">
          <CheckCircle2 className="h-4 w-4" /> Approved ({approved.length})
        </h2>
        {loading ? (
          <div className="mt-3 flex items-center gap-2 text-sm text-[#D5DDD7]">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </div>
        ) : approved.length === 0 ? (
          <p className="mt-3 text-sm text-[#8E9B92]">No approved reviews yet.</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-3">
            {approved.map((r) => (
              <ReviewCard key={r.id} r={r} isPending={false} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
