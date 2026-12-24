import { queryOptions } from "@tanstack/react-query";
import { api } from "./client";

export const statusQuery = queryOptions({
  queryKey: ["status"],
  queryFn: async () => {
    const { data } = await api.GET("/api/status");
    if (!data) throw new Error("GET /api/status failed");
    return data;
  },
});
