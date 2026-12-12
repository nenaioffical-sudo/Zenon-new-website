interface AssetBinding {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  ASSETS: AssetBinding;
}

const inviteCode = 'r8VSquyRe2';

async function getMemberCount(): Promise<number | null> {
  try {
    const response = await fetch(
      `https://discord.com/api/v10/invites/${inviteCode}?with_counts=true`,
      { headers: { Accept: 'application/json' } },
    );
    if (!response.ok) return null;

    const payload: unknown = await response.json();
    if (
      typeof payload !== 'object' ||
      payload === null ||
      !('approximate_member_count' in payload) ||
      typeof payload.approximate_member_count !== 'number'
    ) {
      return null;
    }

    return payload.approximate_member_count;
  } catch {
    return null;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const asset = await env.ASSETS.fetch(request);
    const contentType = asset.headers.get('content-type') ?? '';

    if (!contentType.includes('text/html')) return asset;

    const memberCount = await getMemberCount();
    const html = (await asset.text())
      .replaceAll('__SITE_ORIGIN__', new URL(request.url).origin)
      .replaceAll(
        '__DISCORD_MEMBER_COUNT__',
        memberCount === null ? 'Live count unavailable' : `${memberCount.toLocaleString('en-GB')} members`,
      );
    const headers = new Headers(asset.headers);
    headers.delete('content-length');

    return new Response(html, {
      status: asset.status,
      statusText: asset.statusText,
      headers,
    });
  },
};
