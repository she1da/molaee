"use client";

import { RotateCcw } from "lucide-react";
import { Switch } from "radix-ui";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useResetDemo } from "@/lib/api/hooks";
import { usePreference } from "@/lib/use-preference";

export function SimulateSwitch() {
  const id = useId();
  const [simulate, setSimulate] = usePreference<"on" | "off">("simulate", "off");
  return (
    <div className="flex items-center gap-2">
      <Switch.Root
        id={id}
        checked={simulate === "on"}
        onCheckedChange={(checked) => setSimulate(checked ? "on" : "off")}
        className="relative h-6 w-10 shrink-0 rounded-full bg-line-strong transition-colors data-[state=checked]:bg-primary"
      >
        <Switch.Thumb className="block size-5 translate-x-0.5 rounded-full bg-surface shadow transition-transform data-[state=checked]:translate-x-[18px]" />
      </Switch.Root>
      <label htmlFor={id} className="text-sm whitespace-nowrap">
        Simulate activity
      </label>
    </div>
  );
}

export function ResetDemoButton() {
  const [open, setOpen] = useState(false);
  const reset = useResetDemo();
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Reset demo data"
        title="Reset demo data"
        onClick={() => setOpen(true)}
      >
        <RotateCcw />
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Reset the demo?"
        description="All requests go back to the starting sample data, in every open tab."
        confirmLabel="Reset demo"
        cancelLabel="Cancel"
        onConfirm={() => reset.mutate()}
      />
    </>
  );
}
