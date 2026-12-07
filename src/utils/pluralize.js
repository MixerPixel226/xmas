/**
 * Returns the grammatically correct Russian word form for a given integer.
 * @param {number} count
 * @param {[string, string, string]} forms - [1 день, 2 дня, 5 дней]
 * @returns {string}
 */
export function pluralize(count, forms) {
  const cases = [2, 0, 1, 1, 1, 2];
  const index =
    count % 100 > 4 && count % 100 < 20
      ? 2
      : cases[count % 10 < 5 ? count % 10 : 5];
  return forms[index];
}
