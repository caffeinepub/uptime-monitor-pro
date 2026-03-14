import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import type { Incident } from "../backend.d";
import { useIncidents } from "../hooks/useQueries";

function formatNsDate(ns: bigint): string {
  const ms = Number(ns / 1_000_000n);
  const d = new Date(ms);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDuration(startNs: bigint, endNs?: bigint): string {
  const endMs = endNs ? Number(endNs / 1_000_000n) : Date.now();
  const startMs = Number(startNs / 1_000_000n);
  const diff = endMs - startMs;
  if (diff < 60_000) return `${Math.round(diff / 1000)}s`;
  if (diff < 3_600_000) return `${Math.round(diff / 60_000)}m`;
  return `${Math.round(diff / 3_600_000)}h`;
}

function IncidentRow({ incident }: { incident: Incident }) {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-border/50 last:border-0">
      <div className="mt-0.5 shrink-0">
        {incident.resolved ? (
          <CheckCircle2 className="h-4 w-4 text-success" />
        ) : (
          <AlertTriangle className="h-4 w-4 text-destructive" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-foreground">
            {incident.resolved ? "Resolved" : "Ongoing"}
          </span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {formatDuration(incident.startTime, incident.endTime)}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">
          Started {formatNsDate(incident.startTime)}
          {incident.endTime && <> &rarr; {formatNsDate(incident.endTime)}</>}
        </p>
      </div>
    </div>
  );
}

interface IncidentHistoryProps {
  monitorId: string;
  visible: boolean;
}

export function IncidentHistory({ monitorId, visible }: IncidentHistoryProps) {
  const { data: incidents, isLoading } = useIncidents(monitorId, visible);

  if (!visible) return null;

  if (isLoading) {
    return (
      <div className="space-y-2 pt-3">
        <Skeleton className="h-10 w-full rounded" />
        <Skeleton className="h-10 w-full rounded" />
      </div>
    );
  }

  if (!incidents || incidents.length === 0) {
    return (
      <div className="pt-3 text-center py-4">
        <CheckCircle2 className="h-8 w-8 text-success/60 mx-auto mb-2" />
        <p className="text-xs text-muted-foreground">No incidents recorded</p>
      </div>
    );
  }

  return (
    <div className="pt-3">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
        {incidents.length} incident{incidents.length !== 1 ? "s" : ""}
      </p>
      <div>
        {incidents.slice(0, 10).map((incident) => (
          <IncidentRow key={incident.id} incident={incident} />
        ))}
      </div>
    </div>
  );
}
