'use client';

import { ChatMessageUI } from '@/types';

interface Props {
  message: ChatMessageUI;
  characterName: string;
  characterImage?: string | null;
  isStreaming?: boolean;
}

function formatContent(content: string) {
  // *이탤릭* -> <em> 처리
  const parts = content.split(/(\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={i} className="text-purple-300 not-italic font-medium">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export default function ChatMessage({ message, characterName, characterImage, isStreaming }: Props) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="message-enter flex justify-end mb-4">
        <div className="max-w-[70%]">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed shadow-lg">
            {message.content}
          </div>
          <p className="text-right text-white/30 text-xs mt-1">나</p>
        </div>
      </div>
    );
  }

  return (
    <div className="message-enter flex gap-3 mb-4">
      {/* 캐릭터 아바타 */}
      <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-purple-700 to-pink-700 overflow-hidden flex items-center justify-center text-lg mt-1">
        {characterImage ? (
          <img src={characterImage} alt={characterName} className="w-full h-full object-cover" />
        ) : (
          '🎭'
        )}
      </div>

      <div className="max-w-[70%]">
        <p className="text-purple-300 text-xs font-medium mb-1">{characterName}</p>
        <div
          className={`bg-white/8 border border-white/10 rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-white/90 leading-relaxed ${
            isStreaming ? 'typing-cursor' : ''
          }`}
        >
          {formatContent(message.content)}
        </div>
      </div>
    </div>
  );
}
