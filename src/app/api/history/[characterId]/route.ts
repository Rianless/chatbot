import { NextResponse } from 'next/server';
import getDb from '@/lib/db';

export async function GET(_: Request, { params }: { params: { characterId: string } }) {
  try {
    const db = getDb();

    // 가장 최근 세션 찾기
    const session = db
      .prepare('SELECT * FROM chat_sessions WHERE character_id = ? ORDER BY created_at DESC LIMIT 1')
      .get(params.characterId) as { id: string; character_id: string; created_at: string } | undefined;

    if (!session) {
      return NextResponse.json({ session_id: null, messages: [] });
    }

    const messages = db
      .prepare('SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC')
      .all(session.id);

    return NextResponse.json({ session_id: session.id, messages });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: '히스토리를 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function DELETE(_: Request, { params }: { params: { characterId: string } }) {
  try {
    const db = getDb();
    const sessions = db
      .prepare('SELECT id FROM chat_sessions WHERE character_id = ?')
      .all(params.characterId) as Array<{ id: string }>;

    for (const session of sessions) {
      db.prepare('DELETE FROM messages WHERE session_id = ?').run(session.id);
    }
    db.prepare('DELETE FROM chat_sessions WHERE character_id = ?').run(params.characterId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: '히스토리 삭제에 실패했습니다.' }, { status: 500 });
  }
}
