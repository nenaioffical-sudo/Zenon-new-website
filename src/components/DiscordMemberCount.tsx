import { Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchDiscordMemberCount } from '../lib/discord';

const REFRESH_INTERVAL_MS = 30_000;

function formatMemberCount(count: number | null): string {
  return count === null ? '—' : new Intl.NumberFormat('en-GB').format(count);
}

export function DiscordMemberCount() {
  const [memberCount, setMemberCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    const refresh = async () => {
      const nextCount = await fetchDiscordMemberCount();
      if (active && nextCount !== null) setMemberCount(nextCount);
    };

    refresh();
    const interval = window.setInterval(refresh, REFRESH_INTERVAL_MS);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  return (
    <div className="pt-4 text-left sm:pl-6 sm:pt-0">
      <p className="flex items-center gap-2 font-mono text-xl font-bold tabular-nums text-[#F2B432] sm:text-2xl">
        <Users className="h-5 w-5" aria-hidden="true" />
        {formatMemberCount(memberCount)}
      </p>
      <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#D5DDD7] sm:text-xs">
        <span className="h-1.5 w-1.5 rounded-full bg-[#7FD99A] shadow-[0_0_8px_#7FD99A]" aria-hidden="true" />
        Live Discord members
      </p>
    </div>
  );
}
