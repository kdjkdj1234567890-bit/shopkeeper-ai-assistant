// DEMO MODE fallback generators.
// Used ONLY when Firebase is not configured or every AI path fails.
// Output is produced by simple local rules and is ALWAYS labelled
// "데모 모드" in the UI, so it is never presented as real AI output.

function splitSentences(text) {
  return text
    .split(/(?<=[.!?。\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function demoSummarize(inquiryText) {
  const lines = splitSentences(inquiryText).slice(0, 3);
  while (lines.length < 3) lines.push('(내용 없음)');
  const urgentKeywords = ['환불', '취소', '오늘', '지금', '급', '불만', '항의', '아파', '사고'];
  const urgent = urgentKeywords.some((k) => inquiryText.includes(k));
  return JSON.stringify(
    {
      summary: lines,
      urgent,
      urgent_reason: urgent ? '급한 표현이 포함되어 있습니다. (데모 판정)' : '',
    },
    null,
    2
  );
}

export function demoReply(inquiryText, tone) {
  const openers = {
    kind: '안녕하세요! 문의해주셔서 감사합니다.',
    concise: '안녕하세요. 문의 확인했습니다.',
    formal: '안녕하세요. 문의해주셔서 감사합니다.',
  };
  const closers = {
    kind: '편하게 말씀해주시면 잘 챙겨드릴게요.',
    concise: '확인 후 다시 안내드리겠습니다.',
    formal: '확인 후 정중히 안내드리겠습니다.',
  };
  const firstSentence = splitSentences(inquiryText)[0] || inquiryText;
  const snippet =
    firstSentence.length > 30 ? firstSentence.slice(0, 30) + '…' : firstSentence;
  return `${openers[tone] || openers.kind} "${snippet}" 건에 대해 확인 중입니다. ${closers[tone] || closers.kind}`;
}

export function demoPromo({ shopName, shopType, specialty }) {
  return [
    `1. ${shopName} — ${specialty}로 준비했습니다. 편하게 들러주세요.`,
    `2. 동네 ${shopType} ${shopName}, ${specialty}를 정성껏 준비합니다.`,
    `3. 오늘도 ${shopName}에서 ${specialty}로 기다리고 있습니다.`,
  ].join('\n');
}

export function demoMemo(memoText) {
  const lines = splitSentences(memoText).filter((s) => s.length > 1);
  const rows = lines.slice(0, 5).map((line) => ({
    name: '단골 손님',
    note: line,
    next: '메모 확인 후 챙기기',
  }));
  if (rows.length === 0) {
    rows.push({ name: '단골 손님', note: '(메모 없음)', next: '-' });
  }
  return JSON.stringify(rows, null, 2);
}
