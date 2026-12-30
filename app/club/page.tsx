import type { Metadata } from "next";
import { Club } from "./Club";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Dosa Club rewards", description: "Earn points on every order, save your favourite dosa and reorder your usual in one tap." };
export default function Page() {
  return (<><SiteHeader /><Club /></>);
}
