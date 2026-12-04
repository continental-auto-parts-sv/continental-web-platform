import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { HomeExperience } from "../src/components/home-experience";

function stubQuoteStorage(name: string) {
  const storage = new Map<string, string>([
    [
      "continental-quote-items",
      JSON.stringify([
        {
          artwork: "livianos/sistema-de-frenos/discos-de-freno",
          categoryPath: ["Sistema de frenos"],
          key: `livianos:${name.toLowerCase()}`,
          id: name.toLowerCase(),
          name,
          lineId: "livianos",
          lineName: "Línea de Livianos",
        },
      ]),
    ],
  ]);

  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  });

  return storage;
}

function fillContactDetails(phone = "7000 0000") {
  fireEvent.change(screen.getByLabelText("Nombre"), {
    target: { value: "Ana López" },
  });
  fireEvent.change(screen.getByLabelText("Correo electrónico"), {
    target: { value: "ana@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Teléfono"), {
    target: { value: phone },
  });
}

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset.theme;
  document.documentElement.style.removeProperty("color-scheme");
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("theme control", () => {
  it("switches theme and persists the choice", () => {
    const storage = new Map<string, string>();

    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    });
    render(<HomeExperience hero={<div />} />);

    fireEvent.click(
      screen.getByRole("button", { name: "Activar modo oscuro" }),
    );

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
    expect(localStorage.getItem("continental-theme")).toBe("dark");
    expect(
      screen
        .getByRole("button", { name: "Activar modo claro" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
  });
});

describe("footer legal navigation", () => {
  it("links to the privacy and legal documents", () => {
    render(<HomeExperience hero={<div />} />);

    expect(
      screen.getByRole("link", { name: "Privacidad" }).getAttribute("href"),
    ).toBe("/privacidad");
    expect(
      screen.getByRole("link", { name: "Aviso legal" }).getAttribute("href"),
    ).toBe("/aviso-legal");
  });

  it("links to the official social profiles", () => {
    render(<HomeExperience hero={<div />} />);

    const socialProfiles = [
      ["Facebook", "https://www.facebook.com/continentalautopartssv"],
      ["Instagram", "https://www.instagram.com/continentalautopartssv/?hl=es"],
      ["WhatsApp", "https://wa.me/50378401684"],
    ] as const;

    socialProfiles.forEach(([name, href]) => {
      const link = screen.getByRole("link", { name });

      expect(link.getAttribute("href")).toBe(href);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    });
  });
});

describe("about navigation", () => {
  it("opens both about links from the Nosotros control", () => {
    render(<HomeExperience hero={<div />} />);

    const trigger = screen.getByRole("button", { name: "Nosotros" });

    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("link", { name: "Nosotros" })).toBeNull();

    fireEvent.click(trigger);

    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(
      screen
        .getAllByRole("link", { name: "Quiénes somos" })
        .some((link) => link.getAttribute("href") === "/quienes-somos"),
    ).toBe(true);
    expect(
      screen
        .getByRole("link", { name: "Trabaja con nosotros" })
        .getAttribute("href"),
    ).toBe("/quienes-somos/trabaja-con-nosotros");
  });
});

describe("homepage product lines", () => {
  it("links the compact overview to both product catalog sections", () => {
    render(<HomeExperience hero={<div />} />);

    expect(
      screen
        .getByRole("link", { name: "Explorar Línea de Livianos" })
        .getAttribute("href"),
    ).toBe("/productos#livianos");
    expect(
      screen
        .getByRole("link", { name: "Explorar Línea de Pesados" })
        .getAttribute("href"),
    ).toBe("/productos#comercial");
  });

  it("shows the supported payment methods instead of the inquiry form", () => {
    render(<HomeExperience hero={<div />} />);

    expect(
      screen.getByRole("heading", { name: "Formas de pago." }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Enviar mi cotización" }),
    ).toBeNull();
    expect(screen.getByAltText("N1CO")).toBeTruthy();
    expect(screen.getByAltText("Compra-Click BAC Credomatic")).toBeTruthy();
    expect(
      screen.getByAltText("Compra con Tasa Cero en bancos seleccionados"),
    ).toBeTruthy();
  });
});

describe("homepage store handoff", () => {
  it("links the online store callout to its configured destination", () => {
    render(<HomeExperience hero={<div />} />);

    expect(
      screen.getByRole("heading", {
        name: "Aprovecha nuestras promociones.",
      }),
    ).toBeTruthy();

    const storeBrand = screen.getByLabelText("Mercadito Continental");
    const storeBrandSources = Array.from(
      storeBrand.querySelectorAll("img"),
      (image) => decodeURIComponent(image.getAttribute("src") ?? ""),
    );

    expect(storeBrandSources).toEqual(
      expect.arrayContaining([
        expect.stringContaining("/images/brands/mercadito-continental.png"),
        expect.stringContaining(
          "/images/brands/mercadito-continental-dark.png",
        ),
      ]),
    );

    const storeLink = screen.getByRole("link", {
      name: "Visitar la tienda",
    });

    expect(storeLink.getAttribute("href")).toBe("/mercadito");
    expect(storeLink.getAttribute("target")).toBeNull();
  });
});

describe("homepage vehicle brands", () => {
  it("shows the official MINI logo without linking to the quote form", () => {
    render(<HomeExperience hero={<div />} />);

    const miniLogos = screen.getAllByRole("img", { name: "MINI" });

    expect(screen.queryByRole("link", { name: "MINI" })).toBeNull();
    expect(
      miniLogos.some((logo) =>
        decodeURIComponent(logo.getAttribute("src") ?? "").includes(
          "/images/brands/mini.png",
        ),
      ),
    ).toBe(true);
  });
});

describe("development controls", () => {
  it("persists page scale and accessibility previews", () => {
    const storage = new Map<string, string>();

    vi.stubEnv("NODE_ENV", "development");
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    });

    const { container } = render(<HomeExperience hero={<div />} />);

    fireEvent.click(
      screen.getByRole("button", { name: "Ajustes de desarrollo" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "120%" }));
    fireEvent.click(
      screen.getByRole("button", { name: /Movimiento reducido/ }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Transparencia reducida/ }),
    );
    fireEvent.click(screen.getByRole("button", { name: /Contraste alto/ }));
    expect(container.firstElementChild?.getAttribute("data-page-scale")).toBe(
      "120",
    );
    expect(
      container.firstElementChild?.getAttribute("data-reduced-motion"),
    ).toBe("true");
    expect(
      container.firstElementChild?.getAttribute("data-reduced-transparency"),
    ).toBe("true");
    expect(
      container.firstElementChild?.getAttribute("data-increased-contrast"),
    ).toBe("true");
    expect(localStorage.getItem("continental-dev-page-scale")).toBe("120");
    expect(localStorage.getItem("continental-dev-accessibility")).toBe("7");
  });
});

