import type { Metadata } from "next";
import { DashboardApp } from "@/components/DashboardApp";

export const metadata: Metadata = {
  title: "Dashboard | Tomato AI Care",
  description:
    "Interactive tomato leaf screening dashboard with live camera capture, 10-class AI diagnosis, and field history analytics.",
};

export default function DashboardPage() {
  return <DashboardApp />;
}
