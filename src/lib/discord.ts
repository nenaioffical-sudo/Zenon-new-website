import { supabase } from './supabase';

export async function fetchDiscordMemberCount(): Promise<number | null> {
  const { data, error } = await supabase.functions.invoke('discord-member-count', {
    method: 'GET',
  });

  if (error || !data || typeof data.memberCount !== 'number') {
    return null;
  }

  return data.memberCount;
}
