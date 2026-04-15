'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Character } from '@/types';

interface Props {
  character: Character;
  onDelete?: (id: string) => void;
}

export default function CharacterCard({ character, onDelete }: Props) {
  const tags = character.tags ? character.tags.split(',').filter(Boolean) : [];

  return (
    <div className="group relative bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/50 hover:bg-white/8 transition-all duration-200 hover:shadow-lg hover:shadow-purple-900/20">
      {/* 이미지 */}
      <div className="relative h-48 bg-gradient-to-br from-purple-900/40 to-pink-900/40">
        {character.image_url ? (
          <Image
            src={character.image_url}
            alt={character.name}
            fill
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-7xl opacity-60">🎭</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* 삭제 버튼 */}
        {onDelete && (
          <button
            onClick={(e) => {
              e.preventDefault();
              if (confirm(`"${character.name}" 캐릭터를 삭제할까요?`)) {
                onDelete(character.id);
              }
            }}
            className="absolute top-2 right-2 w-7 h-7 bg-red-500/80 hover:bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs"
          >
            ✕
          </button>
        )}
      </div>

      {/* 정보 */}
      <div className="p-4">
        <h3 className="font-bold text-lg text-white mb-1 truncate">{character.name}</h3>
        <p className="text-white/60 text-sm line-clamp-2 mb-3 min-h-[2.5rem]">
          {character.description}
        </p>

        {/* 태그 */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 bg-purple-900/50 text-purple-300 text-xs rounded-full border border-purple-700/40"
              >
                {tag.trim()}
              </span>
            ))}
          </div>
        )}

        {/* 채팅 버튼 */}
        <Link
          href={`/chat/${character.id}`}
          className="block w-full text-center py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-medium hover:opacity-90 transition-opacity"
        >
          대화 시작하기 →
        </Link>
      </div>
    </div>
  );
}
