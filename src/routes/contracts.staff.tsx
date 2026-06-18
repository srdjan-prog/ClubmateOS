import { createFileRoute } from "@tanstack/react-router";
import { ContractsListPage } from "@/components/contracts/ContractsListPage";

export const Route = createFileRoute("/contracts/staff")({
  head: () => ({ meta: [{ title: "Staff Contracts — FC Bayern OS" }, { name: "description", content: "Staff contract registry with expiry dashboard, renewal pipeline, clauses, and approvals." }] }),
  component: () => <ContractsListPage personType="staff" title="Staff Contracts" />,
});
