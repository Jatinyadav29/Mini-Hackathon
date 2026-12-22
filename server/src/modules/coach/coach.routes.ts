import { Router } from "express";
import { z } from "zod";
import type { Limiter } from "../../middleware/rateLimit.js";
import { requireAuth } from "../../middleware/requireAuth.js";
import { validate } from "../../middleware/validate.js";
import { STAT_KEYS } from "../players/player.constants.js";
import { PlayerModel } from "../players/player.model.js";
import { resolveLineup } from "../squads/resolveLineup.js";
import { FORMATION_SLOTS, SQUAD_SIZE } from "../squads/squad.constants.js";
import { createSquadSchema } from "../squads/squad.schema.js";
import { chat } from "./chat.js";
import { buildLineup } from "./lineup.js";

const build = createSquadSchema
  .pick({ formation: true, budget: true })
  .extend({ prompt: z.string().trim().min(1).max(240) });
const analyze = createSquadSchema
  .pick({ formation: true, slots: true })
  .refine((body) => body.slots.length === SQUAD_SIZE);
const note = z.string().trim().min(1).max(400);
const plan = z.strictObject({
  priorities: z.array(z.enum(STAT_KEYS)).min(1).max(3),
  cap: z.int().nonnegative().nullable(),
  tactic: note,
});
const report = z.strictObject({ strength: note, weakness: note, adjustment: note });

// Enforce explicit coin amounts even when the model misses them. A bare
// "under 900" also works, but leave ages, ratings and player counts to the model.
function explicitCoinCap(prompt: string) {
  const pattern =
    /\b(?:(under|below|less than)|up to|at most|max(?:imum)?)\s+(\d+(?:,\d{3})*)\s*(coins?\b|(?=[.,!?;]|$))/gi;
  const caps: number[] = [];
  for (const [, strict, amount, unit] of prompt.matchAll(pattern)) {
    const coins = Number(amount!.replaceAll(",", ""));
    if (!unit && coins < 100) continue;
    caps.push(strict ? Math.max(0, coins - 1) : coins);
  }
  return caps.length ? Math.min(...caps) : null;
}

export function createCoachRouter(limit: Limiter) {
  const router = Router();
  router.use(requireAuth, limit("coach", { windowMs: 60000, limit: 6 }));
  router.post("/build", validate({ body: build }), async (req, res) => {
    const { formation, prompt, budget }: z.output<typeof build> = req.body;
    const { priorities, cap, tactic } = await chat(
      'Interpret the requested playing style for the fixed formation. Return {"priorities":["pac","pas"],"cap":899,"tactic":"one short tactical instruction"}. Choose 1-3 relevant attributes from pac, sho, pas, dri, def, phy. Set cap to the maximum integer coins allowed by the prompt (under N means N minus one), null if unspecified. Never name players.',
      { formation, prompt },
      plan,
    );
    const limits = [budget, explicitCoinCap(prompt) ?? cap].filter((value) => value != null);
    const ceiling = limits.length ? Math.min(...limits) : null;
    const pool = await PlayerModel.find().sort({ _id: 1 });
    const lineup = buildLineup(FORMATION_SLOTS[formation], pool, priorities, ceiling);
    res.json({ data: { ...lineup, cap: ceiling, tactic, priorities } });
  });
  router.post("/analyze", validate({ body: analyze }), async (req, res) => {
    const { formation, slots }: z.output<typeof analyze> = req.body;
    const { filled, chemistry } = await resolveLineup(formation, slots);
    // Only send football attributes to the provider. Analysis requires a full XI.
    const lineup = filled.map(({ player, ...slot }) => {
      const { name, positions, rating, stats, nation, league, club } = player;
      return { ...slot, player: { name, positions, rating, stats, nation, league, club } };
    });
    const data = await chat(
      'Analyze this XI using only the supplied players, stats and chemistry (0-3 per slot, 33 total). Return {"strength":"...", "weakness":"...", "adjustment":"..."}. Give one concise sentence each with specific player evidence and a practical tactical change.',
      { formation, lineup, chemistry },
      report,
    );
    res.json({ data });
  });
  return router;
}
