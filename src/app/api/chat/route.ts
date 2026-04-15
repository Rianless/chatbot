import { NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { anthropic, buildSystemPrompt } from '@/lib/anthropic';
import { v4 as uuidv4 } from 'uuid';
import { Character } from '@/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { character_id, session_id, message } = body;

    if (!character_id || !message) {
      return NextResponse.json({ error: '필수 항목이 누락되었습니다.' }, { status: 400 });
    }

    const db = getDb();

    // 캐릭터 조회
    const character = db.prepare('SELECT * FROM characters WHERE id = ?').get(character_id) as Character | undefined;
    if (!character) {
      return NextResponse.json({ error: '캐릭터를 찾을 수 없습니다.' }, { status: 404 });
    }

    // 세션 처리
    let currentSessionId = session_id;
    if (!currentSessionId) {
      currentSessionId = uuidv4();
      db.prepare('INSERT INTO chat_sessions (id, character_id, created_at) VALUES (?, ?, ?)').run(
        currentSessionId,
        character_id,
        new Date().toISOString()
      );
    }

    // 이전 대화 히스토리 불러오기
    const history = db
      .prepare('SELECT role, content FROM messages WHERE session_id = ? ORDER BY created_at ASC')
      .all(currentSessionId) as Array<{ role: 'user' | 'assistant'; content: string }>;

    // 사용자 메시지 저장
    const userMsgId = uuidv4();
    db.prepare('INSERT INTO messages (id, session_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)').run(
      userMsgId,
      currentSessionId,
      'user',
      message,
      new Date().toISOString()
    );

    // Claude API 스트리밍 응답
    const messages = [...history, { role: 'user' as const, content: message }];
    const systemPrompt = buildSystemPrompt(character);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        let fullResponse = '';

        try {
          const claudeStream = anthropic.messages.stream({
            model: 'claude-sonnet-4-6',
            max_tokens: 1024,
            system: systemPrompt,
            messages,
          });

          for await (const chunk of claudeStream) {
            if (
              chunk.type === 'content_block_delta' &&
              chunk.delta.type === 'text_delta'
            ) {
              const text = chunk.delta.text;
              fullResponse += text;
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`));
            }
          }

          // AI 응답 저장
          const assistantMsgId = uuidv4();
          db.prepare('INSERT INTO messages (id, session_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)').run(
            assistantMsgId,
            currentSessionId,
            'assistant',
            fullResponse,
            new Date().toISOString()
          );

          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true, session_id: currentSessionId })}\n\n`));
        } catch (err) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: 'AI 응답 생성에 실패했습니다.' })}\n\n`));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: '채팅 처리에 실패했습니다.' }, { status: 500 });
  }
}
