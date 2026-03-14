import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Incident, Monitor } from "../backend.d";
import { useActor } from "./useActor";

export function useMonitors() {
  const { actor, isFetching } = useActor();
  return useQuery<Monitor[]>({
    queryKey: ["monitors"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMonitors();
    },
    enabled: !!actor && !isFetching,
    staleTime: 5_000,
  });
}

export function useCheckAllMonitors() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) return [];
      return actor.checkAllMonitors();
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["monitors"], data);
    },
  });
}

export function useAddMonitor() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ url, name }: { url: string; name: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addMonitor(url, name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monitors"] });
    },
  });
}

export function useDeleteMonitor() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteMonitor(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monitors"] });
    },
  });
}

export function useCheckMonitor() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.checkMonitor(id);
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(["monitors"], (old: Monitor[] | undefined) => {
        if (!old) return [updated];
        return old.map((m) => (m.id === updated.id ? updated : m));
      });
    },
  });
}

export function useIncidents(monitorId: string, enabled: boolean) {
  const { actor, isFetching } = useActor();
  return useQuery<Incident[]>({
    queryKey: ["incidents", monitorId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getIncidents(monitorId);
    },
    enabled: !!actor && !isFetching && enabled,
    staleTime: 30_000,
  });
}
