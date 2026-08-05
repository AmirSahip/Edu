export function XpBar({
  level,
  into,
  needed,
  percent,
}: {
  level: number;
  into: number;
  needed: number;
  percent: number;
}) {
  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-500">
        <span>Level {level}</span>
        <span>
          {into}/{needed} XP
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-400 transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
