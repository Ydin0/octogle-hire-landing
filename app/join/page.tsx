import type { Metadata } from "next";
import JoinFunnel from "@/components/JoinFunnel";

export const metadata: Metadata = {
  title: "We're hiring sales people",
  description: "Are you in sales? Apply.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <JoinFunnel />;
}
