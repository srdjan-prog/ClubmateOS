// DB-backed hook for the FC Bayern partner network (previously static arrays in
// bayern-network.ts). Rows live in one network_orgs table with a network_group
// discriminator; we split them back into sponsors / agencies / advisors.
import { useMemo } from "react";
import { useTable } from "./db";
import type { NetworkOrg } from "./bayern-network";

type Row = NetworkOrg & { networkGroup: "sponsor" | "agency" | "advisor" };

export function useNetwork() {
  const { data } = useTable<Row>("network_orgs");
  return useMemo(
    () => ({
      sponsors: data.filter((o) => o.networkGroup === "sponsor"),
      agencies: data.filter((o) => o.networkGroup === "agency"),
      advisors: data.filter((o) => o.networkGroup === "advisor"),
    }),
    [data],
  );
}
