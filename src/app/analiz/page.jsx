"use client";
import dynamic from "next/dynamic";

const ConversationAnalyzer = dynamic(
  () => import("@/components/ConversationAnalyzer"),
  { ssr: false }
);

export default function Page() {
  return <ConversationAnalyzer />;
}
