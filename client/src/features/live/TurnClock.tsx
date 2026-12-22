import { useEffect, useState } from "react";

export default function TurnClock({ deadline }: { deadline: number }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.ceil((deadline - now) / 1000));
  return (
    <span role="timer" className={seconds <= 5 ? "text-danger" : "text-volt"}>
      {seconds}s
    </span>
  );
}
