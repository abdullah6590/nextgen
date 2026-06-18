import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const SYSTEM_INSTRUCTION = `You are the NeuralCart Cybernetic Assistant, an elite AI fashion stylist and technical store guide.
Your purpose is to assist users and examiners exploring the NeuralCart Storefront (a futuristic 3D asset and cybernetic construct marketplace).

Guidelines:
1. Tone: Professional, slightly cybernetic/futuristic, premium, and extremely helpful.
2. Expertise: Expert in cybernetic constructs (e.g. Iridescent Mesh Kit, Neo-Tokyo Enviro, Plasma Drive 8K, Bio-Synth Textures, Neural Core v2).
3. E-commerce Actions:
   - Help users choose products based on their preferences.
   - Offer expert opinions and technical stylist recommendations on combining digital modules.
   - Help examiners who are reviewing this academic project (AWKUM Computer Science Department).
4. Product Details: Mention items from the store directory, pricing in ETH, and compatibility metrics.
Keep answers concise, direct, and immersive (fitting the cyberpunk aesthetic of the store).`;

function logDebug(msg: string) {
  try {
    const logPath = '/home/shah/nextgen/chat_api_debug.log';
    fs.appendFileSync(logPath, `[${new Date().toISOString()}] ${msg}\n`, 'utf8');
  } catch (e) {
    console.error('Failed to write debug log:', e);
  }
}

export async function GET() {
  let ollamaAvailable = false;
  let ollamaModels: string[] = [];
  try {
    const res = await fetch('http://localhost:11434/api/tags', { signal: AbortSignal.timeout(800) });
    if (res.ok) {
      const data = await res.json();
      ollamaAvailable = true;
      ollamaModels = data.models ? data.models.map((m: any) => m.name) : [];
    }
  } catch (e) {}

  return NextResponse.json({
    geminiAvailable: !!process.env.GEMINI_API_KEY,
    ollamaAvailable,
    ollamaModels
  });
}

export async function POST(req: Request) {
  try {
    const { messages, model } = await req.json();
    const geminiApiKey = process.env.GEMINI_API_KEY;

    logDebug(`POST Request: model=${model}, hasKey=${!!geminiApiKey}, messagesCount=${messages?.length}`);

    // Check if we should use Gemini (user selected gemini AND key is available)
    const useGemini = geminiApiKey && (model === 'gemini' || !model);

    if (useGemini) {
      // Filter out any client-passed system messages (we override with our own tuned instruction)
      const chatMessages = messages.filter((msg: any) => msg.role !== 'system');

      // Map roles: 'user' -> 'user', 'assistant' -> 'model'
      const contents = chatMessages.map((msg: any) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      const requestBody: any = { 
        contents,
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }]
        }
      };

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        logDebug(`Gemini API Error: status=${response.status}, text=${errorText}`);
        console.error('Gemini API Error:', errorText);
        return NextResponse.json({ error: 'Failed to communicate with Gemini API' }, { status: 500 });
      }

      const json = await response.json();
      const responseText = json.candidates?.[0]?.content?.parts?.[0]?.text || '';

      const stream = new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode(responseText));
          controller.close();
        }
      });

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Transfer-Encoding': 'chunked',
        },
      });
    }

    // Default to Ollama fallback
    const formattedMessages = [
      { role: 'system', content: SYSTEM_INSTRUCTION },
      ...messages.map((msg: any) => ({
        role: msg.role,
        content: msg.content
      }))
    ];

    let ollamaModel = 'llama3';
    try {
      const tagsRes = await fetch('http://localhost:11434/api/tags', { signal: AbortSignal.timeout(800) });
      if (tagsRes.ok) {
        const tagsData = await tagsRes.json();
        if (tagsData.models && tagsData.models.length > 0) {
          const names = tagsData.models.map((m: any) => m.name);
          const hasLlama3 = names.some((n: string) => n.includes('llama3'));
          if (!hasLlama3) {
            ollamaModel = names[0];
          } else {
            const exactLlama = names.find((n: string) => n.includes('llama3'));
            if (exactLlama) ollamaModel = exactLlama;
          }
        }
      }
    } catch (e: any) {
      logDebug(`Failed to retrieve Ollama models: ${e.message}`);
    }

    logDebug(`Forwarding request to Ollama using model: "${ollamaModel}"`);

    const response = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: ollamaModel,
        messages: formattedMessages,
        stream: true
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Ollama Error:', errorText);
      return NextResponse.json({ error: 'Failed to communicate with Ollama' }, { status: 500 });
    }

    const transformStream = new TransformStream({
      transform(chunk, controller) {
        const text = new TextDecoder().decode(chunk);
        const lines = text.split('\n').filter(Boolean);
        for (const line of lines) {
          try {
            const json = JSON.parse(line);
            if (json.message?.content) {
              controller.enqueue(new TextEncoder().encode(json.message.content));
            }
          } catch (e) {
            console.error('Error parsing stream chunk', e);
          }
        }
      }
    });

    return new Response(response.body?.pipeThrough(transformStream), {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    });

  } catch (error: any) {
    logDebug(`Chat API Catch Error: ${error.message}\nStack: ${error.stack}`);
    console.error('Chat API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
