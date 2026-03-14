import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ShieldOff } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ThemeProvider } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { AddMonitorForm } from "./components/AddMonitorForm";
import { Header } from "./components/Header";
import { MonitorCard } from "./components/MonitorCard";
import { StatsBar } from "./components/StatsBar";
import { useCheckAllMonitors, useMonitors } from "./hooks/useQueries";

const queryClient = new QueryClient();

const POLL_INTERVAL = 10_000;

function Dashboard() {
  const { data: monitors = [] } = useMonitors();
  const { mutateAsync: checkAll } = useCheckAllMonitors();
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const lastSyncedRef = useRef<Date | null>(null);

  // Set lastSynced after monitors load
  useEffect(() => {
    if (monitors.length >= 0 && lastSyncedRef.current === null) {
      const now = new Date();
      lastSyncedRef.current = now;
      setLastSynced(now);
    }
  }, [monitors]);

  // Polling every 10 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        await checkAll();
        const now = new Date();
        lastSyncedRef.current = now;
        setLastSynced(now);
      } catch {
        // silent
      }
    }, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [checkAll]);

  // Force re-render every 5s so "X seconds ago" stays fresh
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 5_000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header lastSynced={lastSynced} />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Stats */}
        <section aria-label="Summary statistics">
          <StatsBar monitors={monitors} />
        </section>

        {/* Add form */}
        <section aria-label="Add monitor">
          <AddMonitorForm />
        </section>

        {/* Monitor grid */}
        <section aria-label="Monitors">
          {monitors.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 py-20 text-center"
              data-ocid="monitors.empty_state"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mb-5">
                <ShieldOff className="h-8 w-8 text-muted-foreground/50" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2 font-display">
                No monitors yet
              </h2>
              <p className="text-sm text-muted-foreground max-w-xs">
                Add your first URL above to start tracking uptime, response
                times, and incidents.
              </p>
            </motion.div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence>
                {monitors.map((monitor, i) => (
                  <MonitorCard key={monitor.id} monitor={monitor} index={i} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
      </main>

      <footer className="mt-16 border-t border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 text-center">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()}. Built with ♥ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>

      <Toaster richColors position="bottom-right" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <Dashboard />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
