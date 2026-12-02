import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { MercaditoComingSoon } from "../src/components/mercadito-coming-soon";

afterEach(cleanup);

describe("Mercadito coming-soon page", () => {
  it("uses the official artwork and a single return link", () => {
    render(<MercaditoComingSoon />);

    expect(
      screen.getByRole("heading", {
        name: "Estamos preparando algo especial.",
      }),
    ).toBeTruthy();
    expect(screen.queryByText("Próximamente")).toBeNull();

    const brand = screen.getByLabelText("Mercadito Continental");
    const sources = Array.from(brand.querySelectorAll("img"), (image) =>
      decodeURIComponent(image.getAttribute("src") ?? ""),
    );

    expect(sources).toEqual(
      expect.arrayContaining([
        expect.stringContaining("/images/brands/mercadito-continental.png"),
        expect.stringContaining(
          "/images/brands/mercadito-continental-dark.png",
        ),
      ]),
    );
    expect(
      screen.queryByRole("link", { name: /Explorar repuestos/ }),
    ).toBeNull();
    expect(
      screen
        .getByRole("link", { name: "Volver al inicio" })
        .getAttribute("href"),
    ).toBe("/");
  });
});
