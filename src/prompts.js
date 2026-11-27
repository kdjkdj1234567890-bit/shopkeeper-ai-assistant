// Prompt builders.
// Prompts are written in English (Gemini Nano on-device supports a limited
// set of languages; Korean on-device output is UNVERIFIED — see
// docs/TECH-NOTES.md) and explicitly ask for a Korean response.
// Cloud fallback (Gemini via Firebase AI Logic) handles Korean reliably.

export function buildSummaryPrompt(inquiryText) {
  return `You are an assistant for a small shop owner in South Korea.
A customer left the following inquiry message. Summarize it in exactly 3 short Korean bullet lines, and judge whether it needs urgent attention (today, refund, complaint, reservation change, or time-sensitive request).

Inquiry:
"""
${inquiryText}
"""

Respond ONLY with valid JSON in this exact shape (Korean text inside the JSON):
{"summary": ["line 1", "line 2", "line 3"], "urgent": true, "urgent_reason": "one short Korean reason or empty string"}`;
}

const TONE_MAP = {
  kind: 'warm and friendly, like a caring neighbourhood shop owner',
  concise: 'short and to the point, polite but brief',
  formal: 'very polite and formal business Korean (존댓말, 정중한 표현)',
};

export function buildReplyPrompt(inquiryText, tone) {
  const toneDesc = TONE_MAP[tone] || TONE_MAP.kind;
  return `You are an assistant for a small shop owner in South Korea.
Write a draft reply in Korean to the following customer inquiry.
Tone: ${toneDesc}.
Keep it under 80 Korean characters if possible, natural spoken Korean, no emojis, no false promises (do not invent discounts, dates, or services the shop did not mention).

Customer inquiry:
"""
${inquiryText}
"""

Respond with ONLY the draft reply text in Korean, nothing else.`;
}

export function buildPromoPrompt({ shopName, shopType, specialty, target, benefit }) {
  return `You are a marketing assistant for a small shop in South Korea.
Write 3 different promotional messages in Korean for this shop. Each one must be 1-2 sentences, natural and inviting, no emojis, no false claims (do not invent prices, discounts, awards, or opening dates).

Shop name: ${shopName}
Type of shop: ${shopType}
Specialty / menu: ${specialty}
Target customers: ${target}
What makes it special: ${benefit}

Respond with ONLY the 3 messages in Korean, numbered 1, 2, 3, one per line block.`;
}

export function buildMemoPrompt(memoText) {
  return `You are an assistant for a small shop owner in South Korea.
Turn the following free-form memo about regular customers into a tidy table.
Extract each customer (name or nickname if mentioned) with what they like / need and the next action for the shop.

Memo:
"""
${memoText}
"""

Respond ONLY with valid JSON in this exact shape (Korean text inside the JSON):
[{"name": "customer name or 별명", "note": "what they like or need", "next": "next action for the shop"}]
If no customer name is mentioned, use "단골 손님" as the name.`;
}
