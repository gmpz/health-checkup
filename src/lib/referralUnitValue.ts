export function splitReferralUnit(value: string) {
  const label = value.trim();
  const match = /^(\d{5})\s+(.+)$/.exec(label);
  return { code: match?.[1] ?? '', name: match?.[2]?.trim() ?? label };
}

export function referralUnitLabel(code?: string | null, name?: string | null) {
  return [code?.trim(), name?.trim()].filter(Boolean).join(' ');
}
