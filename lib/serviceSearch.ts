function words(text: string) {
  return (
    text
      .toLowerCase()
      .replaceAll('ё', 'е')
      .match(/[\p{L}\p{N}]+/gu) ?? []
  );
}

function close(a: string, b: string) {
  if (b.includes(a)) return true;
  if (a.length < 3) return false;
  const target = b.slice(0, a.length);
  const row = Array.from({ length: target.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= target.length; j++) {
      const previous = row[j];
      row[j] = Math.min(row[j - 1] + 1, previous + 1, diagonal + Number(a[i - 1] !== target[j - 1]));
      diagonal = previous;
    }
  }
  return row[target.length] <= (a.length >= 7 ? 2 : 1);
}

export function matchesService(query: string, ...text: string[]) {
  const tokens = words(text.join(' '));
  return words(query).every((part) => tokens.some((token) => close(part, token)));
}
