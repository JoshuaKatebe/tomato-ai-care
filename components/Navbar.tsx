"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Cpu, Database, History, LayoutDashboard } from "lucide-react";
import { TomatoCalyxMark } from "@/components/BotanicalSvg";

interface HealthPayload {
  ai: {
    provider: "gemini" | "bedrock" | "local-fallback";
    label: string;
    modelId: string;
  };
  db: {
    provider: "neon" | "local-store";
    label: string;
  };
}

const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Dashboard",
    shortLabel: "Dashboard",
    icon: LayoutDashboard,
  },
  { href: "/history", label: "History", shortLabel: "History", icon: History },
  {
    href: "/diseases",
    label: "Disease Guide",
    shortLabel: "Guide",
    icon: BookOpen,
  },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [health, setHealth] = useState<HealthPayload | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/health", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HealthPayload | null) => {
        if (active && data) {
          setHealth(data);
        }
      })
      .catch(() => {
        // Keep header functional even if health check fails transiently
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 h-16 border-t-[3px] border-t-[#C8232C] border-b border-b-[#D5E2D8] bg-[#F6F8F5]/92 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
        <Link
          href="/"
          className="group inline-flex min-w-0 shrink-0 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E2B1F] sm:gap-2.5"
        >
          <TomatoCalyxMark className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-[1.03] sm:h-9 sm:w-9" />
          <span className="font-display truncate text-sm font-bold tracking-tight text-[#0E2B1F] sm:text-base">
            Tomato <span className="text-[#C8232C]">AI</span> Care
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex shrink-0 items-center gap-0.5 rounded-full border border-[#D5E2D8] bg-[#EBF2EC] p-0.5 sm:gap-1 sm:p-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E2B1F] sm:px-3.5 sm:text-sm ${
                  isActive
                    ? "bg-[#0E2B1F] text-[#F6F8F5]"
                    : "text-[#42594D] hover:text-[#0E2B1F]"
                }`}
              >
                <Icon
                  className={`hidden h-4 w-4 sm:inline-block ${
                    isActive ? "text-[#F59A9E]" : ""
                  }`}
                  strokeWidth={1.75}
                />
                <span className="sm:hidden">{item.shortLabel}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <span
            title={
              health
                ? `Active AI model: ${health.ai.modelId}`
                : "Checking AI engine status"
            }
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#F3C6C8] bg-[#FDF2F2] px-3 py-1 text-xs font-medium text-[#0E2B1F]"
          >
            <Cpu className="h-3.5 w-3.5 text-[#C8232C]" strokeWidth={1.75} />
            <span>{health ? health.ai.label : "Checking"}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D5E2D8] bg-white px-3 py-1 text-xs font-medium text-[#0E2B1F]">
            <Database
              className="h-3.5 w-3.5 text-[#0E2B1F]"
              strokeWidth={1.75}
            />
            <span>{health ? health.db.label : "Checking"}</span>
          </span>
        </div>
      </div>
    </header>
  );
}
