export function dayLabel(date: Date) {
  return date.toLocaleDateString("id-ID", { weekday: "short" });
}

export function startOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function buildClicksChart(
  clicks: { createdAt: Date }[],
  days = 7
): { day: string; klik: number }[] {
  const todayStart = startOfDay(new Date());
  const firstDay = new Date(todayStart);
  firstDay.setDate(firstDay.getDate() - (days - 1));

  const clicksByDay = new Map<string, number>();
  for (let i = 0; i < days; i++) {
    const d = new Date(firstDay);
    d.setDate(firstDay.getDate() + i);
    clicksByDay.set(d.toDateString(), 0);
  }
  for (const click of clicks) {
    const key = startOfDay(click.createdAt).toDateString();
    clicksByDay.set(key, (clicksByDay.get(key) || 0) + 1);
  }

  return Array.from(clicksByDay.entries()).map(([key, klik]) => ({
    day: dayLabel(new Date(key)),
    klik,
  }));
}

export function buildDeviceChart(
  groups: { device: string | null; _count: { _all: number } }[]
): { name: string; value: number }[] {
  const total = groups.reduce((a, g) => a + g._count._all, 0);
  return ["mobile", "desktop", "tablet", "unknown"]
    .map((name) => {
      const found = groups.find((g) => (g.device || "unknown") === name);
      const count = found?._count._all || 0;
      return {
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value: total ? Math.round((count / total) * 100) : 0,
      };
    })
    .filter((d) => d.value > 0);
}
