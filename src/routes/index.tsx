import { createFileRoute } from "@tanstack/react-router";
import { site } from "../components/lab/work";
import { Portfolio } from "../components/lokeshverse/Portfolio";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ property: "og:url", content: site + "/" }],
    links: [{ rel: "canonical", href: site + "/" }],
  }),
  component: Portfolio,
});
