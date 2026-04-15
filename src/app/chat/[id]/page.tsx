'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import ChatMessage from '@/components/ChatMessage';
import ChatInput from '@/components/ChatInput';
import { Character, ChatMessageUI } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const bottomRef = useRef<HTMLDivElement>(null);

  const [character, setCharacter] = useState<Character | null>(null);
  const [messages, setMessages] = useState<ChatMessageUI[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    loadCharacterAndHistory();
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadCharacterAndHistory = async () => {
    try {
      const [charRes, histRes] = await Promise.all([
        fetch(`/api/characters/${id}`),
        fetch(`/api/history/${id}`),
      ]);

      if (!charRes.ok) {
        router.push('/');
        return;
      }

      const char: Character = await charRes.json();
      setCharacter(char);

      const hist = await histRes.json();
      if (hist.messages && hist.messages.length > 0) {
        setSessionId(hist.session_id);
        setMessages(
          hist.messages.map((m: { id: string; role: 'user' | 'assistant'; content: string; created_at: string }) => ({
            id: m.id,
            role: m.role,
            content: m.content,
            timestamp: m.created_at,
          }))
        );
      } else {
        // 첫 인사 표시
        setMessages([
          {
            id: uuidv4(),
            role: 'assistant',
            content: char.greeting,
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (text: string) => {
    if (isStreaming || !character) return;

    const userMsg: ChatMessageUI = {
      id: uuidv4(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    const aiMsgId = uuidv4();
    const aiMsg: ChatMessageUI = {
      id: aiMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setIsStreaming(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          character_id: id,
          session_id: sessionId,
          message: text,
        }),
      });

      if (!res.body) throw new Error('스트림 없음');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n').filter((l) => l.startsWith('data: '));

        for (const line of lines) {
          const json = JSON.parse(line.slice(6));

          if (json.text) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === aiMsgId ? { ...m, content: m.content + json.text } : m
              )
            );
          }

          if (json.done && json.session_id) {
            setSessionId(json.session_id);
          }

          if (json.error) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === aiMsgId
                  ? { ...m, content: '⚠️ 응답 생성에 실패했습니다. 다시 시도해주세요.' }
                  : m
              )
            );
          }
        }
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === aiMsgId
            ? { ...m, content: '⚠️ 연결 오류가 발생했습니다. 다시 시도해주세요.' }
            : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const handleClearHistory = async () => {
    if (!confirm('대화 내용을 모두 지울까요?')) return;
    await fetch(`/api/history/${id}`, { method: 'DELETE' });
    setSessionId(null);
    setMessages(
      character
        ? [
            {
              id: uuidv4(),
              role: 'assistant',
              content: character.greeting,
              timestamp: new Date().toISOString(),
            },
          ]
        : []
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!character) return null;

  const tags = character.tags ? character.tags.split(',').filter(Boolean) : [];
  const streamingMsgId = isStreaming ? messages[messages.length - 1]?.id : null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* 헤더 */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-black/40 backdrop-blur-md border-b border-white/10">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link
            href="/"
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors text-white/70 hover:text-white"
          >
            ←
          </Link>

          {/* 캐릭터 정보 */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex items-center gap-2 flex-1 hover:opacity-80 transition-opacity text-left"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-700 to-pink-700 overflow-hidden flex-shrink-0 flex items-center justify-center text-lg">
              {character.image_url ? (
                <img src={character.image_url} alt={character.name} className="w-full h-full object-cover" />
              ) : (
                '🎭'
              )}
            </div>
            <div>
              <p className="font-semibold text-white text-sm leading-tight">{character.name}</p>
              <p className="text-white/40 text-xs">AI 캐릭터 · 클릭하여 정보 보기</p>
            </div>
          </button>

          {/* 메뉴 */}
          <button
            onClick={handleClearHistory}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors text-white/50 hover:text-white text-sm"
            title="대화 초기화"
          >
            🗑
          </button>
        </div>
      </header>

      {/* 캐릭터 정보 패널 */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="absolute right-0 top-0 bottom-0 w-80 bg-gray-900/95 border-l border-white/10 p-6 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors"
            >
              ✕
            </button>

            <div className="mt-4 flex flex-col items-center text-center mb-6">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-700 to-pink-700 overflow-hidden flex items-center justify-center text-5xl mb-3">
                {character.image_url ? (
                  <img src={character.image_url} alt={character.name} className="w-full h-full object-cover" />
                ) : (
                  '🎭'
                )}
              </div>
              <h2 className="text-xl font-bold text-white">{character.name}</h2>
              {tags.length > 0 && (
                <div className="flex flex-wrap justify-center gap-1 mt-2">
                  {tags.map((tag) => (
                    <span key={tag} className="px-2 py-0.5 bg-purple-900/50 text-purple-300 text-xs rounded-full">
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <h3 className="text-white/40 text-xs uppercase tracking-wider mb-1">소개</h3>
                <p className="text-white/80 leading-relaxed">{character.description}</p>
              </div>
              <div>
                <h3 className="text-white/40 text-xs uppercase tracking-wider mb-1">성격</h3>
                <p className="text-white/80 leading-relaxed">{character.personality}</p>
              </div>
              <div>
                <h3 className="text-white/40 text-xs uppercase tracking-wider mb-1">시나리오</h3>
                <p className="text-white/80 leading-relaxed">{character.scenario}</p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex gap-2">
              <Link
                href={`/character/${character.id}/edit`}
                className="flex-1 py-2 text-center text-sm border border-white/10 rounded-xl text-white/60 hover:text-white hover:border-white/20 transition-colors"
              >
                수정
              </Link>
              <button
                onClick={handleClearHistory}
                className="flex-1 py-2 text-sm border border-red-900/40 rounded-xl text-red-400 hover:bg-red-900/20 transition-colors"
              >
                대화 초기화
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 채팅 메시지 */}
      <main className="flex-1 pt-14 pb-24 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6">
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              characterName={character.name}
              characterImage={character.image_url}
              isStreaming={msg.id === streamingMsgId && msg.role === 'assistant'}
            />
          ))}
          <div ref={bottomRef} />
        </div>
      </main>

      {/* 입력창 */}
      <footer className="fixed bottom-0 left-0 right-0 bg-black/40 backdrop-blur-md border-t border-white/10 p-4">
        <div className="max-w-3xl mx-auto">
          <ChatInput
            onSend={handleSend}
            disabled={isStreaming}
            placeholder={`${character.name}에게 말을 건네보세요...`}
          />
        </div>
      </footer>
    </div>
  );
}
