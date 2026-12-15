import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowRight,
  Check,
  CheckCheck,
  ChevronRight,
  CircleHelp,
  Flame,
  LoaderCircle,
  Play,
  Share2,
  Swords,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  event,
  fighters,
  fights,
  type Fight,
  type Fighter,
  type Picks,
} from "../../api/src/event";
import { request, type Pulse, type SavedBallot } from "./lib/api";
import { Modal } from "./components/Modal";
import { Portrait as Photo } from "./components/Portrait";
import { CampaignHero } from "./components/CampaignHero";
import { EventCountdown } from "./components/EventCountdown";
import { OffringGallery } from "./components/OffringGallery";
import { FighterInsights } from "./components/FighterInsights";

const byId = Object.fromEntries(fighters.map((f) => [f.id, f]));
const emptyPulse: Pulse = { ballots: 0, results: {} };
const STORAGE_KEY = "pfc-draft-v1";
type Draft = { alias: string; picks: Picks };
function readDraft(): Draft {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    const picks: Picks = {};
    for (const fight of fights)
      if (
        raw.picks?.[fight.id] === fight.red ||
        raw.picks?.[fight.id] === fight.blue
      )
        picks[fight.id] = raw.picks[fight.id];
    return {
      alias: typeof raw.alias === "string" ? raw.alias.slice(0, 24) : "",
      picks,
    };
  } catch {
    return { alias: "", picks: {} };
  }
}
function Logo({ footer = false }: { footer?: boolean }) {
  return (
    <a
      className={`logo ${footer ? "logo-footer" : ""}`}
      href="#inicio"
      aria-label="Posada Fight Club, inicio"
    >
      <b>
        PFC<span>®</span>
      </b>
      <span>
        POSADA
        <br />
        FIGHT CLUB
      </span>
    </a>
  );
}
function FightCard({
  fight,
  index,
  selected,
  onPick,
  onFaceoff,
  result,
  disabled,
}: {
  fight: Fight;
  index: number;
  selected?: string;
  onPick: (id: string, fighter: string) => void;
  onFaceoff: (fight: Fight) => void;
  result?: Pulse["results"][string];
  disabled: boolean;
}) {
  const red = byId[fight.red],
    blue = byId[fight.blue];
  return (
    <article
      className={`fight-card ${fight.mainEvent ? "featured-card" : ""} ${selected ? "has-pick" : ""}`}
    >
      <div className="fight-top">
        <span>
          <i>{String(index + 1).padStart(2, "0")}</i>
          {fight.label}
        </span>
        {selected ? (
          <span className="selected-label">
            <Check size={12} /> PICK LISTO
          </span>
        ) : (
          <span className="round-label">CARA A CARA</span>
        )}
      </div>
      <button
        className="fight-art"
        onClick={() => onFaceoff(fight)}
        aria-label={`Ver cara a cara de ${red.name} contra ${blue.name}`}
      >
        <img
          className="main-fight-image"
          src={fight.poster}
          alt={`${red.name} contra ${blue.name}, póster generado con IA`}
          loading="lazy"
        />
        <div className="art-shade" />
        <span className="art-vs">VS</span>
        <span className="art-play">
          <Play size={13} fill="currentColor" /> VER CARA A CARA
        </span>
        <div className="fight-names">
          <div>
            <small>“{red.nickname}”</small>
            <h3>{red.name}</h3>
          </div>
          <div>
            <small>“{blue.nickname}”</small>
            <h3>{blue.name}</h3>
          </div>
        </div>
      </button>
      <p className="fight-description">{fight.description}</p>
      <div
        className="pick-options"
        role="group"
        aria-label={`Favorito: ${red.name} vs ${blue.name}`}
      >
        {[red, blue].map((fighter) => (
          <button
            key={fighter.id}
            className={`pick-button ${selected === fighter.id ? "picked" : ""}`}
            aria-pressed={selected === fighter.id}
            disabled={disabled}
            onClick={() => onPick(fight.id, fighter.id)}
          >
            <span>
              {selected === fighter.id ? "MI FAVORITO" : "VOY CON"}
              <strong>{fighter.name}</strong>
            </span>
            {selected === fighter.id ? (
              <Check size={19} />
            ) : (
              <ArrowUpRight size={19} />
            )}
          </button>
        ))}
      </div>
      <div className="card-pulse">
        <span>
          <span className="tiny-dot" /> EL PULSO DE LA BANDA
        </span>
        <b>
          {result?.total
            ? `${Math.round((result.red / result.total) * 100)}% / ${Math.round((result.blue / result.total) * 100)}%`
            : "SIN VOTOS AÚN"}
        </b>
      </div>
    </article>
  );
}
function Faceoff({ fight, onClose }: { fight: Fight; onClose: () => void }) {
  const [replay, setReplay] = useState(0);
  const [sound, setSound] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);
  const red = byId[fight.red],
    blue = byId[fight.blue];
  useEffect(
    () => () => {
      void audioRef.current?.close();
    },
    [],
  );
  function toggleSound() {
    if (sound) {
      void audioRef.current?.suspend();
      setSound(false);
      return;
    }
    const ctx = audioRef.current ?? new AudioContext();
    audioRef.current = ctx;
    void ctx.resume();
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(85, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(28, ctx.currentTime + 1.5);
    gain.gain.setValueAtTime(0.16, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 2);
    setSound(true);
  }
  return (
    <Modal
      title="PFC ORIGINALS / EL CARA A CARA"
      onClose={onClose}
      className="faceoff-modal"
    >
      <div className="faceoff-stage" key={replay}>
        {!videoFailed ? (
          <video
            className="faceoff-video"
            src={`/videos/${fight.id}.webm?v=${event.startsAt.slice(0, 10)}`}
            autoPlay
            muted
            playsInline
            controls
            preload="metadata"
            onError={() => setVideoFailed(true)}
            aria-label={`Teaser de ${red.name} contra ${blue.name}`}
          />
        ) : (
          <>
            <div className="faceoff-grid" />
            <span className="faceoff-watermark">PFC</span>
            <img
              className="faceoff-hero"
              src={fight.poster}
              alt={`Póster generado de ${red.name} contra ${blue.name}`}
            />
            <div className="faceoff-gradient" />
            <div className="faceoff-flash" />
            <div className="faceoff-heading">
              <span>NO GAYS SAPI PRESENTA</span>
              <h2>
                {red.name}
                <em>VS</em>
                {blue.name}
              </h2>
              <b>{event.date} {event.year} · POSADA FIGHT CLUB</b>
            </div>
            <div className="faceoff-bottom">
              <span>INTRO ANIMADA · ARTE GENERADO CON IA</span>
              <button
                className="icon-button"
                onClick={toggleSound}
                aria-label={
                  sound ? "Silenciar efecto" : "Activar efecto de sonido"
                }
              >
                {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>
            </div>
            <div className="film-progress">
              <i />
            </div>
          </>
        )}
      </div>
      <div className="faceoff-actions">
        <div>
          <p>La amistad se queda en la esquina.</p>
          <small>INTRO ANIMADA · ARTE GENERADO CON IA</small>
        </div>
        <div>
          <a className="text-button" href={`/videos/${fight.id}.webm?v=${event.startsAt.slice(0, 10)}`} download>
            DESCARGAR TEASER <ArrowDown size={13} />
          </a>
          <button
            className="text-button"
            onClick={() => {
              setReplay((n) => n + 1);
            }}
          >
            REPETIR INTRO <Play size={13} />
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default function App() {
  const [initialDraft] = useState(readDraft);
  const [picks, setPicks] = useState<Picks>(initialDraft.picks);
  const [alias, setAlias] = useState(initialDraft.alias);
  const [saved, setSaved] = useState<SavedBallot | null>(null);
  const [pulse, setPulse] = useState<Pulse>(emptyPulse);
  const [pulseError, setPulseError] = useState(false);
  const [identityLoaded, setIdentityLoaded] = useState(false);
  const [votingOpen, setVotingOpen] = useState(true);
  const [configLoaded, setConfigLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [faceoff, setFaceoff] = useState<Fight | null>(null);
  const [modal, setModal] = useState<"pulse" | "rules" | null>(null);
  const [onlyPicks, setOnlyPicks] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [rosterOpen, setRosterOpen] = useState(false);
  const [selectedFighter, setSelectedFighter] = useState(fighters[0].id);
  const changed = useRef(false);
  const count = Object.keys(picks).length;
  const isSaved =
    !!saved &&
    saved.alias === alias.trim() &&
    fights.every((f) => saved.picks[f.id] === picks[f.id]);
  const loadPulse = async () => {
    try {
      setPulse(await request<Pulse>("/results"));
      setPulseError(false);
    } catch {
      setPulseError(true);
    }
  };
  useEffect(() => {
    let alive = true;
    request<{ votingOpen: boolean }>("/event")
      .then((data) => {
        if (alive) {
          setVotingOpen(data.votingOpen);
          setConfigLoaded(true);
        }
      })
      .catch(() => {
        if (alive)
          setSaveError(
            "No se pudo cargar la quiniela. Recarga para reconectar.",
          );
      });
    request<{ ballot: SavedBallot | null }>("/ballot")
      .then(({ ballot }) => {
        if (!alive) return;
        setSaved(ballot);
        if (
          ballot &&
          !changed.current &&
          !Object.keys(initialDraft.picks).length
        ) {
          setPicks(ballot.picks);
          setAlias(ballot.alias);
        }
        setIdentityLoaded(true);
      })
      .catch(() => {
        if (alive)
          setSaveError(
            "No pudimos recuperar tu sesión. Recarga antes de guardar.",
          );
      });
    void loadPulse();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void loadPulse();
    }, 30_000);
    return () => {
      alive = false;
      clearInterval(interval);
    };
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ alias, picks }));
    } catch {
      /* La sesión del servidor sigue funcionando sin almacenamiento local. */
    }
  }, [alias, picks]);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 5000);
    return () => clearTimeout(timer);
  }, [message]);
  const pick = (fightId: string, fighterId: string) => {
    changed.current = true;
    setSaveError("");
    setPicks((old) => ({ ...old, [fightId]: fighterId }));
  };
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (count !== fights.length || saving || !identityLoaded || !configLoaded)
      return;
    setSaving(true);
    setSaveError("");
    try {
      const result = await request<{ ballot: SavedBallot }>("/ballot", {
        method: "PUT",
        body: JSON.stringify({ alias, picks }),
      });
      setSaved(result.ballot);
      setMessage("Tu quiniela está dentro. Ahora a sostener esos picks.");
      void loadPulse();
    } catch (error) {
      setSaveError((error as Error).message);
    } finally {
      setSaving(false);
    }
  }
  async function share() {
    const lines = fights.map(
      (f) =>
        `${byId[f.red].name} vs ${byId[f.blue].name}: ${picks[f.id] ? byId[picks[f.id]].name : "por elegir"}`,
    );
    const text = `Mi quiniela · Posada Fight Club\n${lines.join("\n")}\n${event.date} ${event.year} · ${event.timeLabel} · No Gays SAPI`;
    try {
      if (navigator.share)
        await navigator.share({
          title: "Mis picks · PFC",
          text,
          url: window.location.origin,
        });
      else {
        await navigator.clipboard.writeText(
          `${text}\n${window.location.origin}`,
        );
        setMessage("Quiniela copiada. Pégala en el grupo.");
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError")
        setMessage(
          "No se pudo compartir. Intenta de nuevo desde tu navegador.",
        );
    }
  }
  const filteredFights = onlyPicks ? fights.filter((f) => picks[f.id]) : fights;
  return (
    <>
      <div className="announcement">
        <span>NO GAYS SAPI PRESENTA</span>
        <span>
          LA POSADA SE SALIÓ DE CONTROL <Swords size={12} />
        </span>
        <span>
          {event.date} <span className="announcement-year">/ {event.year}</span>
        </span>
      </div>
      <header className="header" id="inicio">
        <div className="header-inner">
          <Logo />
          <nav
            className={menuOpen ? "nav-open" : ""}
            aria-label="Navegación principal"
          >
            <a href="#cartelera" onClick={() => setMenuOpen(false)}>
              LA CARTELERA
            </a>
            <a href="#peleadores" onClick={() => setMenuOpen(false)}>
              LOS PELEADORES
            </a>
            <a href="#insights" onClick={() => setMenuOpen(false)}>
              INSIGHTS
            </a>
            <a href="#fuera-del-ring" onClick={() => setMenuOpen(false)}>FUERA DEL RING</a>
            <button
              onClick={() => {
                setModal("pulse");
                void loadPulse();
                setMenuOpen(false);
              }}
            >
              EL PULSO <span className="tiny-dot" />
            </button>
          </nav>
          <a href="#quiniela" className="header-cta">
            MI QUINIELA{" "}
            <span>
              {count}/{fights.length}
            </span>
            <ArrowUpRight size={15} />
          </a>
          <button
            className="mobile-menu icon-button"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <span className="hamburger">☰</span>}
          </button>
        </div>
      </header>
      <main>
        <CampaignHero onPlay={setFaceoff} />
        <EventCountdown />
        <div className="ticker" aria-hidden="true">
          <div>
            {Array.from({ length: 4 }, (_, i) => (
              <span key={i}>
                BUENOS AMIGOS <Swords /> MALAS INTENCIONES{" "}
                <span className="ticker-star">✳</span> POSADA FIGHT CLUB{" "}
                <Swords />
              </span>
            ))}
          </div>
        </div>
        <section
          className="card-section section-shell"
          id="cartelera"
          aria-labelledby="card-title"
        >
          <div className="section-eyebrow">
            <span className="eyebrow">
              <span className="red-line" /> LA CARTELERA OFICIAL
            </span>
            <span className="edition-label">PFC 001 / {event.date} {event.year}</span>
          </div>
          <div className="section-heading">
            <h2 id="card-title">
              HABLA AHORA.
              <br />
              <span>SOSTÉNLO EN EL RING.</span>
            </h2>
            <p>
              Diez peleas. Tú eliges quién se lleva el orgullo.
              <br />
              Arma tu quiniela antes de que suene la campana.
            </p>
          </div>
          <div className="content-layout">
            <div className="fight-list">
              <div className="fight-tabs">
                <button
                  onClick={() => setOnlyPicks(false)}
                  className={!onlyPicks ? "active" : ""}
                  aria-pressed={!onlyPicks}
                >
                  TODAS LAS PELEAS{" "}
                  <span>{String(fights.length).padStart(2, "0")}</span>
                </button>
                <button
                  onClick={() => setOnlyPicks(true)}
                  className={onlyPicks ? "active" : ""}
                  aria-pressed={onlyPicks}
                >
                  MIS PICKS <span>{String(count).padStart(2, "0")}</span>
                </button>
                <span className="voting-status">
                  <span className="tiny-dot" />
                  {configLoaded
                    ? votingOpen
                      ? "QUINIELA ABIERTA"
                      : "QUINIELA CERRADA"
                    : "CONECTANDO"}
                </span>
              </div>
              <div className="fight-grid">
                {filteredFights.map((f) => (
                  <FightCard
                    key={f.id}
                    fight={f}
                    index={fights.findIndex((a) => a.id === f.id)}
                    selected={picks[f.id]}
                    onPick={pick}
                    onFaceoff={setFaceoff}
                    result={pulse.results[f.id]}
                    disabled={!votingOpen || saving}
                  />
                ))}
                {onlyPicks && !count && (
                  <div className="empty-picks">
                    <Swords size={36} />
                    <h3>TODAVÍA NO TE MOJAS.</h3>
                    <p>Elige tu primer favorito para empezar.</p>
                    <button
                      className="button button-red"
                      onClick={() => setOnlyPicks(false)}
                    >
                      VER LA CARTELERA <ArrowRight size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
            <aside
              className="ballot"
              id="quiniela"
              aria-labelledby="ballot-title"
            >
              <div className="ticket-rip" />
              <div className="ballot-body">
                <div className="ballot-eyebrow">
                  <span>TU BOLETO AL DRAMA</span>
                  <Swords size={17} />
                </div>
                <div className="ballot-heading">
                  <h2 id="ballot-title">
                    MI QUINIELA<span>.</span>
                  </h2>
                  <span>
                    {String(count).padStart(2, "0")}
                    <small>/ {fights.length}</small>
                  </span>
                </div>
                <div className="progress-track">
                  <i style={{ width: `${(count / fights.length) * 100}%` }} />
                </div>
                <p className="ballot-help">
                  {count === fights.length
                    ? "Ya elegiste esquina. Ponle tu nombre."
                    : "Elige un ganador en cada pelea."}
                </p>
                <ol className="ballot-picks">
                  {fights.map((fight, i) => (
                    <li key={fight.id}>
                      <span className="ballot-number">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <small>
                          {byId[fight.red].name} vs {byId[fight.blue].name}
                        </small>
                        <b className={picks[fight.id] ? "" : "unpicked"}>
                          {picks[fight.id]
                            ? byId[picks[fight.id]].name
                            : "Por elegir"}
                        </b>
                      </div>
                      {picks[fight.id] ? (
                        <Check size={16} className="pick-check" />
                      ) : (
                        <span className="unpicked-mark">—</span>
                      )}
                    </li>
                  ))}
                </ol>
                <form onSubmit={save}>
                  <label htmlFor="alias">QUE SE SEPA QUIÉN LO DIJO</label>
                  <input
                    id="alias"
                    autoComplete="nickname"
                    value={alias}
                    onChange={(e) => {
                      changed.current = true;
                      setAlias(e.target.value);
                      setSaveError("");
                    }}
                    placeholder="Tu nombre o apodo"
                    minLength={2}
                    maxLength={24}
                    required
                    disabled={saving || !votingOpen}
                  />
                  <button
                    className={`button save-button ${isSaved ? "is-saved" : ""}`}
                    type="submit"
                    disabled={
                      count !== fights.length ||
                      alias.trim().length < 2 ||
                      saving ||
                      !votingOpen ||
                      !identityLoaded ||
                      !configLoaded ||
                      isSaved
                    }
                  >
                    {saving ? (
                      <>
                        <LoaderCircle className="spin" size={17} /> GUARDANDO
                      </>
                    ) : isSaved ? (
                      <>
                        QUINIELA GUARDADA <CheckCheck size={17} />
                      </>
                    ) : !votingOpen ? (
                      "QUINIELA CERRADA"
                    ) : (
                      <>
                        GUARDAR MI QUINIELA <ArrowUpRight size={17} />
                      </>
                    )}
                  </button>
                  {saveError && (
                    <p className="form-error" role="alert">
                      {saveError}
                    </p>
                  )}
                  <p className="ballot-footnote">
                    Por el orgullo, sin dinero de por medio.
                    <br />
                    Puedes cambiar tus picks mientras esté abierta.
                  </p>
                </form>
                {saved && (
                  <button className="share-button" onClick={() => void share()}>
                    <Share2 size={14} /> COMPARTIR MIS PICKS
                  </button>
                )}
                <button
                  className="ballot-rules"
                  onClick={() => setModal("rules")}
                >
                  <CircleHelp size={13} /> CÓMO SE JUEGA
                </button>
              </div>
              <div className="ticket-bottom">
                <span>PFC — NO GAYS SAPI</span>
                <div className="barcode" aria-hidden="true" />
                <span>{event.date} {event.year} / ADMIT ONE</span>
              </div>
            </aside>
          </div>
          <div className="pulse-strip">
            <div className="pulse-strip-icon">
              <Flame size={24} />
            </div>
            <div>
              <b>EL GRUPO YA ESTÁ HABLANDO.</b>
              <p>
                {pulseError
                  ? "El pulso no está disponible. Reintenta en un momento."
                  : pulse.ballots
                    ? `${pulse.ballots} ${pulse.ballots === 1 ? "quiniela registrada" : "quinielas registradas"}. Los números no mienten. Tus amigos, tal vez.`
                    : "Todavía no hay quinielas guardadas. Sé el primero en mojarte."}
              </p>
            </div>
            <button
              className="text-button"
              onClick={() => {
                setModal("pulse");
                void loadPulse();
              }}
            >
              VER EL PULSO <ArrowUpRight size={17} />
            </button>
          </div>
        </section>
        <section className="roster-section" id="peleadores">
          <div className="section-shell">
            <div className="section-eyebrow">
              <span className="eyebrow">
                <span className="red-line" /> CONOCE A TUS MALAS DECISIONES
              </span>
              <span className="edition-label">EL ROSTER / 10</span>
            </div>
            <div className="section-heading">
              <h2>
                CARAS CONOCIDAS.
                <br />
                <span>INTENCIONES DUDOSAS.</span>
              </h2>
              <button
                className="text-button"
                onClick={() => setRosterOpen(!rosterOpen)}
              >
                {rosterOpen ? "VER MENOS" : "VER A TODOS"}{" "}
                <ArrowUpRight size={18} />
              </button>
            </div>
            <div className="roster-grid">
              {(rosterOpen ? fighters : fighters.slice(0, 4)).map(
                (fighter, i) => (
                  <article
                    className={`fighter-card ${fighter.id === "bmo" ? "ultra-card" : ""}`}
                    key={fighter.id}
                  >
                    <div className="fighter-portrait">
                      <Photo fighter={fighter} />
                      <div className="fighter-shade" />
                      <span className="fighter-index">
                        PFC / {String(i + 1).padStart(2, "0")}
                      </span>
                      {fighter.id === "bmo" && (
                        <span className="ultra-label">AI ENERGY / 9000+</span>
                      )}
                      <div className="fighter-portrait-name">
                        <small>“{fighter.nickname}”</small>
                        <h3>{fighter.name}</h3>
                      </div>
                    </div>
                    <p>{fighter.tag}</p>
                    <button
                      className="profile-open"
                      onClick={() => {
                        setSelectedFighter(fighter.id);
                        document
                          .getElementById("insights")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      VER EXPEDIENTE <ArrowUpRight size={13} />
                    </button>
                  </article>
                ),
              )}
            </div>
          </div>
        </section>
        <FighterInsights
          selectedId={selectedFighter}
          onSelect={setSelectedFighter}
          pulse={pulse}
          pulseError={pulseError}
          onPlay={setFaceoff}
        />
        <OffringGallery />
        <section className="manifesto section-shell">
          <span>UN EVENTO DE NO GAYS SAPI</span>
          <h2>
            LO QUE PASA EN LA POSADA,
            <br />
            <em>SE QUEDA EN EL GRUPO.</em>
          </h2>
          <a href="#cartelera" className="button button-red">
            ME FALTA ELEGIR ESQUINA <ArrowUpRight size={18} />
          </a>
          <Swords className="manifesto-swords" aria-hidden="true" />
        </section>
      </main>
      <footer>
        <div className="section-shell footer-main">
          <Logo footer />
          <p>
            Una posada. Demasiado orgullo.
            <br />
            Hecho para la banda, por la banda.
          </p>
          <div>
            <button onClick={() => setModal("rules")}>
              LAS REGLAS <ArrowUpRight size={13} />
            </button>
            <a href="#inicio">VOLVER ARRIBA ↑</a>
          </div>
        </div>
        <div className="section-shell footer-bottom">
          <span>NO GAYS SAPI · POSADA FIGHT CLUB · VOL. 01</span>
          <span>DIEZ PELEADORES. DIEZ PELEAS. TODO EL ARTE GENERADO.</span>
        </div>
      </footer>
      <a href="#quiniela" className="mobile-ballot">
        <span>
          <b>MI QUINIELA</b> {count}/{fights.length} favoritos
        </span>
        <span>
          {isSaved ? (
            <CheckCheck size={18} />
          ) : (
            <>
              IR A MIS PICKS <ChevronRight size={17} />
            </>
          )}
        </span>
      </a>
      {message && (
        <div className="toast" role="status">
          <Check size={17} />
          {message}
          <button aria-label="Cerrar aviso" onClick={() => setMessage("")}>
            <X size={15} />
          </button>
        </div>
      )}
      {faceoff && <Faceoff fight={faceoff} onClose={() => setFaceoff(null)} />}
      {modal === "pulse" && (
        <Modal
          title="EL PULSO / LA BANDA DECIDE"
          onClose={() => setModal(null)}
        >
          <div className="pulse-modal-content">
            <span className="eyebrow">
              <span className="red-line" /> EL FAVORITO DEL GRUPO
            </span>
            <h2>
              QUE HABLEN
              <br />
              LOS NÚMEROS.
            </h2>
            <p>
              {pulse.ballots}{" "}
              {pulse.ballots === 1
                ? "quiniela guardada"
                : "quinielas guardadas"}{" "}
              · Solo votos reales.
            </p>
            {pulseError && (
              <p className="form-error" role="alert">
                No se pudieron cargar los resultados.{" "}
                <button onClick={() => void loadPulse()}>Reintentar</button>
              </p>
            )}
            {fights.map((fight) => {
              const result = pulse.results[fight.id];
              const percent = result?.total
                ? Math.round((result.red / result.total) * 100)
                : 50;
              return (
                <div className="result-row" key={fight.id}>
                  <div>
                    <b>{byId[fight.red].name}</b>
                    <span>VS</span>
                    <b>{byId[fight.blue].name}</b>
                  </div>
                  <div className="result-bar">
                    <i style={{ width: `${percent}%` }} />
                  </div>
                  <div>
                    <span>
                      {result?.total
                        ? `${percent}% · ${result.red} votos`
                        : "0 votos"}
                    </span>
                    <span>
                      {result?.total
                        ? `${100 - percent}% · ${result.blue} votos`
                        : "0 votos"}
                    </span>
                  </div>
                </div>
              );
            })}
            <button
              className="button button-red"
              onClick={() => {
                setModal(null);
                document
                  .getElementById("cartelera")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              YO TAMBIÉN ME MOJO <ArrowUpRight size={17} />
            </button>
          </div>
        </Modal>
      )}
      {modal === "rules" && (
        <Modal
          title="LAS REGLAS / SIN LETRAS CHIQUITAS"
          onClose={() => setModal(null)}
        >
          <div className="rules-content">
            <h2>
              SE JUEGA
              <br />
              CON EL ORGULLO.
            </h2>
            <ol>
              <li>
                <b>Elige una esquina.</b> Un favorito por cada una de las diez
                peleas.
              </li>
              <li>
                <b>Firma tu pronóstico.</b> Pon tu nombre o apodo y guarda la
                quiniela completa.
              </li>
              <li>
                <b>Puedes cambiar de opinión.</b> Tus cambios reemplazan tu
                quiniela anterior mientras siga abierta.
              </li>
              <li>
                <b>Que decida la banda.</b> El pulso muestra los votos de las
                quinielas guardadas; elegir un botón todavía no suma.
              </li>
            </ol>
            <p>
              Es una quiniela entre amigos. No hay cobros, cuotas, premios en
              dinero ni apuestas monetarias.
            </p>
            <p className="privacy-note">
              Tu sesión se recuerda con una cookie. El borrador se guarda en
              este navegador. Se almacena tu apodo y tus selecciones; los
              resultados públicos solo muestran conteos. Una quiniela por
              navegador: borrar cookies o usar otro dispositivo permite otra
              participación. Las imágenes de arena son arte promocional generado
              con IA; las intros animan únicamente ese arte generado.
            </p>
          </div>
        </Modal>
      )}
    </>
  );
}
