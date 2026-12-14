import type { Fighter } from "../../../api/src/event";
export function Portrait({
  fighter,
  className = "",
  loading = "lazy",
}: {
  fighter: Fighter;
  className?: string;
  loading?: "lazy" | "eager";
}) {
  return (
    <div
      className={`generated-portrait portrait-${fighter.portraitSide} ${className}`}
    >
      <img
        src={fighter.image}
        alt={`${fighter.name}, retrato de campaña generado con IA`}
        loading={loading}
      />
    </div>
  );
}
