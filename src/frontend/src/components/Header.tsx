import { Button } from "@/components/ui/button";
import { Activity, Moon, ShieldCheck, Sun } from "lucide-react";
import { useTheme } from "next-themes";

interface HeaderProps {
  lastSynced: Date | null;
}

export function Header({ lastSynced }: HeaderProps) {
  const { theme, setTheme } = useTheme();

  function formatLastSynced(date: Date | null) {
    if (!date) return "Not synced yet";
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 5) return "Just now";
    if (seconds < 60) return `${seconds}s ago`;
    return `${Math.floor(seconds / 60)}m ago`;
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-card/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <ShieldCheck className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none tracking-tight text-foreground">
                Uptime Monitor Pro
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                <Activity className="h-3 w-3" />
                {lastSynced ? (
                  <span>Last synced {formatLastSynced(lastSynced)}</span>
                ) : (
                  <span>Connecting...</span>
                )}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-lg"
            aria-label="Toggle theme"
            data-ocid="header.toggle"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
          </Button>
        </div>
      </div>
    </header>
  );
}
