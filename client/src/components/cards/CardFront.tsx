import { cardName, cardStats, flagEmoji, surname } from "@/lib/player";
import type { Player } from "@/types";
import CardArt from "./CardArt";
import type { CardSize } from "./cardVariants";

/** Rating, position, flag, cutout, name and (except on `mini`) the six stats. */
const CardFront = ({ player, size }: { player: Player; size: CardSize }) => {
  const mini = size === "mini";
  return (
    <>
      <div className="card-head">
        <span className="card-rating">{player.rating}</span>
        <span className="card-pos">{player.positions[0]}</span>
        {!mini && <span className="card-flag">{flagEmoji(player)}</span>}
      </div>
      <CardArt player={player} />
      <div className="card-name">{mini ? surname(player) : cardName(player)}</div>
      {!mini && (
        <dl className="card-stats">
          {cardStats(player).map(({ key, label, value }) => (
            <div key={key} className="card-stat">
              <dd>{value}</dd>
              <dt>{label}</dt>
            </div>
          ))}
        </dl>
      )}
    </>
  );
};

export default CardFront;
