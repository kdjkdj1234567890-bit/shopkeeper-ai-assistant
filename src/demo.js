// DEMO MODE fallback generators.
// Used ONLY when Firebase is not configured or every AI path fails.
// Output is produced by simple local rules and is ALWAYS labelled as demo mode
// in the UI, so it is never presented as real AI output.
//
// Kept dependency-free so it can be unit-tested in Node (tests/demo.test.js).

function splitSentences(text) {
  return text
    .split(/(?<=[.!?。\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const URGENT_KEYWORDS = {
  ko: ['환불', '취소', '오늘', '지금', '급', '불만', '항의', '아파', '사고'],
  en: ['refund', 'cancel', 'today', 'now', 'urgent', 'complaint', 'angry', 'sick', 'accident'],
};

export function demoSummarize(inquiryText, lang = 'ko') {
  const lines = splitSentences(inquiryText).slice(0, 3);
  while (lines.length < 3) lines.push(lang === 'en' ? '(no content)' : '(내용 없음)');
  const urgent = (URGENT_KEYWORDS[lang] || URGENT_KEYWORDS.ko).some((k) => inquiryText.includes(k));
  return JSON.stringify(
    {
      summary: lines,
      urgent,
      urgent_reason: urgent
        ? lang === 'en'
          ? 'The message contains urgent wording. (demo judgement)'
          : '급한 표현이 포함되어 있습니다. (데모 판정)'
        : '',
    },
    null,
    2
  );
}

export function demoReply(inquiryText, tone, lang = 'ko') {
  const openers =
    lang === 'en'
      ? {
          kind: 'Hello, thank you for getting in touch.',
          concise: 'Hello, thanks for your message.',
          formal: 'Hello, thank you for contacting us.',
        }
      : {
          kind: '안녕하세요! 문의해주셔서 감사합니다.',
          concise: '안녕하세요. 문의 확인했습니다.',
          formal: '안녕하세요. 문의해주셔서 감사합니다.',
        };
  const closers =
    lang === 'en'
      ? {
          kind: 'Tell us whatever you need and we will take good care of it.',
          concise: 'We will check and get back to you.',
          formal: 'We will review it and reply to you shortly.',
        }
      : {
          kind: '편하게 말씀해주시면 잘 챙겨드릴게요.',
          concise: '확인 후 다시 안내드리겠습니다.',
          formal: '확인 후 정중히 안내드리겠습니다.',
        };
  const firstSentence = splitSentences(inquiryText)[0] || inquiryText;
  const snippet =
    firstSentence.length > 30 ? firstSentence.slice(0, 30) + '…' : firstSentence;
  if (lang === 'en') {
    return `${openers[tone] || openers.kind} We are looking into "${snippet}". ${closers[tone] || closers.kind}`;
  }
  return `${openers[tone] || openers.kind} "${snippet}" 건에 대해 확인 중입니다. ${closers[tone] || closers.kind}`;
}

export function demoPromo({ shopName, shopType, specialty }, lang = 'ko') {
  if (lang === 'en') {
    return [
      `1. ${shopName} — ${specialty}, made with care. Come by any time.`,
      `2. A neighbourhood ${shopType} called ${shopName}, where ${specialty} is prepared with care.`,
      `3. ${shopName} is waiting for you today with ${specialty}.`,
    ].join('\n');
  }
  return [
    `1. ${shopName} — ${specialty}로 준비했습니다. 편하게 들러주세요.`,
    `2. 동네 ${shopType} ${shopName}, ${specialty}를 정성껏 준비합니다.`,
    `3. 오늘도 ${shopName}에서 ${specialty}로 기다리고 있습니다.`,
  ].join('\n');
}

export function demoMemo(memoText, lang = 'ko') {
  const lines = splitSentences(memoText).filter((s) => s.length > 1);
  const name = lang === 'en' ? 'Regular customer' : '단골 손님';
  const rows = lines.slice(0, 5).map((line) => ({
    name,
    note: line,
    next: lang === 'en' ? 'Check the note and follow up' : '메모 확인 후 챙기기',
  }));
  if (rows.length === 0) {
    rows.push({
      name,
      note: lang === 'en' ? '(no notes)' : '(메모 없음)',
      next: '-',
    });
  }
  return JSON.stringify(rows, null, 2);
}
