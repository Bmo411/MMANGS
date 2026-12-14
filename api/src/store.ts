import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { Ballot } from "./event.js";
export interface Store {
  list(eventId: string): Promise<Pick<Ballot, "picks">[]>;
  find(eventId: string, hash: string): Promise<Ballot | null>;
  save(ballot: Ballot): Promise<void>;
  ready(): Promise<void>;
}
export class FileStore implements Store {
  private queue: Promise<void> = Promise.resolve();
  private file: string;
  constructor(private dir: string) {
    this.file = join(resolve(dir), "ballots.json");
  }
  private async read(): Promise<Ballot[]> {
    try {
      return JSON.parse(await readFile(this.file, "utf8")) as Ballot[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw error;
    }
  }
  async ready() {
    await mkdir(resolve(this.dir), { recursive: true });
    await this.read();
  }
  async list(eventId: string) {
    await this.queue;
    return (await this.read())
      .filter((b) => b.event_id === eventId)
      .map(({ picks }) => ({ picks }));
  }
  async find(eventId: string, hash: string) {
    await this.queue;
    return (
      (await this.read()).find(
        (b) => b.event_id === eventId && b.voter_hash === hash,
      ) ?? null
    );
  }
  async save(ballot: Ballot) {
    const pending = this.queue.then(async () => {
      await mkdir(resolve(this.dir), { recursive: true });
      const rows = await this.read();
      const index = rows.findIndex(
        (b) =>
          b.event_id === ballot.event_id && b.voter_hash === ballot.voter_hash,
      );
      if (index === -1) rows.push(ballot);
      else rows[index] = ballot;
      const temp = `${this.file}.${randomUUID()}.tmp`;
      await writeFile(temp, JSON.stringify(rows), { mode: 0o600 });
      await rename(temp, this.file);
    });
    this.queue = pending.catch(() => {});
    await pending;
  }
}
export function createStore(): Store {
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (Boolean(url) !== Boolean(key))
    throw new Error("Configura ambas variables de Supabase o ninguna.");
  if (!url || !key) return new FileStore(process.env.DATA_DIR || "./data");
  const database = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return {
    async ready() {
      const { error } = await database
        .from("pfc_ballots")
        .select("event_id")
        .limit(1);
      if (error)
        throw new Error("No se pudo verificar pfc_ballots en Supabase.");
    },
    async list(eventId) {
      const rows: Pick<Ballot, "picks">[] = [];
      for (let offset = 0; ; offset += 500) {
        const { data, error } = await database
          .from("pfc_ballots")
          .select("picks")
          .eq("event_id", eventId)
          .order("voter_hash")
          .range(offset, offset + 499);
        if (error) throw new Error("No se pudieron consultar los votos.");
        rows.push(...(data as Pick<Ballot, "picks">[]));
        if (data.length < 500) break;
      }
      return rows;
    },
    async find(eventId, hash) {
      const { data, error } = await database
        .from("pfc_ballots")
        .select("*")
        .eq("event_id", eventId)
        .eq("voter_hash", hash)
        .maybeSingle();
      if (error) throw new Error("No se pudo consultar la quiniela.");
      return data as Ballot | null;
    },
    async save(ballot) {
      const { error } = await database
        .from("pfc_ballots")
        .upsert(ballot, { onConflict: "event_id,voter_hash" });
      if (error) throw new Error("No se pudo guardar la quiniela.");
    },
  };
}
