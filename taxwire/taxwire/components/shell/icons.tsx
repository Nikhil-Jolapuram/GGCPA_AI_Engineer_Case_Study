"use client";
import {
  Activity, AlertTriangle, Building2, CheckSquare, Clock, FileText, Folder,
  HelpCircle, Home, MessageSquare, Sparkles, Target,
} from "lucide-react";
import * as React from "react";

export const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  home: Home, folder: Folder, messages: MessageSquare, check: CheckSquare,
  building: Building2, target: Target, file: FileText, help: HelpCircle,
  activity: Activity, alert: AlertTriangle, sparkles: Sparkles, clock: Clock,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const C = ICONS[name] ?? Home;
  return <C className={className} />;
}
