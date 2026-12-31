import type { Metadata } from "next";
import AssistantClient from "@/components/AssistantClient";

export const metadata: Metadata = {
  title: "Assistant",
};

export default function AssistantPage() {
  return <AssistantClient />;
}
