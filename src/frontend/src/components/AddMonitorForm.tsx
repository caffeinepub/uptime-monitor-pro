import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Globe, Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAddMonitor } from "../hooks/useQueries";

export function AddMonitorForm() {
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const { mutateAsync: addMonitor, isPending } = useAddMonitor();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;

    let finalUrl = url.trim();
    if (!finalUrl.startsWith("http://") && !finalUrl.startsWith("https://")) {
      finalUrl = `https://${finalUrl}`;
    }

    let finalName = name.trim();
    if (!finalName) {
      try {
        finalName = new URL(finalUrl).hostname;
      } catch {
        finalName = finalUrl;
      }
    }

    try {
      await addMonitor({ url: finalUrl, name: finalName });
      toast.success(`Monitor added: ${finalName}`);
      setUrl("");
      setName("");
    } catch {
      toast.error("Failed to add monitor. Please try again.");
    }
  }

  return (
    <Card className="border-border shadow-card">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <Globe className="h-4 w-4 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold">
              Add Monitor
            </CardTitle>
            <CardDescription className="text-xs">
              Track any website or HTTP endpoint
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1 space-y-1.5">
            <Label
              htmlFor="monitor-url"
              className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
            >
              URL <span className="text-destructive">*</span>
            </Label>
            <Input
              id="monitor-url"
              type="text"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              className="font-mono text-sm"
              data-ocid="add_monitor.url_input"
            />
          </div>
          <div className="flex-1 space-y-1.5">
            <Label
              htmlFor="monitor-name"
              className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
            >
              Name <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="monitor-name"
              type="text"
              placeholder="My Website"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-sm"
              data-ocid="add_monitor.name_input"
            />
          </div>
          <Button
            type="submit"
            disabled={isPending || !url.trim()}
            className="shrink-0 gap-2"
            data-ocid={
              isPending
                ? "add_monitor.loading_state"
                : "add_monitor.submit_button"
            }
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Adding...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Add Monitor
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
