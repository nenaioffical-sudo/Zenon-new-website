const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const inviteCode = 'r8VSquyRe2';

function response(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Cache-Control': 'no-store', 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (request.method !== 'GET') {
    return response({ error: 'Method not allowed' }, 405);
  }

  try {
    const discordResponse = await fetch(
      `https://discord.com/api/v10/invites/${inviteCode}?with_counts=true`,
      { headers: { Accept: 'application/json' } },
    );

    if (!discordResponse.ok) {
      return response({ error: 'Discord member count unavailable' }, 502);
    }

    const payload: unknown = await discordResponse.json();
    if (
      typeof payload !== 'object' ||
      payload === null ||
      !('approximate_member_count' in payload) ||
      typeof payload.approximate_member_count !== 'number'
    ) {
      return response({ error: 'Discord member count unavailable' }, 502);
    }

    return response({
      memberCount: payload.approximate_member_count,
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return response({ error: 'Discord member count unavailable' }, 502);
  }
});
