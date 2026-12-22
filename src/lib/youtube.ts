export function getYouTubeId(input: string | null | undefined): string {
  if (!input) return "";
  const raw = input.trim();
  const urlMatch = raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  if (urlMatch) return urlMatch[1];
  if (/^[A-Za-z0-9_-]{6,}$/.test(raw)) return raw;
  return "";
}
