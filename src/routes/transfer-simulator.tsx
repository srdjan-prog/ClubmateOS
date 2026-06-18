import { createFileRoute } from "@tanstack/react-router";
import { TransferSimulator } from "@/components/transfers/TransferSimulator";

export const Route = createFileRoute("/transfer-simulator")({
  head: () => ({
    meta: [
      { title: "Transfer Simulator — FC Bayern OS" },
      { name: "description", content: "Drag-and-drop transfer market simulation: model outgoing and incoming players to forecast the club's financial impact." },
    ],
  }),
  component: TransferSimulator,
});
