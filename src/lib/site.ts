const defaultSiteUrl = "https://continentalautopartssv.com";

function getSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (!configuredUrl) {
    return defaultSiteUrl;
  }

  try {
    return new URL(configuredUrl).origin;
  } catch {
    return defaultSiteUrl;
  }
}

export const siteConfig = {
  name: "Continental Auto Parts SV",
  description:
    "Repuestos para Volkswagen, Audi, SEAT y Porsche en El Salvador. Encuentra la pieza correcta con Continental Auto Parts.",
  url: getSiteUrl(),
  shopUrl: "/mercadito",
  navigation: [
    { label: "Inicio", href: "/" },
    { label: "Promociones", href: "/promociones" },
    { label: "Quiénes somos", href: "/quienes-somos" },
    { label: "Productos", href: "/productos" },
    { label: "Pedidos Especiales", href: "/pedidos-especiales" },
    { label: "Blog", href: "/blog" },
    { label: "Contacto", href: "/contacto" },
  ],
} as const;