describe("contact inquiries", () => {
  it("shows the request tracker after the email is sent", async () => {
    stubQuoteStorage("Filtros de aire");
    vi.stubEnv("NEXT_PUBLIC_FORM_ENDPOINT", "/api/inquiries");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        headers: { "content-type": "application/json" },
        status: 200,
      }),
    );

    vi.stubGlobal("fetch", fetchMock);
    render(<HomeExperience hero={<div />} page="quote" />);
    fireEvent.click(screen.getByRole("radio", { name: "Porsche" }));
    fireEvent.change(screen.getByLabelText("Modelo"), {
      target: { value: "Cayenne" },
    });
    fireEvent.change(screen.getByLabelText("Año"), {
      target: { value: "2017" },
    });
    fillContactDetails("7877 1478");
    fireEvent.click(
      screen.getByRole("button", { name: "Enviar mi cotización" }),
    );

    await waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
    await waitFor(() =>
      expect(
        (
          screen.getByRole("button", {
            name: "Enviar mi cotización",
          }) as HTMLButtonElement
        ).disabled,
      ).toBe(false),
    );

    expect(screen.getByRole("status").textContent).toContain(
      "Solicitud enviada",
    );
    expect(screen.getByText("Respuesta del equipo")).toBeTruthy();
    expect(screen.getByText("Recibe tu repuesto")).toBeTruthy();
    expect(screen.queryByText("Copiar consulta")).toBeNull();
    expect(
      screen.queryByText(/El contacto directo estará disponible/),
    ).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Listo" }));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("shows custom field errors and focuses the first invalid control", async () => {
    render(<HomeExperience hero={<div />} page="quote" />);

    fireEvent.click(
      screen.getByRole("button", { name: "Enviar mi cotización" }),
    );

    expect(screen.queryByText("Revisa los campos marcados.")).toBeNull();
    expect(
      screen.getByText("Selecciona la marca de tu vehículo."),
    ).toBeTruthy();
    await waitFor(() => {
      expect(document.activeElement).toBe(
        screen.getByRole("radio", { name: "Volkswagen" }),
      );
    });
    expect(screen.getByLabelText("Modelo").getAttribute("aria-invalid")).toBe(
      "true",
    );
  });

  it("opens chassis and VIN guidance from the input information button", () => {
    render(<HomeExperience hero={<div />} page="quote" />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Más información sobre el chasis o VIN",
      }),
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog.hasAttribute("open")).toBe(true);
    expect(dialog.textContent).toContain(
      "Lo encuentras en la tarjeta de circulación o en la placa VIN del vehículo.",
    );

    fireEvent.click(screen.getByRole("button", { name: "Entendido" }));
    expect(dialog.hasAttribute("open")).toBe(false);
  });

  it("submits the quote data and shows the request tracker", async () => {
    const storage = stubQuoteStorage("Frenos");
    vi.stubEnv("NEXT_PUBLIC_FORM_ENDPOINT", "/api/inquiries");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        headers: { "content-type": "application/json" },
        status: 200,
      }),
    );

    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(
      <HomeExperience hero={<div />} page="quote" />,
    );
    expect(screen.getByText("Frenos")).toBeTruthy();
    expect(screen.getByText("Categoría: Sistema de frenos")).toBeTruthy();
    const categoryImages = Array.from(
      container.querySelectorAll<HTMLImageElement>(".quote-item-image"),
    );

    expect(categoryImages).toHaveLength(2);
    expect(decodeURIComponent(categoryImages[0].src)).toContain(
      "/images/categories/livianos/sistema-de-frenos/discos-de-freno-dark.webp",
    );
    expect(decodeURIComponent(categoryImages[1].src)).toContain(
      "/images/categories/livianos/sistema-de-frenos/discos-de-freno-light.webp",
    );
    const noteField = screen.getByLabelText("Detalles o notas para Frenos");

    expect(noteField.getAttribute("placeholder")).toBe(
      "Escribe aquí el nombre exacto de la pieza, lado (izq/der), motor o código OEM...",
    );
    fireEvent.change(noteField, {
      target: { value: "Lado izquierdo, motor 2.0, código OEM 1K0-123" },
    });
    fireEvent.click(screen.getByRole("radio", { name: "Audi" }));
    fireEvent.change(screen.getByLabelText("Modelo"), {
      target: { value: "A3" },
    });
    fireEvent.change(screen.getByLabelText("Año"), {
      target: { value: "2020" },
    });
    fireEvent.change(screen.getByLabelText("Chasis o VIN"), {
      target: { value: "wauzzz8v1ja000001" },
    });
    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Ana López" },
    });
    fireEvent.change(screen.getByLabelText("Correo electrónico"), {
      target: { value: "ana@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Teléfono"), {
      target: { value: "7877 1478" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Enviar mi cotización" }),
    );

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain(
        "Solicitud enviada",
      );
    });

    const request = fetchMock.mock.calls[0][1] as RequestInit;
    const body = request.body as FormData;

    expect(body.get("brand")).toBe("Audi");
    expect(body.get("model")).toBe("A3");
    expect(body.get("year")).toBe("2020");
    expect(body.get("parts")).toContain(
      "Frenos (categoría: Sistema de frenos)",
    );
    expect(body.get("parts")).toContain(
      "Detalles: Lado izquierdo, motor 2.0, código OEM 1K0-123",
    );
    expect(body.get("quoteItems")).toContain('"name":"Frenos"');
    expect(body.get("quoteItems")).toContain(
      '"note":"Lado izquierdo, motor 2.0, código OEM 1K0-123"',
    );
    expect(storage.get("continental-quote-items")).toBe("[]");
    expect(screen.queryByText("Frenos")).toBeNull();
    expect(
      (screen.getByRole("radio", { name: "Audi" }) as HTMLInputElement).checked,
    ).toBe(false);
    expect((screen.getByLabelText("Modelo") as HTMLInputElement).value).toBe(
      "",
    );
    expect((screen.getByLabelText("Año") as HTMLInputElement).value).toBe("");
    expect(
      (screen.getByLabelText("Chasis o VIN") as HTMLInputElement).value,
    ).toBe("");
    expect((screen.getByLabelText("Nombre") as HTMLInputElement).value).toBe(
      "",
    );
    expect(
      (screen.getByLabelText("Correo electrónico") as HTMLInputElement).value,
    ).toBe("");
    expect((screen.getByLabelText("Teléfono") as HTMLInputElement).value).toBe(
      "",
    );
  });

  it("shows send failures in the modal", async () => {
    stubQuoteStorage("Motor");
    vi.stubEnv("NEXT_PUBLIC_FORM_ENDPOINT", "/api/inquiries");
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMBER", "50370000000");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "Servicio no disponible." }), {
          headers: { "content-type": "application/json" },
          status: 503,
        }),
      ),
    );
    render(<HomeExperience hero={<div />} page="quote" />);
    fireEvent.click(screen.getByRole("radio", { name: "SEAT" }));
    fireEvent.change(screen.getByLabelText("Modelo"), {
      target: { value: "León" },
    });
    fireEvent.change(screen.getByLabelText("Año"), {
      target: { value: "2021" },
    });
    fillContactDetails();
    fireEvent.click(
      screen.getByRole("button", { name: "Enviar mi cotización" }),
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "No se pudo enviar" }),
      ).toBeTruthy();
    });
    expect(screen.getByRole("alert").textContent).toContain(
      "Servicio no disponible.",
    );
    const fallback = screen.getByRole("link", {
      name: "Continuar en WhatsApp",
    });
    const fallbackUrl = new URL(fallback.getAttribute("href")!);

    expect(fallbackUrl.pathname).toBe("/50370000000");
    expect(fallbackUrl.searchParams.get("text")).toContain(
      "modelo León, año 2021",
    );
  });
});

