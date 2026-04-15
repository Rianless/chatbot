import { NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  try {
    const db = getDb();
    const characters = db
      .prepare('SELECT * FROM characters ORDER BY created_at DESC')
      .all();
    return NextResponse.json(characters);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: '캐릭터 목록을 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description, personality, scenario, greeting, image_url, tags, is_public } = body;

    if (!name || !description || !personality || !scenario || !greeting) {
      return NextResponse.json({ error: '필수 항목이 누락되었습니다.' }, { status: 400 });
    }

    const db = getDb();
    const id = uuidv4();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO characters (id, name, description, personality, scenario, greeting, image_url, tags, is_public, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, name, description, personality, scenario, greeting, image_url ?? null, tags ?? '', is_public ? 1 : 0, now);

    const character = db.prepare('SELECT * FROM characters WHERE id = ?').get(id);
    return NextResponse.json(character, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: '캐릭터 생성에 실패했습니다.' }, { status: 500 });
  }
}
