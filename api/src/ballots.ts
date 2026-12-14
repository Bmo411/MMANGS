import {
  fights,
  type BallotInput,
  type Ballot,
  type Results,
} from "./event.js";
export class InputError extends Error {}
export function validateBallot(input: unknown): BallotInput {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new InputError("La quiniela no es válida.");
  const { alias, picks } = input as Record<string, unknown>;
  if (
    typeof alias !== "string" ||
    alias.trim().length < 2 ||
    alias.trim().length > 24 ||
    /[\p{C}<>]/u.test(alias)
  )
    throw new InputError("Escribe un apodo de 2 a 24 caracteres.");
  if (
    !picks ||
    typeof picks !== "object" ||
    Array.isArray(picks) ||
    Object.keys(picks).length !== fights.length
  )
    throw new InputError(`Elige un favorito para las ${fights.length} peleas.`);
  const clean: Record<string, string> = {};
  for (const fight of fights) {
    const value = (picks as Record<string, unknown>)[fight.id];
    if (value !== fight.red && value !== fight.blue)
      throw new InputError("Uno de tus favoritos no corresponde a su pelea.");
    clean[fight.id] = value;
  }
  return { alias: alias.trim(), picks: clean };
}
export function summarize(ballots: Pick<Ballot, "picks">[]): Results {
  return Object.fromEntries(
    fights.map((fight) => {
      let red = 0,
        blue = 0;
      for (const ballot of ballots) {
        if (ballot.picks[fight.id] === fight.red) red++;
        else if (ballot.picks[fight.id] === fight.blue) blue++;
      }
      return [fight.id, { red, blue, total: red + blue }];
    }),
  );
}
