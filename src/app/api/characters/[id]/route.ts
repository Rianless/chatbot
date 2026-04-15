import { NextResponse } from 'next/server';
import getDb from '@/lib/db';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  try {
    const db = getDb();
    const character = db.prepare('SELECT * FROM characters WHERE id = ?').get(params.id);
    if (!character) {
      return NextResponse.json({ error: '캐릭터를 찾을 수 없습니다.' }, { status: 404 });
    }
    return NextResponse.json(character);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: '캐릭터를 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const db = getDb();
    const body = await request.json();
    const { name, description, personality, scenario, greeting, image_url, tags, is_public } = body;

    const existing = db.prepare('SELECT id FROM characters WHERE id = ?').get(params.id);
    if (!existing) {
      return NextResponse.json({ error: '캐릭터를 찾을 수 없습니다.' }, { status: 404 });
    }

    db.prepare(`
      UPDATE characters
      SET name = ?, description = ?, personality = ?, scenario = ?, greeting = ?,
          image_url = ?, tags = ?, is_public = ?
      WHERE id = ?
    `).run(name, description, personality, scenario, greeting, image_url ?? null, tags ?? '', is_public ? 1 : 0, params.id);

    const character = db.prepare('SELECT * FROM characters WHERE id = ?').get(params.id);
    return NextResponse.json(character);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: '캐릭터 수정에 실패했습니다.' }, { status: 500 });
  }
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT id FROM characters WHERE id = ?').get(params.id);
    if (!existing) {
      return NextResponse.json({ error: '캐릭터를 찾을 수 없습니다.' }, { status: 404 });
    }
    db.prepare('DELETE FROM characters WHERE id = ?').run(params.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: '캐릭터 삭제에 실패했습니다.' }, { status: 500 });
  }
}
