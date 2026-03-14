import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Monitor } from "../backend.d";
import { Status } from "../backend.d";
import { useCheckMonitor, useDeleteMonitor } from "../hooks/useQueries";
import { IncidentHistory } from "./IncidentHistory";

function formatRelativeTime(ns: bigint): string {
  const ms = Number(ns / 1_000_000n);
  if (ms === 0) return "Never";
  const diff = Date.now() - ms;
  if (diff < 5_000) return "Just now";
  if (diff < 60_000) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return new Date(ms).toLocaleDateString();
}

function StatusBadge({ status }: { status: Status }) {
  if (status === Status.up) {
    return (
      <div className="flex items-center gap-1.5">
        <div className="relative flex h-2.5 w-2.5">
          <span className="status-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-success" />
        </div>
        <Badge className="bg-success/10 text-success border-success/20 font-semibold text-xs px-2 py-0.5 transition-colors duration-300">
          UP
        </Badge>
      </div>
    );
  }
  if (status === Status.down) {
    return (
      <div className="flex items-center gap-1.5">
        <div className="h-2.5 w-2.5 rounded-full bg-destructive" />
        <Badge className="bg-destructive/10 text-destructive border-destructive/20 font-semibold text-xs px-2 py-0.5 transition-colors duration-300">
          DOWN
        </Badge>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1.5">
      <div className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
      <Badge
        variant="secondary"
        className="font-semibold text-xs px-2 py-0.5 transition-colors duration-300"
      >
        UNKNOWN
      </Badge>
    </div>
  );
}

interface MonitorCardProps {
  monitor: Monitor;
  index: number;
}

export function MonitorCard({ monitor, index }: MonitorCardProps) {
  const [showIncidents, setShowIncidents] = useState(false);
  const { mutateAsync: checkMonitor, isPending: isChecking } =
    useCheckMonitor();
  const { mutateAsync: deleteMonitor, isPending: isDeleting } =
    useDeleteMonitor();

  async function handleCheck() {
    try {
      await checkMonitor(monitor.id);
      toast.success(`${monitor.name} checked successfully`);
    } catch {
      toast.error(`Failed to check ${monitor.name}`);
    }
  }

  async function handleDelete() {
    try {
      await deleteMonitor(monitor.id);
      toast.success(`${monitor.name} removed`);
    } catch {
      toast.error(`Failed to delete ${monitor.name}`);
    }
  }

  const uptimeStr =
    monitor.uptimePercent > 0 ? `${monitor.uptimePercent.toFixed(1)}%` : "—";

  const responseMs =
    monitor.responseTimeMs > 0n ? `${Number(monitor.responseTimeMs)}ms` : "—";

  const cardIdx = index + 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      layout
      className="group rounded-xl border border-border bg-card shadow-card transition-shadow duration-200 hover:shadow-card-hover"
      data-ocid={`monitor.card.${cardIdx}`}
    >
      <div className="p-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0 flex-1">
            <StatusBadge status={monitor.status} />
            <h3 className="mt-2 font-semibold text-foreground truncate leading-tight">
              {monitor.name}
            </h3>
            <a
              href={monitor.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors mt-0.5 truncate max-w-full"
            >
              <span className="truncate font-mono">{monitor.url}</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="rounded-lg bg-muted/50 px-3 py-2 text-center">
            <p className="text-xs text-muted-foreground mb-0.5">Response</p>
            <p className="text-sm font-semibold text-foreground font-mono">
              {responseMs}
            </p>
          </div>
          <div className="rounded-lg bg-muted/50 px-3 py-2 text-center">
            <p className="text-xs text-muted-foreground mb-0.5">Uptime</p>
            <p
              className={cn(
                "text-sm font-semibold font-mono",
                monitor.uptimePercent >= 99
                  ? "text-success"
                  : monitor.uptimePercent >= 90
                    ? "text-warning"
                    : "text-destructive",
              )}
            >
              {uptimeStr}
            </p>
          </div>
          <div className="rounded-lg bg-muted/50 px-3 py-2 text-center">
            <p className="text-xs text-muted-foreground mb-0.5">Checks</p>
            <p className="text-sm font-semibold text-foreground font-mono">
              {Number(monitor.totalChecks)}
            </p>
          </div>
        </div>

        {/* Last checked */}
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
          <Clock className="h-3 w-3" />
          <span>Checked {formatRelativeTime(monitor.lastChecked)}</span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCheck}
            disabled={isChecking}
            className="flex-1 gap-1.5 text-xs"
            data-ocid={`monitor.check_button.${cardIdx}`}
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", isChecking && "animate-spin")}
            />
            {isChecking ? "Checking..." : "Check Now"}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowIncidents((v) => !v)}
            className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            data-ocid={`monitor.incidents.toggle.${cardIdx}`}
          >
            {showIncidents ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
            History
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                data-ocid={`monitor.delete_button.${cardIdx}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent data-ocid="delete.dialog">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Monitor</AlertDialogTitle>
                <AlertDialogDescription>
                  Remove <strong>{monitor.name}</strong>? All incident history
                  will be permanently deleted.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel data-ocid="delete.cancel_button">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-ocid="delete.confirm_button"
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Incident history */}
        <AnimatePresence>
          {showIncidents && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="overflow-hidden"
            >
              <div className="border-t border-border/50 mt-4">
                <IncidentHistory
                  monitorId={monitor.id}
                  visible={showIncidents}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
