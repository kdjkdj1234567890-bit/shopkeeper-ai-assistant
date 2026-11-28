// Prompt builders.
//
// The instructions themselves are written in English because Gemini Nano's
// on-device language support is limited (see docs/TECH-NOTES.md), but the
// requested OUTPUT language follows the UI language: Korean for Korean shop
// owners, English when the app runs in English. Either way the user gets text
// they can send to a customer as-is.

const LANG_NAME = { ko: 'Korean', en: 'English' };

function langName(lang) {
  return LANG_NAME[lang] || LANG_NAME.ko;
}

export function buildSummaryPrompt(inquiryText, lang = 'ko') {
  return `You are an assistant for a small shop owner in South Korea.
A customer left the following inquiry message. Summarize it in exactly 3 short ${langName(lang)} bullet lines, and judge whether it needs urgent attention (today, refund, complaint, reservation change, or time-sensitive request).

Inquiry:
"""
${inquiryText}
"""

Respond ONLY with valid JSON in this exact shape (${langName(lang)} text inside the JSON):
{"summary": ["line 1", "line 2", "line 3"], "urgent": true, "urgent_reason": "one short ${langName(lang)} reason or empty string"}`;
}

const TONE_MAP = {
  kind: 'warm and friendly, like a caring neighbourhood shop owner',
  concise: 'short and to the point, polite but brief',
  formal: 'very polite and formal business language (존댓말, 정중한 표현 in Korean)',
};

export function buildReplyPrompt(inquiryText, tone, lang = 'ko') {
  const toneDesc = TONE_MAP[tone] || TONE_MAP.kind;
  return `You are an assistant for a small shop owner in South Korea.
Write a draft reply in ${langName(lang)} to the following customer inquiry.
Tone: ${toneDesc}.
Keep it under 80 characters if possible, natural spoken ${langName(lang)}, no emojis, no false promises (do not invent discounts, dates, or services the shop did not mention).

Customer inquiry:
"""
${inquiryText}
"""

Respond with ONLY the draft reply text in ${langName(lang)}, nothing else.`;
}

export function buildPromoPrompt({ shopName, shopType, specialty, target, benefit }, lang = 'ko') {
  return `You are a marketing assistant for a small shop in South Korea.
Write 3 different promotional messages in ${langName(lang)} for this shop. Each one must be 1-2 sentences, natural and inviting, no emojis, no false claims (do not invent prices, discounts, awards, or opening dates).

Shop name: ${shopName}
Type of shop: ${shopType}
Specialty / menu: ${specialty}
Target customers: ${target}
What makes it special: ${benefit}

Respond with ONLY the 3 messages in ${langName(lang)}, numbered 1, 2, 3, one per line block.`;
}

export function buildMemoPrompt(memoText, lang = 'ko') {
  const fallbackName = lang === 'en' ? 'Regular customer' : '단골 손님';
  return `You are an assistant for a small shop owner in South Korea.
Turn the following free-form memo about regular customers into a tidy table.
Extract each customer (name or nickname if mentioned) with what they like / need and the next action for the shop.

Memo:
"""
${memoText}
"""

Respond ONLY with valid JSON in this exact shape (${langName(lang)} text inside the JSON):
[{"name": "customer name or nickname", "note": "what they like or need", "next": "next action for the shop"}]
If no customer name is mentioned, use "${fallbackName}" as the name.`;
}
