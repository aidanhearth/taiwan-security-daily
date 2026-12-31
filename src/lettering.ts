/**
 * The masthead, drawn by hand for this paper: the flat-tipped marker of notices in Taiwanese shops. No typeface.
 * Every character stands on a 100 × 100 square, y runs down, one string is one stroke, in writing order.
 */
const box = (l: number, t: number, r: number, b: number) => [`M${l},${t - 5}L${l},${b + 4}`, `M${l},${t}L${r},${t}L${r},${b + 4}`, `M${l},${b - 2}L${r},${b - 2}`];
const GLYPH: Record<string, string[]> = {
  資: ['M9,7L22,15', 'M5,38L26,23', 'M47,2Q43,15 32,26', 'M43,11L90,10L80,22', 'M61,13Q59,33 31,42', 'M62,24Q72,36 95,41', ...box(24, 53, 77, 84), 'M24,63L77,63', 'M24,73L77,73', 'M38,87Q28,94 9,99', 'M62,87Q77,92 91,99'],
  安: ['M48,1L54,11', 'M9,16L9,34', 'M9,18L93,17L85,34', 'M45,29Q39,49 27,67Q57,77 82,97', 'M71,47Q60,85 14,98', 'M4,50L97,49'],
  日: [...box(23, 11, 77, 90), 'M23,49L77,49'],
  報: ['M28,2L28,33', 'M9,16L48,15', 'M3,33L54,32', 'M17,40L23,50', 'M41,39L34,50', 'M7,56L51,55', 'M4,73L54,72', 'M28,56L28,98', 'M63,4L63,98', 'M63,9L91,8L91,31L79,28', 'M64,47L91,46Q85,78 66,97', 'M69,58Q79,82 99,95'],
};
/** The more strokes, the thinner the pen. */
const PEN: Record<string, number> = { 資: 7.8, 安: 11.4, 日: 12.5, 報: 9 };
/** How each one sits: [turn in degrees, up/down]. */
const SWAY = [[-2.2, 1], [1.6, -2], [-1.4, 1.5], [2.2, 0]];

export function masthead(colour: string): string {
  const text = '資安日報',
    step = 108,
    pad = 11;
  const paths = [...text]
    .map((ch, i) => GLYPH[ch].map((d) => `<path transform="translate(${i * step} ${SWAY[i][1]}) rotate(${SWAY[i][0]} 50 50)" d="${d}" stroke-width="${PEN[ch]}"/>`).join(''))
    .join('');
  return `<svg class="letters" viewBox="${-pad} ${-pad} ${step * 4 - 8 + pad * 2} ${100 + pad * 2}" fill="none" stroke="${colour}" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}
