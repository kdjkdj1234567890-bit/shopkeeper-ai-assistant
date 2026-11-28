// Extract a JSON object or array from model output.
//
// Kept in its own dependency-free module so it can be unit-tested in Node
// without loading the Firebase SDK (see tests/json.test.js).

export function extractJson(text) {
  if (!text) return null;
  const objMatch = text.match(/\{[\s\S]*\}/);
  const arrMatch = text.match(/\[[\s\S]*\]/);
  const candidate =
    objMatch && arrMatch
      ? objMatch.index <= arrMatch.index
        ? objMatch[0]
        : arrMatch[0]
      : objMatch
        ? objMatch[0]
        : arrMatch
          ? arrMatch[0]
          : null;
  if (!candidate) return null;
  try {
    return JSON.parse(candidate);
  } catch {
    return null;
  }
}
