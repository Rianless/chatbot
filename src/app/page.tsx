'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import CharacterCard from '@/components/CharacterCard';
import { Character } from '@/types';
import Link from 'next/link';

export default function HomePage() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initAndFetch();
  }, []);

  const initAndFetch = async () => {
    try {
      // 처음 실행 시 시드 데이터 삽입 시도
      await fetch('/api/seed');
      const res = await fetch('/api/characters');
      const data = await res.json();
      setCharacters(data);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/characters/${id}`, { method: 'DELETE' });
    setCharacters((prev) => prev.filter((c) => c.id !== id));
  };

  const filtered = characters.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase()) ||
      c.tags.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* 히어로 섹션 */}
      <div className="pt-14">
        <div className="relative py-16 px-4 text-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 to-transparent pointer-events-none" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 bg-purple-900/40 border border-purple-700/40 rounded-full px-4 py-1.5 text-sm text-purple-300 mb-4">
              <span className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
              AI 롤플레잉 챗봇
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              나만의 캐릭터와{' '}
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                대화하세요
              </span>
            </h1>
            <p className="text-white/60 text-lg mb-8 max-w-xl mx-auto">
              원하는 캐릭터를 직접 만들거나 갤러리에서 선택해 몰입감 있는 롤플레잉을 즐기세요
            </p>
            <Link
              href="/create"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium rounded-full hover:opacity-90 transition-opacity text-lg"
            >
              ✨ 캐릭터 만들기
            </Link>
          </div>
        </div>

        {/* 검색 */}
        <div className="max-w-6xl mx-auto px-4 mb-8">
          <div className="relative max-w-md">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40"
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="캐릭터 검색..."
              className="w-full bg-white/5 border border-white/10 rounded-full pl-10 pr-4 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-purple-500/50 transition-colors"
            />
          </div>
        </div>

        {/* 캐릭터 그리드 */}
        <div className="max-w-6xl mx-auto px-4 pb-16">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white/5 rounded-2xl h-72 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🎭</div>
              <p className="text-white/50 text-lg mb-2">
                {search ? '검색 결과가 없습니다' : '아직 캐릭터가 없습니다'}
              </p>
              {!search && (
                <Link href="/create" className="text-purple-400 hover:text-purple-300 text-sm underline">
                  첫 번째 캐릭터를 만들어보세요 →
                </Link>
              )}
            </div>
          ) : (
            <>
              <p className="text-white/40 text-sm mb-4">{filtered.length}개의 캐릭터</p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filtered.map((character) => (
                  <CharacterCard key={character.id} character={character} onDelete={handleDelete} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
