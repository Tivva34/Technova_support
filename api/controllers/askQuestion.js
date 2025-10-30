/* Kort safety funktion mot dumma frågor */
export function isAllowedQuestion(question) {
  const forbidden = [
    "vad är javascript", "hur programmerar man", "vad är python", "vad kostar en glass",
  ];
  return !forbidden.some(f => question.toLowerCase().includes(f));
}
