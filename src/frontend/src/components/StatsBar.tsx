import { Clock, Monitor, Wifi, WifiOff } from "lucide-react";
import { motion } from "motion/react";
import type { Monitor as MonitorType } from "../backend.d";
import { Status } from "../backend.d";

interface StatsBarProps {
  monitors: MonitorType[];
}

function StatCard({
  icon,
  label,
  value,
  colorClass,
  delay,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  colorClass: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3, ease: "easeOut" }}
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-card"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">
          {label}
        </span>
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${colorClass}`}
        >
          {icon}
        </div>
      </div>
      <div className="text-3xl font-bold tracking-tight text-foreground font-display">
        {value}
      </div>
    </motion.div>
  );
}

export function StatsBar({ monitors }: StatsBarProps) {
  const total = monitors.length;
  const up = monitors.filter((m) => m.status === Status.up).length;
  const down = monitors.filter((m) => m.status === Status.down).length;
  const avgResponseMs =
    monitors.length > 0
      ? Math.round(
          monitors.reduce((acc, m) => acc + Number(m.responseTimeMs), 0) /
            monitors.length,
        )
      : 0;

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard
        icon={<Monitor className="h-4 w-4 text-primary" />}
        label="Total Monitors"
        value={total}
        colorClass="bg-primary/10"
        delay={0}
      />
      <StatCard
        icon={<Wifi className="h-4 w-4 text-success" />}
        label="Monitors Up"
        value={up}
        colorClass="bg-success/10"
        delay={0.05}
      />
      <StatCard
        icon={<WifiOff className="h-4 w-4 text-destructive" />}
        label="Monitors Down"
        value={down}
        colorClass="bg-destructive/10"
        delay={0.1}
      />
      <StatCard
        icon={<Clock className="h-4 w-4 text-warning" />}
        label="Avg Response"
        value={monitors.length > 0 ? `${avgResponseMs}ms` : "—"}
        colorClass="bg-warning/10"
        delay={0.15}
      />
    </div>
  );
}
