import type { Metadata } from "next";
import ProgressClient from "@/components/ProgressClient";

export const metadata: Metadata = {
  title: "Progress",
};

export default function ProgressPage() {
  return <ProgressClient />;
}
