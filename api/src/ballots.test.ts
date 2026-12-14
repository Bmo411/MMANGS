import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { fights, fighters } from "./event.js";
import { validateBallot, summarize } from "./ballots.js";
import { FileStore } from "./store.js";
import { createApp } from "./app.js";
const picks = Object.fromEntries(fights.map((f) => [f.id, f.red]));
test("lineup gives every fighter exactly two unique opponents and contains three main events", () => {
  assert.equal(fighters.length, 10);
  assert.equal(fights.length, 10);
  assert.equal(fights.filter((f) => f.mainEvent).length, 3);
  for (const fighter of fighters) {
    const scheduled = fights.filter(
      (f) => f.red === fighter.id || f.blue === fighter.id,
    );
    assert.equal(scheduled.length, 2, fighter.name);
    assert.equal(
      new Set(scheduled.map((f) => (f.red === fighter.id ? f.blue : f.red)))
        .size,
      2,
      fighter.name,
    );
    assert.match(fighter.image, /^\/images\/posters\//);
  }
});
test("ballot rejects missing, invalid and cross-fight choices", () => {
  assert.throws(() => validateBallot({ alias: "Bmo", picks: {} }));
  assert.throws(() =>
    validateBallot({ alias: "Bmo", picks: { ...picks, "san-bmo": "paul" } }),
  );
  assert.throws(() => validateBallot({ alias: "<script>", picks }));
  assert.throws(() => validateBallot({ alias: "x", picks }));
  assert.throws(() =>
    validateBallot({ alias: "Bmo", picks: { ...picks, extra: "paul" } }),
  );
  assert.deepEqual(validateBallot({ alias: "  Bmo  ", picks }), {
    alias: "Bmo",
    picks,
  });
});
test("pulse has no seeded votes and tallies each corner correctly", () => {
  assert.deepEqual(summarize([])["san-bmo"], { red: 0, blue: 0, total: 0 });
  const result = summarize([
    { picks },
    { picks: { ...picks, "san-bmo": "bmo" } },
  ]);
  assert.deepEqual(result["san-bmo"], { red: 1, blue: 1, total: 2 });
});
test("persistent store survives restart, serializes concurrent writes and replaces one voter", async () => {
  const dir = await mkdtemp(join(tmpdir(), "pfc-store-"));
  try {
    const store = new FileStore(dir);
    await store.ready();
    await Promise.all(
      Array.from({ length: 15 }, (_, i) =>
        store.save({
          event_id: "test",
          voter_hash: String(i),
          alias: "Test",
          picks,
          updated_at: new Date().toISOString(),
        }),
      ),
    );
    await store.save({
      event_id: "test",
      voter_hash: "0",
      alias: "Updated",
      picks: { ...picks, "san-bmo": "bmo" },
      updated_at: new Date().toISOString(),
    });
    const restarted = new FileStore(dir);
    assert.equal((await restarted.list("test")).length, 15);
    assert.equal((await restarted.find("test", "0"))?.alias, "Updated");
    assert.equal((await restarted.list("other-event")).length, 0);
    assert.equal(
      JSON.parse(await readFile(join(dir, "ballots.json"), "utf8")).length,
      15,
    );
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
test("API cookie identity, privacy, replacement, CSRF and closed voting", async () => {
  const dir = await mkdtemp(join(tmpdir(), "pfc-api-"));
  const store = new FileStore(dir);
  const server = createApp(store, { eventId: "test", votingOpen: true }).listen(
    0,
    "127.0.0.1",
  );
  const closed = createApp(store, {
    eventId: "test",
    votingOpen: false,
  }).listen(0, "127.0.0.1");
  await Promise.all([once(server, "listening"), once(closed, "listening")]);
  const url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  const closedUrl = `http://127.0.0.1:${(closed.address() as { port: number }).port}`;
  try {
    const session = await fetch(`${url}/api/ballot`);
    const cookie = session.headers.get("set-cookie")!.split(";")[0];
    assert.match(cookie, /^pfc_voter=/);
    assert.match(session.headers.get("set-cookie")!, /HttpOnly/);
    assert.equal(session.headers.get("cache-control"), "no-store");
    const save = (base: string, body: unknown, origin = url) =>
      fetch(`${base}/api/ballot`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Cookie: cookie,
          Origin: origin,
        },
        body: JSON.stringify(body),
      });
    assert.equal((await save(url, { alias: "Bmo", picks })).status, 200);
    assert.equal(
      (await save(url, { alias: "Bmo", picks: { ...picks, "san-bmo": "bmo" } }))
        .status,
      200,
    );
    const result = await (await fetch(`${url}/api/results`)).json();
    assert.equal(result.ballots, 1);
    assert.equal(result.results["san-bmo"].blue, 1);
    assert.equal(JSON.stringify(result).includes("voter_hash"), false);
    assert.equal(JSON.stringify(result).includes("alias"), false);
    const mine = await (
      await fetch(`${url}/api/ballot`, { headers: { Cookie: cookie } })
    ).json();
    assert.equal(mine.ballot.picks["san-bmo"], "bmo");
    assert.equal(
      (await (await fetch(`${url}/api/ballot`)).json()).ballot,
      null,
    );
    assert.equal(
      (await save(url, { alias: "Bmo", picks }, "https://attacker.invalid"))
        .status,
      403,
    );
    assert.equal((await save(url, { alias: "Bmo", picks: {} })).status, 400);
    assert.equal(
      (await save(closedUrl, { alias: "Bmo", picks }, closedUrl)).status,
      409,
    );
    assert.equal((await fetch(`${url}/api/nonexistent`)).status, 404);
  } finally {
    await Promise.all([
      new Promise<void>((r) => server.close(() => r())),
      new Promise<void>((r) => closed.close(() => r())),
    ]);
    await rm(dir, { recursive: true, force: true });
  }
});
