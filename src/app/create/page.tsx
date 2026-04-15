'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Image from 'next/image';

const PERSONALITY_PRESETS = [
  { label: '다정한 연인', value: '따뜻하고 다정하며, 상대방을 항상 아끼고 걱정한다. 애교가 많고 감정 표현이 솔직하다.' },
  { label: '차가운 도도', value: '겉으로는 냉정하고 무관심해 보이지만, 내면에는 깊은 감정을 숨기고 있다. 말이 적고 직설적이다.' },
  { label: '활발한 친구', value: '밝고 에너지 넘치며 유머 감각이 뛰어나다. 항상 긍정적이고 웃음이 끊이지 않는다.' },
  { label: '신비한 현자', value: '오래된 지혜를 가진 신비로운 존재. 말 한 마디 한 마디에 깊은 의미가 담겨 있다.' },
  { label: '츤데레', value: '겉으로는 퉁명스럽고 쌀쌀맞게 행동하지만, 진심으로는 상대방을 매우 아낀다. 부끄러움을 많이 탄다.' },
];

export default function CreatePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: '',
    description: '',
    personality: '',
    scenario: '',
    greeting: '',
    tags: '',
    is_public: true,
  });
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) {
        setImageUrl(data.url);
      } else {
        setError(data.error ?? '업로드 실패');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.description || !form.personality || !form.scenario || !form.greeting) {
      setError('모든 필수 항목을 입력해주세요.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/characters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, image_url: imageUrl }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push(`/chat/${data.id}`);
      } else {
        setError(data.error ?? '생성 실패');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-14 max-w-2xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-white mb-2">캐릭터 만들기</h1>
        <p className="text-white/50 mb-8">나만의 AI 롤플레잉 캐릭터를 만들어보세요</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 이미지 업로드 */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="relative w-28 h-28 rounded-2xl bg-white/5 border-2 border-dashed border-white/20 hover:border-purple-500/60 transition-colors overflow-hidden group"
            >
              {imageUrl ? (
                <Image src={imageUrl} alt="캐릭터 이미지" fill className="object-cover" />
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-1 text-white/40 group-hover:text-white/70 transition-colors">
                  {uploading ? (
                    <span className="w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span className="text-2xl">📷</span>
                      <span className="text-xs">이미지 추가</span>
                    </>
                  )}
                </div>
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          {/* 이름 */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-1.5">
              캐릭터 이름 <span className="text-pink-400">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="예: 은하, 류진, 아리아..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-purple-500/60 transition-colors text-sm"
            />
          </div>

          {/* 소개 */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-1.5">
              캐릭터 소개 <span className="text-pink-400">*</span>
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="갤러리에 표시될 짧은 소개 (1-2문장)"
              rows={2}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-purple-500/60 transition-colors text-sm resize-none"
            />
          </div>

          {/* 성격 */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-1.5">
              성격 <span className="text-pink-400">*</span>
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {PERSONALITY_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setForm({ ...form, personality: preset.value })}
                  className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                    form.personality === preset.value
                      ? 'bg-purple-600 border-purple-500 text-white'
                      : 'bg-white/5 border-white/10 text-white/60 hover:border-purple-500/40'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <textarea
              value={form.personality}
              onChange={(e) => setForm({ ...form, personality: e.target.value })}
              placeholder="캐릭터의 성격, 말투, 행동 방식을 자세히 설명하세요"
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-purple-500/60 transition-colors text-sm resize-none"
            />
          </div>

          {/* 시나리오 */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-1.5">
              배경 / 시나리오 <span className="text-pink-400">*</span>
            </label>
            <textarea
              value={form.scenario}
              onChange={(e) => setForm({ ...form, scenario: e.target.value })}
              placeholder="캐릭터의 배경 이야기와 대화가 펼쳐지는 상황을 설명하세요&#10;예: 현대 한국의 대학교를 배경으로, 같은 과 친구로 만난 상황..."
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-purple-500/60 transition-colors text-sm resize-none"
            />
          </div>

          {/* 첫 인사 */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-1.5">
              첫 인사말 <span className="text-pink-400">*</span>
            </label>
            <textarea
              value={form.greeting}
              onChange={(e) => setForm({ ...form, greeting: e.target.value })}
              placeholder="채팅을 시작할 때 캐릭터가 먼저 건네는 첫 마디&#10;예: *수줍게 웃으며* 안녕... 오늘도 왔구나."
              rows={2}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-purple-500/60 transition-colors text-sm resize-none"
            />
          </div>

          {/* 태그 */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-1.5">
              태그 <span className="text-white/30 font-normal">(쉼표로 구분)</span>
            </label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="예: 로맨스, 판타지, 현대물"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:border-purple-500/60 transition-colors text-sm"
            />
          </div>

          {error && (
            <div className="bg-red-900/30 border border-red-500/30 rounded-xl px-4 py-3 text-red-300 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 py-3 rounded-xl border border-white/10 text-white/60 hover:text-white hover:border-white/20 transition-colors text-sm font-medium"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity text-sm"
            >
              {submitting ? '생성 중...' : '캐릭터 만들기 ✨'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
