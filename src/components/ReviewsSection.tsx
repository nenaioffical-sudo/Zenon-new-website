import { motion } from 'motion/react';
import { CheckCircle2, Loader2, ShieldCheck, Send, Star } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { detectSpam, getAuthorHash, supabase, type Review } from '../lib/supabase';

type FormStatus = 'idle' | 'submitting' | 'success' | 'error' | 'rated';

const STAR_INPUTS = [1, 2, 3, 4, 5] as const;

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

export function ReviewsSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [rating, setRating] = useState(0);
  const [name, setName] = useState('');
  const [feedback, setFeedback] = useState('');
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const { data, error } = await supabase
        .from('reviews')
        .select('id, name, rating, feedback, created_at')
        .order('created_at', { ascending: false })
        .limit(50);
      if (cancelled) return;
      if (error) {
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

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return null;
    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    return Math.round((total / reviews.length) * 10) / 10;
  }, [reviews]);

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

    setStatus('submitting');
    const { error } = await supabase
      .from('reviews')
      .insert({
        name: trimmedName,
        rating,
        feedback: trimmedFeedback,
        // author_hash is filled by the browser fingerprint helper; the
        // database uses it for rate limiting, never shown publicly.
        author_hash: await getAuthorHash(),
      })
      .select('id');

    if (error) {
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

        <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Review form */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-white/15 bg-[#0D130F]/72 p-6 backdrop-blur-md sm:p-7">
              <div className="flex items-center gap-2 text-[#F2B432]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Spam-protected form
                </span>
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
                    <label
                      id="rating-label"
                      className="block text-sm font-medium text-[#F4F5F7]"
                    >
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
                    <label
                      htmlFor="review-name"
                      className="block text-sm font-medium text-[#F4F5F7]"
                    >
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
                    <label
                      htmlFor="review-feedback"
                      className="block text-sm font-medium text-[#F4F5F7]"
                    >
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

          {/* Reviews list */}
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
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-5">
                    <h2 className="text-lg font-semibold text-[#FFFFFF]">
                      {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                    </h2>
                    {averageRating !== null && (
                      <div className="flex items-center gap-2">
                        <StarRow value={Math.round(averageRating)} />
                        <span className="text-sm font-semibold text-[#FFFFFF] tabular-nums">
                          {averageRating.toFixed(1)} / 5
                        </span>
                      </div>
                    )}
                  </div>
                  <ul className="flex flex-col divide-y divide-white/10">
                    {reviews.map((review, index) => (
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
                          <span className="text-sm font-semibold text-[#FFFFFF]">
                            {review.name}
                          </span>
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
                      </motion.li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
