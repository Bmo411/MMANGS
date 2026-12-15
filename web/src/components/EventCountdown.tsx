import { useEffect, useState } from "react";
import { event } from "../../../api/src/event";

const start = Date.parse(event.startsAt);
export function EventCountdown() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const interval = window.setInterval(refresh, 1000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const seconds = Math.max(0, Math.ceil((start - now) / 1000));
  const units = [
    [Math.floor(seconds / 86400), "DÍAS"],
    [Math.floor(seconds / 3600) % 24, "HORAS"],
    [Math.floor(seconds / 60) % 60, "MIN"],
    [seconds % 60, "SEG"],
  ] as const;
  return (
    <section className="event-clock" aria-label="Cuenta regresiva para la posada">
      <div className="section-shell event-clock-inner">
        <div className="event-clock-heading">
          <span className="eyebrow"><span className="red-line" /> EL ORGULLO TIENE FECHA</span>
          <p>{seconds ? "LA CAMPANA SUENA EN" : "LA NOCHE HA LLEGADO"}</p>
        </div>
        <div className="event-clock-digits" role="timer" aria-live="off" aria-label="Tiempo restante">
          {units.map(([value, label]) => (
            <div key={label}><b>{String(value).padStart(2, "0")}</b><span>{label}</span></div>
          ))}
        </div>
        <div className="event-clock-date">
          <time dateTime={event.startsAt}>{event.date} / {event.year}</time>
          <span>{event.timeLabel}</span>
        </div>
      </div>
    </section>
  );
}
