import { createFileRoute } from "@tanstack/react-router";
import { site } from "@/components/lab/work";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Intro } from "@/components/lokeshverse/Intro";
import { MiniGame } from "@/components/lokeshverse/MiniGame";
import { Portfolio } from "@/components/lokeshverse/Portfolio";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LokeshVerse — Lokesh Hazra · AI & Robotics" },
      {
        name: "description",
        content:
          "A cinematic Minecraft-inspired portfolio for Lokesh Hazra — AI & Robotics student, developer, problem solver.",
      },
      { property: "og:title", content: "LokeshVerse — Lokesh Hazra" },
      {
        property: "og:description",
        content: "Enter LokeshVerse: a playable block-world portfolio.",
      },
    ],
    links: [{ rel: "canonical", href: site + "/" }],
  }),
  component: Index,
});

type Stage = "intro" | "game" | "portfolio";

function Index() {
  const [stage, setStage] = useState<Stage>("intro");

  // A link from a case study or a saved bookmark should land inside the world.
  useEffect(() => {
    function enter() {
      if (window.location.hash === "#pathfinder") setStage("game");
      else if (window.location.hash) setStage("portfolio");
    }
    enter();
    window.addEventListener("hashchange", enter);
    return () => window.removeEventListener("hashchange", enter);
  }, []);
  const finish = () => {
    if (window.location.hash === "#pathfinder") window.history.replaceState(null, "", "/");
    setStage("portfolio");
  };
  return (
    <main className="relative min-h-screen bg-background text-foreground">
      <AnimatePresence mode="wait">
        {stage === "intro" && (
          <motion.div key="intro" exit={{ opacity: 0, scale: 1.05 }} transition={{ duration: 0.6 }}>
            <Intro onStart={() => setStage("game")} onSkipGame={() => setStage("portfolio")} />
          </motion.div>
        )}
        {stage === "game" && (
          <motion.div
            key="game"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <MiniGame onComplete={finish} />
          </motion.div>
        )}
        {stage === "portfolio" && (
          <motion.div
            key="portfolio"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Portfolio
              onPlay={() => {
                window.history.replaceState(null, "", "/");
                window.scrollTo(0, 0);
                setStage("game");
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
