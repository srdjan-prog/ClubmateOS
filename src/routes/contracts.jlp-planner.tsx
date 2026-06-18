import { createFileRoute } from "@tanstack/react-router";
import { JlpPlannerPage } from "@/components/contracts/JlpPlannerPage";

export const Route = createFileRoute("/contracts/jlp-planner")({
  head: () => ({ meta: [
    { title: "JLP Planner — FC Bayern OS" },
    { name: "description", content: "Plan player appearances to forecast JLP tier unlocks and total payout for the rest of the season." },
  ] }),
  component: JlpPlannerPage,
});
