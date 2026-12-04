import { useState } from "react";
import type { Player } from "@/types";

/** The player cutout, or the player's initials when there's no image (or it fails to load). */
const CardArt = ({ player }: { player: Pick<Player, "name" | "imageUrl"> }) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = player.imageUrl;

  if (!src || failedSrc === src) {
    const initials = player.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("");
    return <span className="card-art card-art-fallback">{initials}</span>;
  }

  return (
    <img
      className="card-art"
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
    />
  );
};

export default CardArt;