describe("visual vehicle selector", () => {
  it("allows the active brand and quoted parts to be cleared", () => {
    const storage = stubQuoteStorage("Frenos");

    render(<HomeExperience hero={<div />} page="quote" />);
    const audi = screen.getByRole("radio", { name: "Audi" });

    fireEvent.click(audi);
    expect((audi as HTMLInputElement).checked).toBe(true);
    fireEvent.click(audi);
    expect((audi as HTMLInputElement).checked).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Quitar Frenos" }));
    expect(screen.queryByText("Frenos")).toBeNull();
    expect(storage.get("continental-quote-items")).toBe("[]");
  });

  it("changes model suggestions with the brand and clears an incompatible model", () => {
    render(<HomeExperience hero={<div />} page="quote" />);
    fireEvent.click(screen.getByRole("radio", { name: "Audi" }));
    const model = screen.getByLabelText("Modelo") as HTMLInputElement;
    expect(
      Array.from(model.list?.options ?? []).map((option) => option.value),
    ).toContain("A3");
    fireEvent.change(model, { target: { value: "A3" } });
    fireEvent.click(screen.getByRole("radio", { name: "Porsche" }));
    const changed = screen.getByLabelText("Modelo") as HTMLInputElement;
    expect(changed.value).toBe("");
    expect(
      Array.from(changed.list?.options ?? []).map((option) => option.value),
    ).toContain("Cayenne");
  });

  it("updates the inquiry year from the calendar", () => {
    stubQuoteStorage("Frenos");
    render(<HomeExperience hero={<div />} page="quote" />);
    fireEvent.click(screen.getByRole("radio", { name: "Audi" }));
    fireEvent.change(screen.getByLabelText("Modelo"), {
      target: { value: "A3" },
    });
    fireEvent.click(screen.getByLabelText("Abrir calendario de años"));
    fireEvent.click(screen.getByRole("button", { name: "2020" }));
    expect((screen.getByLabelText("Año") as HTMLInputElement).value).toBe(
      "2020",
    );
    fireEvent.click(screen.getByLabelText("Abrir calendario de años"));
    fireEvent.click(screen.getByRole("button", { name: "2021" }));
    expect((screen.getByLabelText("Año") as HTMLInputElement).value).toBe(
      "2021",
    );
  });
});

