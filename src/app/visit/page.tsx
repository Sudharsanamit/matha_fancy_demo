import type { Metadata } from "next";
import { Page } from "@/views/layout/Page";
import { VisitView } from "@/views/visit/VisitView";

export const metadata: Metadata = {
  title: "Visit",
  description: "Matha Fancy, 1023 Brough Road, P S Park, Erode. Open all 7 days, 9.30 AM to 10.00 PM.",
};

export default function VisitPage() {
  return <Page><VisitView /></Page>;
}
