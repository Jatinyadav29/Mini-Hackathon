import { box, text, type OgNode } from "./node.js";
import { brand, frame, label, playerChip, surname, type OgPlayer } from "./parts.js";
import { COLOR, FONT } from "./theme.js";

export interface MatchImageSide {
  name: string;
  owner: string;
  goals: number;
  possession: number;
  shots: number;
  xg: number;
  /** In order of their first goal; minutes ascending. */
  scorers: { name: string; minutes: number[] }[];
}

export interface MatchImageData {
  home: MatchImageSide;
  away: MatchImageSide;
  playerOfMatch: { player: OgPlayer; matchRating: number; team: string } | null;
}

const MAX_SCORER_LINES = 4;

/** "Mbappe 12', 67'", at most four lines, then "+n more". */
export function scorerLines(scorers: MatchImageSide["scorers"]) {
  const lines = scorers
    .slice(0, MAX_SCORER_LINES)
    .map(({ name, minutes }) => `${surname(name)} ${minutes.map((m) => `${m}'`).join(", ")}`);
  const rest = scorers.length - MAX_SCORER_LINES;
  if (rest > 0) lines[MAX_SCORER_LINES - 1] = `+${rest + 1} more`;
  return lines;
}

function team(side: MatchImageSide, align: "flex-start" | "flex-end") {
  const textAlign = align === "flex-start" ? "left" : "right";
  return box(
    { flexDirection: "column", alignItems: align, width: 360, gap: 6 },
    text(
      {
        fontFamily: FONT.display,
        fontWeight: 800,
        fontSize: side.name.length > 16 ? 44 : 56,
        lineHeight: 1,
        textTransform: "uppercase",
        textAlign,
      },
      side.name,
    ),
    text({ fontSize: 24, fontWeight: 500, color: COLOR.dim }, `by ${side.owner}`),
    box(
      { flexDirection: "column", alignItems: align, marginTop: 14, gap: 2 },
      ...scorerLines(side.scorers).map((line) =>
        text({ fontSize: 24, fontWeight: 600, textAlign }, line),
      ),
    ),
  );
}

function stat(name: string, home: string, away: string) {
  const value = { fontFamily: FONT.display, fontWeight: 800, fontSize: 34, width: 96 };
  return box(
    { alignItems: "center" },
    text({ ...value, justifyContent: "flex-end" }, home),
    label(name, { fontSize: 20, width: 170, justifyContent: "center" }),
    text(value, away),
  );
}

/** 1200×630: the full-time score between both teams, scorers, player of the match, key stats. */
export function matchImage({ home, away, playerOfMatch }: MatchImageData): OgNode {
  const potm = playerOfMatch
    ? box(
        { alignItems: "center", gap: 18 },
        playerChip(playerOfMatch.player, 84),
        box(
          { flexDirection: "column" },
          label("Player of the match", { color: COLOR.volt, fontSize: 20 }),
          text(
            { fontFamily: FONT.display, fontWeight: 800, fontSize: 36, textTransform: "uppercase" },
            playerOfMatch.player.name,
          ),
          text(
            { fontSize: 22, fontWeight: 500, color: COLOR.dim },
            `${playerOfMatch.matchRating.toFixed(1)} rating · ${playerOfMatch.team}`,
          ),
        ),
      )
    : box({});

  return frame(
    { flexDirection: "column", padding: "44px 56px", justifyContent: "space-between" },
    box(
      { justifyContent: "space-between", alignItems: "center" },
      brand(),
      label("Full time", { color: COLOR.fg, fontSize: 26 }),
    ),
    box(
      { justifyContent: "space-between", alignItems: "flex-start" },
      team(home, "flex-start"),
      text(
        {
          fontFamily: FONT.display,
          fontWeight: 800,
          fontSize: 168,
          lineHeight: 0.9,
          letterSpacing: -4,
          marginTop: -10,
        },
        `${home.goals}–${away.goals}`,
      ),
      team(away, "flex-end"),
    ),
    box(
      {
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: 22,
        borderTop: `2px solid ${COLOR.line}`,
      },
      potm,
      box(
        { flexDirection: "column", gap: 2 },
        stat("Possession", `${home.possession}%`, `${away.possession}%`),
        stat("Shots", String(home.shots), String(away.shots)),
        stat("xG", home.xg.toFixed(1), away.xg.toFixed(1)),
      ),
    ),
  );
}