describe("utility strip overscroll", () => {
  it("stays hidden on arrival and reveals after intentional wheel overscroll", () => {
    vi.stubGlobal("scrollY", 200);
    const { container } = render(<HomeExperience hero={<div />} />);
    const strip = container.querySelector(".topbar")!;
    expect(strip.getAttribute("aria-hidden")).toBe("true");

    fireEvent.wheel(window, { deltaY: -40 });
    expect(strip.getAttribute("aria-hidden")).toBe("true");
    vi.stubGlobal("scrollY", 0);
    fireEvent.scroll(window);
    expect(strip.getAttribute("aria-hidden")).toBe("true");

    fireEvent.wheel(window, { deltaY: -40 });
    expect(strip.getAttribute("aria-hidden")).toBe("true");
    fireEvent.wheel(window, { deltaY: -60 });
    expect(strip.getAttribute("aria-hidden")).toBe("false");
    fireEvent.wheel(window, { deltaY: 40 });
    expect(strip.getAttribute("aria-hidden")).toBe("true");
  });

  it("requires a deliberate touch pull at the top and hides after scrolling", () => {
    vi.stubGlobal("scrollY", 0);
    const { container } = render(<HomeExperience hero={<div />} />);
    const strip = container.querySelector(".topbar")!;

    fireEvent.touchStart(window, { touches: [{ clientY: 100 }] });
    fireEvent.touchMove(window, { touches: [{ clientY: 130 }] });
    expect(strip.getAttribute("aria-hidden")).toBe("true");
    fireEvent.touchMove(window, { touches: [{ clientY: 160 }] });
    expect(strip.getAttribute("aria-hidden")).toBe("false");
    fireEvent.touchEnd(window);
    vi.stubGlobal("scrollY", 50);
    fireEvent.scroll(window);
    expect(strip.getAttribute("aria-hidden")).toBe("true");
  });
});
