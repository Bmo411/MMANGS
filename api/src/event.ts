import { fighters, fights } from "./campaign.js";
export { fighters, fights } from "./campaign.js";
export interface Fighter {
  id: string;
  name: string;
  nickname: string;
  image: string;
  portraitSide: "red" | "blue";
  position: string;
  tag: string;
  style: string;
  headline: string;
  insight: string;
  keyToWin: string;
  watchOut: string;
  quote: string;
}
export interface Fight {
  id: string;
  red: string;
  blue: string;
  label: string;
  description: string;
  mainEvent: boolean;
  poster: string;
}
export const event = {
  name: "Posada Fight Club",
  host: "No Gays SAPI",
  date: "01 DIC",
  edition: "VOL. 01",
  lineupVersion: 2,
  fighters,
  fights,
};
export type Picks = Record<string, string>;
export interface BallotInput {
  alias: string;
  picks: Picks;
}
export interface Ballot extends BallotInput {
  event_id: string;
  voter_hash: string;
  updated_at: string;
}
export type Results = Record<
  string,
  { total: number; red: number; blue: number }
>;
