import {
  ArrowUpRight,
  Crosshair,
  Eye,
  Shield,
  Swords,
  TrendingUp,
} from "lucide-react";
import { fighters, fights, type Fight } from "../../../api/src/event";
import type { Pulse } from "../lib/api";
import { Portrait } from "./Portrait";
export function FighterInsights({
  selectedId,
  onSelect,
  pulse,
  pulseError,
  onPlay,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
  pulse: Pulse;
  pulseError: boolean;
  onPlay: (fight: Fight) => void;
}) {
  const fighter = fighters.find((f) => f.id === selectedId) ?? fighters[0];
  const schedule = fights.filter(
    (f) => f.red === fighter.id || f.blue === fighter.id,
  );
  const total = schedule.reduce(
    (sum, f) => sum + (pulse.results[f.id]?.total ?? 0),
    0,
  );
  const support = schedule.reduce(
    (sum, f) =>
      sum + (pulse.results[f.id]?.[f.red === fighter.id ? "red" : "blue"] ?? 0),
    0,
  );
  const byId = Object.fromEntries(fighters.map((f) => [f.id, f]));
  return (
    <section
      className="insights-section"
      id="insights"
      aria-labelledby="insights-title"
    >
      <div className="section-shell">
        <div className="section-eyebrow">
          <span className="eyebrow">
            <span className="red-line" /> EL EXPEDIENTE / FIGHTER INSIGHTS
          </span>
          <span className="edition-label">CONOCE TU ESQUINA</span>
        </div>
        <div className="section-heading">
          <h2 id="insights-title">
            MÁS QUE UNA CARA.
            <br />
            <span>UN PROBLEMA DISTINTO.</span>
          </h2>
          <p>El apoyo de la banda y el personaje detrás de cada pelea.</p>
        </div>
        <div
          className="insight-picker"
          role="group"
          aria-label="Elegir expediente de peleador"
        >
          {fighters.map((f) => (
            <button
              key={f.id}
              className={f.id === fighter.id ? "active" : ""}
              onClick={() => onSelect(f.id)}
              aria-pressed={f.id === fighter.id}
            >
              {f.name}
            </button>
          ))}
        </div>
        <article className="fighter-dossier" key={fighter.id}>
          <div
            className={`dossier-art ${fighter.id === "bmo" ? "dossier-ultra" : ""}`}
          >
            <Portrait fighter={fighter} loading="eager" />
            <span className="dossier-stamp">
              PFC / EXPEDIENTE{" "}
              {String(fighters.indexOf(fighter) + 1).padStart(2, "0")}
            </span>
            <div className="dossier-name">
              <span>“{fighter.nickname}”</span>
              <h3>{fighter.name}</h3>
              <small>{fighter.tag}</small>
            </div>
          </div>
          <div className="dossier-copy">
            <div className="dossier-kicker">
              <Swords size={15} /> DOS PELEAS. UN SOLO NOMBRE.
            </div>
            <h4>{fighter.headline}</h4>
            <p className="dossier-intro">{fighter.insight}</p>
            <div className="dossier-stats">
              <div>
                <b>02</b>
                <span>APARICIONES</span>
              </div>
              <div>
                <b>
                  {pulseError || !total
                    ? "—"
                    : `${Math.round((support / total) * 100)}%`}
                </b>
                <span>APOYO EN SUS PELEAS</span>
              </div>
              <div>
                <b>{pulseError ? "—" : support}</b>
                <span>VOTOS A FAVOR</span>
              </div>
            </div>
            <p className="dossier-data-note">
              <TrendingUp size={11} />
              {pulseError
                ? "El pulso no está disponible en este momento."
                : total
                  ? `${total} votos emitidos entre sus dos combates. Resultados reales.`
                  : "El apoyo aparecerá cuando la banda guarde sus quinielas."}
            </p>
            <div className="dossier-insights">
              <div>
                <Eye size={16} />
                <span>
                  EL PERSONAJE<b>{fighter.style}</b>
                </span>
              </div>
              <div>
                <Crosshair size={16} />
                <span>
                  LA CLAVE DEL GUIÓN<b>{fighter.keyToWin}</b>
                </span>
              </div>
              <div>
                <Shield size={16} />
                <span>
                  SU PUNTO DE TENSIÓN<b>{fighter.watchOut}</b>
                </span>
              </div>
            </div>
            <blockquote>
              “{fighter.quote}”
              <small>FRASE DE CAMPAÑA · FICCIÓN EDITORIAL</small>
            </blockquote>
            <div className="dossier-schedule">
              <span>SUS DOS CITAS</span>
              {schedule.map((f) => {
                const rival = byId[f.red === fighter.id ? f.blue : f.red];
                return (
                  <button key={f.id} onClick={() => onPlay(f)}>
                    <span>
                      {f.mainEvent ? "MAIN EVENT" : "CARTELERA"}
                      <b>vs {rival.name}</b>
                    </span>
                    <ArrowUpRight size={19} />
                  </button>
                );
              })}
            </div>
            <p className="editorial-note">
              Los apodos, estilos, frases e insights son una lectura creativa
              para la campaña entre amigos; no son datos deportivos verificados.
              El apoyo y los votos sí provienen de la quiniela.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
