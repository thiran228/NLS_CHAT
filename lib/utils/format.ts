export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "month", month: "short", day: "numeric",
  });
}

export function formatInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function truncate(str: string, max: number): string {
  return str.length > max ? str.slice(0, max) + "…" : str;
}
