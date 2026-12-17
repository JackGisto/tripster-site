"use client";

/**
 * ToggleGroup nello stile di shadcn/ui (Radix sotto): un gruppo di scelte
 * esclusive, accessibile da tastiera con le frecce.
 */
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { cn } from "@/lib/utils";

export function ToggleGroup({
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return <ToggleGroupPrimitive.Root data-slot="toggle-group" className={cn("toggle-group", className)} {...props} />;
}

export function ToggleGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return <ToggleGroupPrimitive.Item data-slot="toggle-group-item" className={cn("toggle-group-item", className)} {...props} />;
}
