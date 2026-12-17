import type { Metadata } from "next";
import JoinFunnel from "@/components/JoinFunnel";

export const metadata: Metadata = {
  title: "We're hiring sales: setters, sales reps and 360 headhunters",
  description: "Join the sales team behind Leadey and OctogleHire. Hiring setters, sales reps and 360 headhunters now.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <JoinFunnel />;
}
