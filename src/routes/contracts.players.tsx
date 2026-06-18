import { createFileRoute } from "@tanstack/react-router";
import { ContractsListPage } from "@/components/contracts/ContractsListPage";

export const Route = createFileRoute("/contracts/players")({
  head: () => ({ meta: [{ title: "Player Contracts — FC Bayern OS" }, { name: "description", content: "Player contract registry with expiry dashboard, renewal pipeline, clauses, and approvals." }] }),
  component: () => <ContractsListPage personType="player" title="Player Contracts" />,
});
