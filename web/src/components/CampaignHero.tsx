import { useState } from "react";
import { ArrowDown, ArrowUpRight, Play } from "lucide-react";
import { event, fighters, fights, type Fight } from "../../../api/src/event";
const mainEvents = fights.filter((f) => f.mainEvent);
const byId = Object.fromEntries(fighters.map((f) => [f.id, f]));
export function CampaignHero({ onPlay }: { onPlay: (fight: Fight) => void }) {
  const [active, setActive] = useState(0);
  const fight = mainEvents[active];
  return (
    <section className="hero campaign-hero" aria-labelledby="hero-title">
      <div className="hero-art" key={fight.id}>
        <img
          src={fight.poster}
          alt={`${byId[fight.red].name} y ${byId[fight.blue].name}, póster generado con IA`}
          fetchPriority="high"
        />
        <div className="hero-art-shade" />
        <div className="hero-event-label">
          <span>MAIN EVENT {String(active + 1).padStart(2, "0")} / 03</span>
          <b>
            {byId[fight.red].name.toUpperCase()} <i>VS</i>{" "}
            {byId[fight.blue].name.toUpperCase()}
          </b>
        </div>
        <span className="hero-image-note">
          NUEVA FOTOGRAFÍA DE CAMPAÑA · GENERADA CON IA
        </span>
      </div>
      <div className="hero-inner">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="red-line" /> TRES ESTELARES. CERO PRETEXTOS.
          </div>
          <h1 id="hero-title">
            NOCHE DE
            <br />
            POCOS
            <br />
            <span>AMIGOS.</span>
            <sup>®</sup>
          </h1>
          <p>
            El recalentado puede esperar. <br />
            Las cuentas pendientes, no.
          </p>
          <div className="hero-actions">
            <a className="button button-red" href="#cartelera">
              ELIGE TU ESQUINA <ArrowUpRight size={19} />
            </a>
            <button className="hero-play" onClick={() => onPlay(fight)}>
              <span>
                <Play size={12} fill="currentColor" />
              </span>{" "}
              VER CARA A CARA
            </button>
          </div>
          <div className="hero-facts">
            <div>
              <b>
                {event.date.split(" ")[0]}<span>DIC {event.year}</span>
              </b>
              <small>
                LA POSADA
                <br />
                NO GAYS SAPI
              </small>
            </div>
            <span className="fact-separator" />
            <div>
              <b>{fights.length}</b>
              <small>
                PELEAS
                <br />
                DOS POR PERSONA
              </small>
            </div>
          </div>
        </div>
        <div className="hero-side">
          <span>LA AMISTAD SE QUEDA EN LA ESQUINA</span>
          <ArrowDown size={17} />
        </div>
      </div>
      <a href="#cartelera" className="hero-bottom-link">
        <span>DESLIZA. ELIGE. SOSTÉNLO.</span>
        <ArrowDown size={14} />
      </a>
      <div
        className="hero-main-tabs"
        role="group"
        aria-label="Los tres main events"
      >
        {mainEvents.map((f, i) => (
          <button
            key={f.id}
            onClick={() => setActive(i)}
            aria-pressed={i === active}
            className={i === active ? "active" : ""}
          >
            <small>ESTELAR 0{i + 1}</small>
            <span>
              {byId[f.red].name} <i>×</i> {byId[f.blue].name}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
