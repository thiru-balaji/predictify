function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function highlightText(text, tokens) {
  const safeText = String(text ?? "");
  const safeTokens = (tokens ?? [])
    .map((token) => String(token).trim())
    .filter(Boolean)
    .slice(0, 8);

  if (!safeTokens.length) {
    return safeText;
  }

  const pattern = safeTokens.map(escapeRegExp).join("|");
  const regex = new RegExp(`(${pattern})`, "ig");
  const parts = safeText.split(regex);

  return parts.map((part, index) => {
    const match = safeTokens.some((token) => part.toLowerCase() === token.toLowerCase());
    if (!match) {
      return part;
    }

    return (
      <mark
        key={`${part}-${index}`}
        className="rounded bg-brand-300/18 px-1 text-brand-100"
      >
        {part}
      </mark>
    );
  });
}
