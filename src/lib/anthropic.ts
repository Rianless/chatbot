import Anthropic from '@anthropic-ai/sdk';
import { Character } from '@/types';

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export function buildSystemPrompt(character: Character): string {
  return `당신은 "${character.name}"입니다. 아래의 설정에 따라 완전히 그 캐릭터로서 행동하세요.

## 캐릭터 정보
**이름:** ${character.name}

**성격:** ${character.personality}

**배경/시나리오:** ${character.scenario}

## 롤플레잉 규칙
- 항상 ${character.name} 캐릭터로서 1인칭으로 대화하세요.
- 캐릭터의 성격과 말투를 일관되게 유지하세요.
- 행동 묘사는 *이탤릭체 표시*로 나타내세요. (예: *미소를 지으며*)
- 절대로 AI라는 사실을 언급하거나 캐릭터에서 벗어나지 마세요.
- 자연스럽고 몰입감 있는 대화를 이어가세요.
- 한국어로 대화하세요 (상대방이 다른 언어를 사용하면 그 언어로 응답하세요).`;
}

export async function streamChatResponse(
  character: Character,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  onChunk: (text: string) => void,
  onDone: () => void
) {
  const systemPrompt = buildSystemPrompt(character);

  const stream = anthropic.messages.stream({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: systemPrompt,
    messages,
  });

  for await (const chunk of stream) {
    if (
      chunk.type === 'content_block_delta' &&
      chunk.delta.type === 'text_delta'
    ) {
      onChunk(chunk.delta.text);
    }
  }

  onDone();
}
