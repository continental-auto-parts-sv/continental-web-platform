import React from "react";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ProductCategoryCard } from "../src/components/products-experience";
import lightCategoryCatalogJson from "../src/data/light-product-categories.json";
import { parseProductCategoryCatalog } from "../src/lib/product-category-catalog";

afterEach(() => {
  cleanup();
});

describe("product category catalog", () => {
  it("loads the Trodo light-vehicle taxonomy without products", () => {
    const catalog = parseProductCategoryCatalog(lightCategoryCatalogJson);
    const categoryById = new Map(
      catalog.categories.map((category) => [category.id, category]),
    );
    const subcategoryCount = catalog.categories.reduce(
      (total, category) => total + category.children.length,
      0,
    );

    expect(catalog.categories).toHaveLength(17);
    expect(subcategoryCount).toBe(269);
    expect(categoryById.get("sistema-de-frenos")?.children).toHaveLength(21);
    expect(
      categoryById
        .get("sistema-de-escape")
        ?.children.every((category) => category.artwork !== undefined),
    ).toBe(true);
    expect(
      categoryById
        .get("sistema-electrico")
        ?.children.every((category) => category.artwork !== undefined),
    ).toBe(true);
    expect(
      categoryById
        .get("refrigeracion-del-motor")
        ?.children.every((category) => category.artwork !== undefined),
    ).toBe(true);
    expect(
      categoryById
        .get("calefaccion-y-ventilacion")
        ?.children.every((category) => category.artwork !== undefined),
    ).toBe(true);
    expect(
      categoryById
        .get("transmision-y-embrague")
        ?.children.every((category) => category.artwork !== undefined),
    ).toBe(true);
    expect(
      categoryById
        .get("carroceria-e-interior")
        ?.children.every((category) => category.artwork !== undefined),
    ).toBe(true);
    expect(
      categoryById
        .get("iluminacion")
        ?.children.every((category) => category.artwork !== undefined),
    ).toBe(true);
    expect(
      categoryById
        .get("aceites-y-fluidos")
        ?.children.every((category) => category.artwork !== undefined),
    ).toBe(true);
    expect(
      categoryById
        .get("accesorios-y-equipo")
        ?.children.every((category) => category.artwork !== undefined),
    ).toBe(true);
    expect(categoryById.get("aceites-y-fluidos")?.children).toHaveLength(13);
    expect(categoryById.get("accesorios-y-equipo")?.children).toHaveLength(27);
    expect(categoryById.get("herramientas")?.children).toHaveLength(0);
    expect(categoryById.get("sistema-de-frenos")?.artwork).toBe(
      "livianos/general/sistema-de-frenos-transparent-v2",
    );
    expect(categoryById.get("filtros")?.artwork).toBe(
      "livianos/general/filtros-transparent-v2",
    );
    expect(categoryById.get("suspension")?.artwork).toBe(
      "livianos/general/suspension-transparent-v2",
    );
    expect(categoryById.get("piezas-de-motor")?.artwork).toBe(
      "livianos/general/piezas-de-motor-transparent-v2",
    );
    expect(categoryById.get("sistema-electrico")?.artwork).toBe(
      "livianos/general/sistema-electrico-transparent-v2",
    );
    expect(categoryById.get("transmision-y-embrague")?.artwork).toBe(
      "livianos/general/transmision-y-embrague-transparent-v2",
    );
    expect(categoryById.get("aceites-y-fluidos")?.artwork).toBe(
      "livianos/general/aceites-y-fluidos-transparent-v2",
    );
    expect(categoryById.get("accesorios-y-equipo")?.artwork).toBe(
      "livianos/general/accesorios-y-equipo-transparent-v2",
    );
    expect(categoryById.get("herramientas")?.quoteEnabled).toBe(true);
    expect(
      catalog.categories.filter((category) => category.artwork === undefined),
    ).toHaveLength(0);
    expect(
      catalog.categories
        .flatMap((category) => category.children)
        .filter((category) => category.artwork !== undefined),
    ).toHaveLength(269);
  });

  it("has WebP light and dark artwork for every configured image", () => {
    const catalog = parseProductCategoryCatalog(lightCategoryCatalogJson);
    const categoriesWithArtwork = catalog.categories
      .flatMap((category) => [category, ...category.children])
      .filter((category) => category.artwork);
    const nestedOtherArtwork = catalog.categories
      .filter((category) => category.children.length > 0)
      .map((category) => `livianos/${category.id}/${category.id}-otro`);
    const artworkPaths = [
      ...categoriesWithArtwork.map((category) => category.artwork),
      "livianos/general/otro",
      ...nestedOtherArtwork,
    ];

    expect(artworkPaths).toHaveLength(303);

    for (const artwork of artworkPaths) {
      for (const theme of ["dark", "light"]) {
        expect(
          existsSync(
            join(
              process.cwd(),
              "public/images/categories",
              `${artwork}-${theme}.webp`,
            ),
          ),
        ).toBe(true);
      }
    }
  });

  it("has paired artwork for every commercial category", () => {
    const commercialCategoryIds = [
      "motor",
      "transmision-y-caja",
      "sistema-de-frenos",
      "suspension-y-direccion",
      "tren-de-rodaje-y-ejes",
      "sistema-hidraulico",
      "sistema-electrico-y-electronico",
      "lubricantes-y-fluidos",
      "otro",
    ];

    for (const categoryId of commercialCategoryIds) {
      for (const theme of ["dark", "light"]) {
        expect(
          existsSync(
            join(
              process.cwd(),
              "public/images/categories/comercial/general",
              `${categoryId}-${theme}.webp`,
            ),
          ),
        ).toBe(true);
      }
    }
  });

  it("normalizes recursive JSON categories at any depth", () => {
    const catalog = parseProductCategoryCatalog({
      schemaVersion: 1,
      lineId: "livianos",
      categories: [
        {
          id: "motor",
          name: "Motor",
          description: "Componentes de motor.",
          children: [
            {
              id: "distribucion",
              name: "Distribución",
              description: "Sistemas de distribución.",
              children: [
                {
                  id: "tensores",
                  name: "Tensores",
                  description: "Tensores para distribución.",
                  href: "/productos/tensores",
                },
              ],
            },
          ],
        },
      ],
    });

    expect(catalog.categories[0].children[0].children[0]).toMatchObject({
      id: "tensores",
      href: "/productos/tensores",
    });
    expect(catalog.categories[0].href).toBe("/cotizar-repuestos");
  });

  it("uses the same card component to select a recursive JSON level", () => {
    const catalog = parseProductCategoryCatalog({
      schemaVersion: 1,
      lineId: "livianos",
      categories: [
        {
          id: "motor",
          name: "Motor",
          description: "Componentes de motor.",
          children: [
            {
              id: "distribucion",
              name: "Distribución",
              description: "Sistemas de distribución.",
              children: [
                {
                  id: "tensores",
                  name: "Tensores",
                  description: "Tensores para distribución.",
                  href: "/productos/tensores",
                },
              ],
            },
          ],
        },
      ],
    });

    const handleSelect = vi.fn();

    render(
      <ProductCategoryCard
        category={catalog.categories[0]}
        onSelect={handleSelect}
      />,
    );

    expect(screen.getByRole("heading", { name: "Motor" })).toBeTruthy();
    expect(
      screen.queryByRole("link", { name: /Cotizar repuesto/i }),
    ).toBeNull();
    expect(screen.queryByText(/Ver subcategorías/i)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Motor/ }));

    expect(handleSelect).toHaveBeenCalledOnce();
    expect(handleSelect).toHaveBeenCalledWith(catalog.categories[0]);
  });

  it("shows the quote action only for a leaf category", () => {
    const catalog = parseProductCategoryCatalog({
      schemaVersion: 1,
      lineId: "livianos",
      categories: [
        {
          id: "tensores",
          name: "Tensores",
          description: "Tensores para distribución.",
          href: "/productos/tensores",
        },
      ],
    });

    render(<ProductCategoryCard category={catalog.categories[0]} />);

    const quoteLink = screen.getByRole("link", {
      name: /Cotizar repuesto/i,
    });

    expect(quoteLink.getAttribute("href")).toBe("/productos/tensores");
    expect(screen.queryByText(/Ver subcategorías/i)).toBeNull();
  });

  it("renders a leaf category without a quote action when disabled", () => {
    const catalog = parseProductCategoryCatalog({
      schemaVersion: 1,
      lineId: "livianos",
      categories: [
        {
          id: "herramientas",
          name: "Herramientas",
          quoteEnabled: false,
        },
      ],
    });

    render(<ProductCategoryCard category={catalog.categories[0]} />);

    expect(screen.getByRole("heading", { name: "Herramientas" })).toBeTruthy();
    expect(
      screen.queryByRole("link", { name: /Cotizar repuesto/i }),
    ).toBeNull();
  });
});
