import { useState } from "react";
import PlayerCard from "@/components/cards/PlayerCard";
import { Button } from "@/components/ui/button";
import type { CardVariant, Player } from "@/types";

/** A card with a flip button, to check reveal motion (Obsidian's thud). */
const RevealDemo = ({ player, variant }: { player: Player; variant: CardVariant }) => {
  const [faceDown, setFaceDown] = useState(true);
  return (
    <figure className="space-y-2">
      <PlayerCard player={player} variant={variant} size="sm" faceDown={faceDown} />
      <Button size="sm" variant="outline" onClick={() => setFaceDown((v) => !v)}>
        {faceDown ? "Reveal" : "Turn over"}
      </Button>
    </figure>
  );
};

export default RevealDemo;
