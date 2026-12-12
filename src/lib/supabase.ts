import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase connection is not configured');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Review {
  id: string;
  name: string;
  rating: number;
  feedback: string;
  photo_path: string | null;
  reply: string | null;
  replied_at: string | null;
  created_at: string;
  is_approved?: boolean;
  user_id?: string | null;
}

// One-way fingerprint of the visitor's browser, used only to rate-limit
// submissions so a single person cannot flood the review form.
export async function getAuthorHash(): Promise<string> {
  const raw = [
    navigator.userAgent,
    navigator.language,
    screen.width,
    screen.height,
    new Date().getTimezoneOffset(),
  ].join('|');
  const data = new TextEncoder().encode(raw);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function detectSpam(feedback: string): string | null {
  const links = feedback.match(/https?:\/\/|www\.|\[url/gi);
  if (links && links.length > 1) {
    return 'Too many links were found in your review. Please remove some and try again.';
  }
  const letters = feedback.replace(/[^a-zA-Z]/g, '');
  const upper = feedback.replace(/[^A-Z]/g, '');
  if (letters.length >= 20 && upper.length / letters.length > 0.8) {
    return 'Your review looks like shouting (all capitals). Please write in normal sentences.';
  }
  if (/(.)\1{9,}/.test(feedback)) {
    return 'Your review contains repeated characters that look like spam.';
  }
  return null;
}
