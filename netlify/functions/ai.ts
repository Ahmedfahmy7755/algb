import { handleAiHelp, handleAiSelectQuestions } from '../../server/aiCore.ts';

function jsonResponse(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

export const config = {
  path: ['/api/ai/help', '/api/ai/select-questions'],
};

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  if (req.method !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed.' });
  }

  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON request body.' });
  }

  const url = new URL(req.url);
  if (url.pathname.endsWith('/select-questions')) {
    const result = await handleAiSelectQuestions(body);
    return jsonResponse(result.status, result.body);
  }

  if (url.pathname.endsWith('/help')) {
    const result = await handleAiHelp(body);
    return jsonResponse(result.status, result.body);
  }

  return jsonResponse(404, { error: 'Unknown AI endpoint.' });
}
