import { NextRequest } from 'next/server';

// Proxy to Ollama (Cloud or local), keeping credentials server-side
// Configure via .env.local:
// - OLLAMA_BASE_URL=https://api.ollama.ai (or your cloud URL or http://localhost:11434)
// - OLLAMA_API_KEY=... (if required by your provider)
// - OLLAMA_MODEL=gpt-oss:120b-cloud (default below)

export async function POST(req: NextRequest) {
  try {
    const { messages, model: clientModel, stream, options: clientOptions } = await req.json();

    const baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    const model = process.env.OLLAMA_MODEL || clientModel || 'llama3.2:3b';
    const numCtx = parseInt(process.env.OLLAMA_NUM_CTX || '8192', 10); // Optimized for speed
    
    // Use client temperature if provided, otherwise fall back to env or default
    const temperature = clientOptions?.temperature ?? parseFloat(process.env.OLLAMA_TEMPERATURE || '0.3');

    console.log('[Ollama API] ⚡ Fast Legal AI:', {
      model,
      messages: messages.length,
      temp: temperature,
      ctx: numCtx,
    });

    // Ollama chat API - OPTIMIZED FOR SPEED
    const body = JSON.stringify({
      model,
      messages,
      stream: Boolean(stream),
      options: {
        num_ctx: numCtx,
        temperature,
        top_p: 0.95,          // Slightly higher for faster generation
        top_k: 50,            // Increase for speed
        repeat_penalty: 1.1,
        num_predict: 1024,    // Reduced for faster responses
        num_thread: 8,        // Use more CPU threads
      },
    });

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (process.env.OLLAMA_API_KEY) {
      headers['Authorization'] = `Bearer ${process.env.OLLAMA_API_KEY}`;
    }

    const upstream = await fetch(`${baseUrl.replace(/\/$/, '')}/api/chat`, {
      method: 'POST',
      headers,
      body,
    });

    if (!upstream.ok) {
      const txt = await upstream.text();
      return new Response(JSON.stringify({ error: 'upstream_error', detail: txt }), { status: upstream.status });
    }

    // If streaming was requested, you could implement streaming here.
    // For now, we return the full JSON (non-stream) for simplicity.
    const data = await upstream.json();
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: unknown) {
    console.error('ollama-chat route error', err);
    return new Response(JSON.stringify({ error: 'proxy_failed' }), { status: 500 });
  }
}
