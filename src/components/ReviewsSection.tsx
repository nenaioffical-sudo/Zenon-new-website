import { motion } from 'motion/react';
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Reply,
  Send,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { detectSpam, getAuthorHash, supabase, type Review } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { AuthModal } from './AuthModal';

type FormStatus = 'idle' | 'submitting' | 'error' | 'rated';
type SortOption = 'newest' | 'oldest' | 'highest' | 'lowest';

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'newest', label: 'Newest' },
  { id: 'oldest', label: 'Oldest' },
  { id: 'highest', label: 'Highest rated' },
  { id: 'lowest', label: 'Lowest rated' },
];

const STAR_INPUTS = [1, 2, 3, 4, 5] as const;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

const RATING_LABELS: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very good',
  5: 'Excellent',
};

function StarRow({
  value,
  size = 'h-5 w-5',
  onPick,
}: {
  value: number;
  size?: string;
  onPick?: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-1" role={onPick ? 'radiogroup' : undefined}>
      {STAR_INPUTS.map((star) => (
        <button
          key={star}
          type="button"
          disabled={!onPick}
          onClick={() => onPick?.(star)}
          aria-label={onPick ? `Rate ${star} out of 5 stars` : undefined}
          aria-checked={onPick ? value === star : undefined}
          className={`rounded transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2B432] ${
            onPick ? 'cursor-pointer hover:scale-125' : 'cursor-default'
          }`}
        >
          <Star
            className={`${size} transition-colors duration-150 ${
              star <= value ? 'fill-[#F2B432] text-[#F2B432]' : 'fill-transparent text-white/35'
            }`}
          />
        </button>
      ))}
    </div>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function AverageRatingWidget({ reviews }: { reviews: Review[] }) {
  const average = useMemo(() => {
    if (reviews.length === 0) return null;
    return Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10;
  }, [reviews]);

  const counts = useMemo(() => {
    const c: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach((r) => {
      c[r.rating] = (c[r.rating] ?? 0) + 1;
    });
    return c;
  }, [reviews]);

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/15 bg-[#0D130F]/72 p-6 backdrop-blur-md sm:flex-row sm:gap-8 sm:p-7">
      <div className="flex flex-col items-center sm:items-start">
        <p className="font-mono text-5xl font-bold tabular-nums text-[#FFFFFF]">
          {average !== null ? average.toFixed(1) : '—'}
        </p>
        <div className="mt-2">
          <StarRow value={average !== null ? Math.round(average) : 0} size="h-6 w-6" />
        </div>
        <p className="mt-1.5 text-xs text-[#D5DDD7]">
          {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
        </p>
      </div>
      <div className="w-full flex-1 space-y-1.5">
        {[5, 4, 3, 2, 1].map((star) => {
          const count = counts[star];
          const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
          return (
            <div key={star} className="flex items-center gap-2.5 text-xs">
              <span className="w-8 text-right tabular-nums text-[#D5DDD7]">{star} ★</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-[#F2B432]"
                />
              </div>
              <span className="w-8 tabular-nums text-[#8E9B92]">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ReviewsSection() {
  const { user, isAdmin } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [rating, setRating] = useState(0);
  const [name, setName] = useState('');
  const [feedback, setFeedback] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const { data, error: err } = await supabase
        .from('reviews')
        .select('id, name, rating, feedback, photo_path, reply, replied_at, created_at')
        .order('created_at', { ascending: false })
        .limit(50);
      if (cancelled) return;
      if (err) {
        setLoadError(true);
      } else {
        setReviews(data ?? []);
      }
      setLoading(false);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const shownReviews = useMemo(() => {
    let list = ratingFilter === null ? reviews : reviews.filter((r) => r.rating === ratingFilter);
    list = [...list];
    switch (sortBy) {
      case 'oldest':
        list.sort((a, b) => a.created_at.localeCompare(b.created_at));
        break;
      case 'highest':
        list.sort((a, b) => b.rating - a.rating || b.created_at.localeCompare(a.created_at));
        break;
      case 'lowest':
        list.sort((a, b) => a.rating - b.rating || b.created_at.localeCompare(a.created_at));
        break;
      default:
        list.sort((a, b) => b.created_at.localeCompare(a.created_at));
    }
    return list;
  }, [reviews, ratingFilter, sortBy]);

  // Pre-fill the name from the signed-in user's email prefix, once known.
  useEffect(() => {
    if (user?.email && !name) setName(user.email.split('@')[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.email]);

  const onPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setErrorMessage('');
    if (!file) {
      setPhotoFile(null);
      setPhotoPreview(null);
      return;
    }
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setErrorMessage('Photos must be PNG, JPG, or WebP images.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setErrorMessage('Photos must be smaller than 5 MB.');
      e.target.value = '';
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const clearPhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  const submitReview = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (rating < 1) {
      setStatus('error');
      setErrorMessage('Please pick a star rating first.');
      return;
    }
    const trimmedName = name.trim();
    const trimmedFeedback = feedback.trim();
    if (trimmedName.length < 2 || trimmedName.length > 40) {
      setStatus('error');
      setErrorMessage('Your name must be between 2 and 40 characters.');
      return;
    }
    if (trimmedFeedback.length < 10 || trimmedFeedback.length > 1000) {
      setStatus('error');
      setErrorMessage('Your review must be between 10 and 1000 characters.');
      return;
    }
    const clientSpam = detectSpam(trimmedFeedback);
    if (clientSpam) {
      setStatus('error');
      setErrorMessage(clientSpam);
      return;
    }
    if (photoFile && !user) {
      setStatus('error');
      setErrorMessage('Sign in to attach a photo to your review.');
      return;
    }

    setStatus('submitting');

    let photoPath: string | null = null;
    if (photoFile && user) {
      const ext = photoFile.type === 'image/png' ? 'png' : photoFile.type === 'image/webp' ? 'webp' : 'jpg';
      photoPath = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from('review-photos')
        .upload(photoPath, photoFile);
      if (uploadErr) {
        setStatus('error');
        setErrorMessage('Could not upload your photo. Please try a smaller image.');
        return;
      }
    }

    const { error } = await supabase
      .from('reviews')
      .insert({
        name: trimmedName,
        rating,
        feedback: trimmedFeedback,
        author_hash: await getAuthorHash(),
        ...(photoPath ? { photo_path: photoPath } : {}),
      })
      .select('id');

    if (error) {
      if (photoPath) await supabase.storage.from('review-photos').remove([photoPath]);
      setStatus('error');
      if (error.message?.includes('review_rate_limited') || error.code === '42501') {
        setErrorMessage(
          'You have already submitted a couple of reviews recently. Please wait an hour and try again.',
        );
      } else {
        setErrorMessage('Something went wrong saving your review. Please try again.');
      }
      return;
    }

    setStatus('rated');
    setRating(0);
    setName('');
    setFeedback('');
    clearPhoto();
  };

  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-xs font-medium leading-relaxed text-[#E5ECE7] drop-shadow-sm sm:text-sm">
            Reviews · Tell us how Zenon worked for you
          </p>
          <h1 className="mt-3 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-[#FFFFFF] drop-shadow-sm sm:text-4xl">
            Rate Zenon and share your experience
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#EFF4F0] drop-shadow-sm sm:text-lg">
            Every review is screened automatically for spam and flood attempts before it appears
            here. Be honest and helpful to other students.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8"
        >
          <AverageRatingWidget reviews={reviews} />
        </motion.div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-white/15 bg-[#0D130F]/72 p-6 backdrop-blur-md sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[#F2B432]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Spam-protected form
                  </span>
                </div>
                {!user && (
                  <button
                    type="button"
                    onClick={() => setAuthOpen(true)}
                    className="text-xs font-medium text-[#F2B432] hover:underline underline-offset-4"
                  >
                    Sign in to add photos
                  </button>
                )}
              </div>

              {status === 'rated' ? (
                <div className="mt-5 flex flex-col items-start gap-3">
                  <CheckCircle2 className="h-10 w-10 text-[#7FD99A]" aria-hidden="true" />
                  <p className="text-lg font-semibold text-[#FFFFFF]">Thank you for your review!</p>
                  <p className="text-sm leading-relaxed text-[#D5DDD7]">
                    It was received safely and will appear on this page once it passes moderation.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus('idle')}
                    className="mt-2 min-h-[44px] rounded-lg border border-white/25 px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-white/10 transition-colors duration-150"
                  >
                    Write another review
                  </button>
                </div>
              ) : (
                <form onSubmit={submitReview} className="mt-5 flex flex-col gap-5" noValidate>
                  <div>
                    <label id="rating-label" className="block text-sm font-medium text-[#F4F5F7]">
                      Your rating <span className="text-[#F2B432]">*</span>
                    </label>
                    <div className="mt-2 flex items-center gap-3">
                      <StarRow value={rating} size="h-8 w-8" onPick={(v) => setRating(v)} />
                      <span className="text-sm text-[#D5DDD7]">
                        {rating > 0 ? RATING_LABELS[rating] : 'Tap a star'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="review-name" className="block text-sm font-medium text-[#F4F5F7]">
                      Your name <span className="text-[#F2B432]">*</span>
                    </label>
                    <input
                      id="review-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={40}
                      placeholder="e.g. Alex"
                      className="mt-2 min-h-[48px] w-full rounded-lg border border-white/20 bg-[#090D0A]/80 px-4 py-3 text-sm text-[#FFFFFF] placeholder-[#8E9B92] focus:border-[#F2B432] focus:outline-none transition-colors duration-150"
                    />
                  </div>

                  <div>
                    <label htmlFor="review-feedback" className="block text-sm font-medium text-[#F4F5F7]">
                      Your feedback <span className="text-[#F2B432]">*</span>
                    </label>
                    <textarea
                      id="review-feedback"
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      maxLength={1000}
                      rows={5}
                      placeholder="What did you like? How fast was it? Anything we could improve?"
                      className="mt-2 w-full resize-y rounded-lg border border-white/20 bg-[#090D0A]/80 px-4 py-3 text-sm leading-relaxed text-[#FFFFFF] placeholder-[#8E9B92] focus:border-[#F2B432] focus:outline-none transition-colors duration-150"
                    />
                    <p className="mt-1.5 text-right text-xs text-[#8E9B92] tabular-nums">
                      {feedback.length}/1000
                    </p>
                  </div>

                  <div>
                    <span className="block text-sm font-medium text-[#F4F5F7]">
                      Photo{' '}
                      <span className="text-[#8E9B92]">(optional, requires sign-in)</span>
                    </span>
                    {photoPreview ? (
                      <div className="relative mt-2 w-fit">
                        <img
                          src={photoPreview}
                          alt="Selected review photo preview"
                          className="max-h-32 rounded-lg border border-white/20 object-cover"
                        />
                        <button
                          type="button"
                          onClick={clearPhoto}
                          aria-label="Remove photo"
                          className="absolute -right-2 -top-2 rounded-full bg-[#090D0A] p-1 text-[#FFB3B3] border border-red-400/50 hover:bg-red-500/20 transition-colors"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <label
                        htmlFor="review-photo"
                        className={`mt-2 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-dashed border-white/30 px-4 py-2.5 text-xs font-medium text-[#D5DDD7] hover:border-[#F2B432]/60 hover:text-[#FFFFFF] transition-colors ${
                          user ? '' : 'opacity-70'
                        }`}
                      >
                        <ImagePlus className="h-4 w-4" aria-hidden="true" />
                        {user ? 'Attach a photo (PNG, JPG, WebP, max 5 MB)' : 'Sign in to attach a photo'}
                      </label>
                    )}
                    <input
                      id="review-photo"
                      type="file"
                      accept={ALLOWED_PHOTO_TYPES.join(',')}
                      onChange={onPhotoChange}
                      disabled={!user}
                      className="sr-only"
                    />
                  </div>

                  {status === 'error' && errorMessage && (
                    <p
                      role="alert"
                      className="rounded-lg border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm text-[#FFB3B3]"
                    >
                      {errorMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#F2B432] px-6 py-3.5 text-sm font-semibold text-[#090A0D] hover:bg-[#F7C65E] transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2B432]"
                  >
                    {status === 'submitting' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Sending…</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>Submit review</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="rounded-2xl border border-white/15 bg-[#0D130F]/72 p-6 backdrop-blur-md sm:p-7">
              {loading ? (
                <div className="flex items-center gap-3 text-[#D5DDD7]">
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span className="text-sm">Loading reviews…</span>
                </div>
              ) : loadError ? (
                <p role="alert" className="text-sm text-[#FFB3B3]">
                  Reviews could not be loaded right now. Please try again later.
                </p>
              ) : reviews.length === 0 ? (
                <p className="text-sm leading-relaxed text-[#D5DDD7]">
                  No reviews yet — be the first to share your experience!
                </p>
              ) : (
                <>
                  <FilterBar
                    ratingFilter={ratingFilter}
                    onFilterChange={setRatingFilter}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    reviews={reviews}
                    shownCount={shownReviews.length}
                  />
                  {shownReviews.length === 0 ? (
                    <p className="mt-4 text-sm text-[#D5DDD7]">
                      No reviews match this star filter yet.
                    </p>
                  ) : (
                    <ul className="flex flex-col divide-y divide-white/10">
                      {shownReviews.map((review, index) => (
                        <motion.li
                          key={review.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.3,
                            delay: Math.min(index * 0.04, 0.4),
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="py-4 first:pt-0 last:pb-0"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#FFFFFF]">{review.name}</span>
                            <span className="text-xs text-[#8E9B92]">
                              {formatDate(review.created_at)}
                            </span>
                          </div>
                          <div className="mt-1.5">
                            <StarRow value={review.rating} size="h-4 w-4" />
                          </div>
                          <p className="mt-2 text-sm leading-relaxed text-[#D5DDD7]">
                            {review.feedback}
                          </p>
                          {review.photo_path && (
                            <ReviewPhoto path={review.photo_path} authorName={review.name} />
                          )}
                          {review.reply && <ReplyBubble reply={review.reply} />}
                        </motion.li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </section>
  );
}

function ReplyBubble({ reply }: { reply: string }) {
  return (
    <div className="mt-3 rounded-lg border-l-2 border-[#F2B432] bg-white/5 px-4 py-3">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-[#F2B432]">
        <Reply className="h-3.5 w-3.5" aria-hidden="true" />
        Response from Zenon
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-[#EFF4F0]">{reply}</p>
    </div>
  );
}

function FilterBar({
  ratingFilter,
  onFilterChange,
  sortBy,
  onSortChange,
  reviews,
  shownCount,
}: {
  ratingFilter: number | null;
  onFilterChange: (value: number | null) => void;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  reviews: Review[];
  shownCount: number;
}) {
  return (
    <div className="flex flex-col gap-3 pb-4">
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by star rating">
        <button
          type="button"
          onClick={() => onFilterChange(null)}
          aria-pressed={ratingFilter === null}
          className={`min-h-[32px] rounded-full px-3 py-1 text-xs font-medium transition-colors ${
            ratingFilter === null
              ? 'bg-[#F2B432] text-[#090A0D]'
              : 'border border-white/20 text-[#D5DDD7] hover:bg-white/10'
          }`}
        >
          All ({reviews.length})
        </button>
        {STAR_INPUTS.slice().reverse().map((star) => {
          const count = reviews.filter((r) => r.rating === star).length;
          return (
            <button
              key={star}
              type="button"
              onClick={() => onFilterChange(ratingFilter === star ? null : star)}
              aria-pressed={ratingFilter === star}
              className={`inline-flex min-h-[32px] items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                ratingFilter === star
                  ? 'bg-[#F2B432] text-[#090A0D]'
                  : 'border border-white/20 text-[#D5DDD7] hover:bg-white/10'
              }`}
            >
              <Star
                className={`h-3 w-3 ${
                  ratingFilter === star ? 'fill-[#090A0D] text-[#090A0D]' : 'fill-[#F2B432] text-[#F2B432]'
                }`}
                aria-hidden="true"
              />
              {star} ({count})
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-[#8E9B92] tabular-nums">
          Showing {shownCount} of {reviews.length}
        </p>
        <label className="flex items-center gap-2 text-xs text-[#8E9B92]">
          Sort by
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="min-h-[36px] rounded-lg border border-white/20 bg-[#090D0A]/80 px-2.5 py-1.5 text-xs font-medium text-[#FFFFFF] focus:border-[#F2B432] focus:outline-none transition-colors"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id} className="bg-[#0D130F] text-[#FFFFFF]">
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

function ReviewPhoto({ path, authorName }: { path: string; authorName: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    supabase.storage
      .from('review-photos')
      .createSignedUrl(path, 3600)
      .then(({ data }) => {
        if (!cancelled) setUrl(data?.signedUrl ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, [path]);

  if (!url) return null;
  return (
    <img
      src={url}
      alt={`Photo attached to review by ${authorName}`}
      className="mt-3 max-h-44 rounded-lg border border-white/15 object-cover"
    />
  );
}
