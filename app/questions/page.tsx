import type { Metadata } from "next";
import QuestionsClient from "@/components/QuestionsClient";

export const metadata: Metadata = {
  title: "Question Bank",
};

export default function QuestionsPage() {
  return <QuestionsClient />;
}
