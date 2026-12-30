import type { Metadata } from "next";
import { Board } from "./Board";

export const metadata: Metadata = { title: "Order board", robots: { index: false } };
export default function Page() { return <Board />; }
