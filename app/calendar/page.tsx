import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import BsCalendar from "@/components/BsCalendar";

export const metadata: Metadata = {
  title: "Program calendar — Dharma K.C., MP Lamjung",
  description:
    "Bikram Sambat calendar of Hon. Dharma K.C.'s public engagements, field visits, and parliamentary schedule.",
};

export default function CalendarPage() {
  return (
    <>
      <Nav />
      <BsCalendar />
      <Footer />
    </>
  );
}
