import { Navigate, useParams } from "react-router";

/**
 * `/s/:id` and `/m/:id` normally reach the API's preview page (dev proxy, Vercel rewrite). If one
 * lands in the SPA instead, go straight to the page it stands for.
 */
export default function ShareLinkRedirect({ to }: { to: "squad" | "match" }) {
  const { id = "" } = useParams<{ id: string }>();
  return <Navigate to={`/${to}/${id}`} replace />;
}
