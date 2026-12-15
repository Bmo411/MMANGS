import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowDown, Expand } from "lucide-react";
import { fighters } from "../../../api/src/event";
import { offring } from "../offring";
import { Modal } from "./Modal";

export function OffringGallery() {
  const rail = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<(typeof offring)[number] | null>(null);
  const name = (id: string) => fighters.find((f) => f.id === id)!.name;
  const move = (direction: number) => {
    const element = rail.current;
    if (!element) return;
    element.scrollBy({ left: direction * element.clientWidth * .8, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  return (
    <section className="offring-section" id="fuera-del-ring" aria-labelledby="offring-title">
      <div className="section-shell">
        <div className="section-eyebrow">
          <span className="eyebrow"><span className="red-line" /> EL ARCHIVO QUE NADIE PIDIÓ</span>
          <span className="edition-label">FUERA DEL RING / 10 FOTOS</span>
        </div>
        <div className="section-heading">
          <h2 id="offring-title">ANTES DEL ROUND.<br /><span>DESPUÉS DEL RIDÍCULO.</span></h2>
          <p>Así se prepara la élite de la posada.<br />Escenas inventadas. Caras demasiado conocidas.</p>
        </div>
        <div className="offring-toolbar">
          <span>DESLIZA. EL GRUPO NO PERDONA.</span>
          <div>
            <button className="icon-button" aria-label="Fotos anteriores" onClick={() => move(-1)}><ArrowLeft size={20} /></button>
            <button className="icon-button" aria-label="Fotos siguientes" onClick={() => move(1)}><ArrowRight size={20} /></button>
          </div>
        </div>
        <div className="offring-rail" ref={rail} tabIndex={0} role="group" aria-label="Álbum de los diez peleadores fuera del ring">
          {offring.map((photo, index) => (
            <article className="offring-card" key={photo.id}>
              <button className="offring-photo" onClick={() => setSelected(photo)} aria-label={`Ver foto generada de ${name(photo.id)}`}>
                <img src={photo.image} alt={`${name(photo.id)}: ${photo.title.toLowerCase()}, escena humorística generada con IA`} loading="lazy" width="750" height="1000" />
                <span className="offring-number">ARCHIVO {String(index + 1).padStart(2, "0")}</span>
                <span className="offring-expand"><Expand size={16} /> VER FOTO</span>
              </button>
              <div className="offring-caption"><span>{name(photo.id)}</span><h3>{photo.title}</h3><p>{photo.caption}</p></div>
            </article>
          ))}
        </div>
        <p className="offring-note">TODO ESTE ÁLBUM ES GENERADO CON IA. La preparación es ficción. Las carrillas, inevitables.</p>
      </div>
      {selected && <Modal title={`FUERA DEL RING / ${name(selected.id).toUpperCase()}`} className="offring-modal" onClose={() => setSelected(null)}>
        <img className="offring-full" src={selected.image} alt={`${name(selected.id)}: ${selected.title.toLowerCase()}, foto generada con IA`} />
        <div className="offring-modal-caption"><h3>{selected.title}</h3><p>{selected.caption}</p><a className="text-button" href={selected.image} download={`${selected.id}-fuera-del-ring.webp`}>DESCARGAR FOTO <ArrowDown size={14} /></a><small>ESCENA FICTICIA · GENERADA CON IA</small></div>
      </Modal>}
    </section>
  );
}
