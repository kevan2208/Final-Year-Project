export function BudgetChart({
  segments
}: {
  segments: Array<{ label: string; value: number; color: string }>;
}) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  let running = 0;

  const background = segments
    .map((segment) => {
      const start = total > 0 ? (running / total) * 360 : 0;
      running += segment.value;
      const end = total > 0 ? (running / total) * 360 : 0;
      return `${segment.color} ${start}deg ${end}deg`;
    })
    .join(", ");

  return (
    <div className="flex items-center gap-8">
      <div
        className="h-[132px] w-[132px] rounded-full border border-[#f0f0f0]"
        style={{ background: `conic-gradient(${background || "#edd0cd 0deg 360deg"})` }}
      />
      <div className="space-y-3 text-[14px] text-muted">
        {segments.map((segment) => (
          <div key={segment.label} className="flex items-center gap-3">
            <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: segment.color }} />
            <span>{segment.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
