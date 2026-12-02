import type { Metadata } from "next";

import { MercaditoComingSoon } from "@/components/mercadito-coming-soon";

export const metadata: Metadata = {
  title: "Mercadito Continental — Próximamente",
  description:
    "Mercadito Continental estará disponible próximamente con promociones y repuestos para tu vehículo.",
};

export default function MercaditoPage() {
  return <MercaditoComingSoon />;
}
