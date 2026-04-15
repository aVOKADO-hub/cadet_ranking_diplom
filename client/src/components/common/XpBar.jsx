export default function XpBar({ xp, xpProgress, xpNeeded, progressPercent, level }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-xs font-mono text-olive-300">
          XP: <span className="text-gold-400">{xp}</span>
        </span>
        <span className="text-xs font-mono text-olive-400">
          {xpNeeded > 0 ? `${xpProgress} / ${xpNeeded}` : 'МАКС. РІВЕНЬ'}
        </span>
      </div>
      <div className="xp-bar-track">
        <div
          className="xp-bar-fill"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      <p className="text-xs text-olive-400 mt-1">
        {xpNeeded > 0
          ? `До рівня ${level + 1}: ще ${xpNeeded - xpProgress} XP`
          : '🏆 Максимальний рівень'}
      </p>
    </div>
  );
}
