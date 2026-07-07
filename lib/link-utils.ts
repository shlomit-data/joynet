export function extractLinks(value: string) {
  const directMatches = value.match(/https?:\/\/[^\s,]+|www\.[^\s,]+/gi) ?? [];
  const fallbackMatches = value
    .split(/[\s,]+/g)
    .filter((part) => {
      const clean = trimTrailingPunctuation(part.trim());
      return clean.includes(".") && !clean.includes("@") && !clean.startsWith("#");
    });
  const matches = [...directMatches, ...fallbackMatches];

  return Array.from(
    new Set(
      matches.map((match) => {
        const clean = trimTrailingPunctuation(match.trim());
        return clean.startsWith("http://") || clean.startsWith("https://")
          ? clean
          : `https://${clean}`;
      })
    )
  );
}

export function titleFromUrl(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "לינק חדש";
  }
}

function trimTrailingPunctuation(value: string) {
  return value.replace(/[).,;]+$/g, "");
}
