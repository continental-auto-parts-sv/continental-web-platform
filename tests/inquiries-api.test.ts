// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const resendMocks = vi.hoisted(() => ({
  constructor: vi.fn(),
  send: vi.fn(),
}));

vi.mock("resend", () => ({
  Resend: class {
    emails = { send: resendMocks.send };

    constructor(apiKey: string) {
      resendMocks.constructor(apiKey);
    }
  },
}));

import inquiriesFunction, { createInquiryReference } from "../api/inquiries";

function quoteForm() {
  const formData = new FormData();

  formData.set("brand", "Audi");
  formData.set("email", "ana@example.com");
  formData.set("kind", "quote");
  formData.set("model", "A3");
  formData.set("name", "Ana <script>alert(1)</script>");
  formData.set("parts", "Discos de freno");
  formData.set("phone", "+503 2222 3333");
  formData.set(
    "quoteItems",
    JSON.stringify([
      {
        categoryPath: ["Sistema de frenos", "Frenos de disco"],
        lineName: "Línea de Livianos",
        name: "Discos de freno",
        note: "Lado izquierdo, motor 2.0 <b>OEM 1K0-123</b>",
      },
    ]),
  );
  formData.set("startedAt", String(Date.now() - 3_000));
  formData.set("vin", "WAUZZZ8V1JA000001");
  formData.set("website", "");
  formData.set("year", "2020");

  return formData;
}

function careerForm() {
  const formData = new FormData();

  formData.set("area", "vendedor");
  formData.set("consent", "on");
  formData.set("email", "applicant@example.com");
  formData.set("firstName", "Ana");
  formData.set("kind", "career");
  formData.set("lastName", "López");
  formData.set(
    "motivation",
    "Tengo experiencia en repuestos y quiero crecer junto a su equipo.",
  );
  formData.set("phone", "+503 7000 0000");
  formData.set(
    "resume",
    new File(["resume"], "ana-lopez.pdf", {
      type: "application/pdf",
    }),
  );
  formData.set("startedAt", String(Date.now() - 3_000));
  formData.set("website", "");

  return formData;
}

function specialOrderForm(kind: "commercial" | "special-order") {
  const formData = new FormData();

  formData.set("brand", "Volkswagen");
  formData.set("description", "X");
  formData.set("email", "ana@example.com");
  formData.set("kind", kind);
  formData.set("model", "Golf GTI");
  formData.set("name", "Ana López");
  formData.set("part", kind === "commercial" ? "Motor" : "Módulo ABS");
  formData.set("phone", "+503 7000 0000");
  formData.set("startedAt", String(Date.now() - 3_000));
  formData.set("vin", "WVWZZZ1KZBW000001");
  formData.set("website", "");
  formData.set("year", "2020");

  return formData;
}

function request(formData: FormData, origin = "https://example.com") {
  return new Request("https://example.com/api/inquiries", {
    body: formData,
    headers: { origin },
    method: "POST",
  });
}

beforeEach(() => {
  vi.stubEnv("CAREERS_TO_EMAIL", "test@example.com");
  vi.stubEnv("CONTACT_TO_EMAIL", "test@example.com");
  vi.stubEnv("RESEND_API_KEY", "re_test_secret");
  vi.stubEnv(
    "RESEND_FROM_EMAIL",
    "Continental Auto Parts <onboarding@resend.dev>",
  );
  resendMocks.send.mockResolvedValue({ data: { id: "email-id" } });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("inquiries API", () => {
  it("creates approved references using El Salvador local time", () => {
    const date = new Date("2026-12-02T21:47:35.000Z");
    const randomValue = Number.parseInt("K7M4", 36);

    expect(createInquiryReference("commercial", date, randomValue)).toBe(
      "COM-261202-154735-K7M4",
    );
    expect(createInquiryReference("quote", date, 0)).toBe(
      "LIV-261202-154735-0000",
    );
    expect(createInquiryReference("special-order", date, 0)).toBe(
      "ESP-261202-154735-0000",
    );
    expect(createInquiryReference("career", date, 0)).toBe(
      "EMP-261202-154735-0000",
    );
  });

  it("sends a validated quote without exposing the API key", async () => {
    const response = await inquiriesFunction.fetch(request(quoteForm()));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(resendMocks.constructor).toHaveBeenCalledWith("re_test_secret");
    expect(resendMocks.send).toHaveBeenCalledTimes(2);
    expect(resendMocks.send).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        from: "Continental Auto Parts <onboarding@resend.dev>",
        replyTo: "ana@example.com",
        subject: expect.stringMatching(
          /^\[LIV-\d{6}-\d{6}-[A-Z0-9]{4}\] Nueva cotización web — Audi A3$/,
        ),
        to: ["test@example.com"],
      }),
    );

    const companyEmail = resendMocks.send.mock.calls[0][0];
    const customerEmail = resendMocks.send.mock.calls[1][0];
    const reference = companyEmail.subject.match(/\[(LIV-[A-Z0-9-]+)\]/)?.[1];

    expect(reference).toMatch(/^LIV-\d{6}-\d{6}-[A-Z0-9]{4}$/);
    expect(customerEmail.subject).toBe("Recibimos tu solicitud de cotización");
    expect(customerEmail.subject).not.toContain(reference);

    expect(companyEmail.html).toContain(
      "Ana &lt;script&gt;alert(1)&lt;/script&gt;",
    );
    expect(companyEmail.html).toContain("cid:continental-logo");
    expect(companyEmail.html).not.toContain("Cotización de repuestos");
    expect(companyEmail.html).toContain("Elementos solicitados");
    expect(companyEmail.html).toContain(">Elemento</th>");
    expect(companyEmail.html).toContain(">Categoría</th>");
    expect(companyEmail.html).toContain(">Línea</th>");
    expect(companyEmail.html).not.toMatch(/<td[^>]*>\s*1\s*<\/td>/);
    expect(companyEmail.html).toContain("Sistema de frenos / Frenos de disco");
    expect(companyEmail.html).toContain("Línea de Livianos");
    expect(companyEmail.html).toContain("Detalles:");
    expect(companyEmail.html).toContain(
      "Lado izquierdo, motor 2.0 &lt;b&gt;OEM 1K0-123&lt;/b&gt;",
    );
    expect(companyEmail.text).toContain(
      "Discos de freno — Sistema de frenos / Frenos de disco — Línea de Livianos — Detalles: Lado izquierdo, motor 2.0 <b>OEM 1K0-123</b>",
    );
    expect(companyEmail.text).not.toContain("1. Discos de freno");
    expect(companyEmail.html).toContain("ana@example.com");
    expect(companyEmail.html).toContain("+503 2222 3333");
    expect(companyEmail.html).toContain("Número de solicitud");
    expect(companyEmail.html).toContain(reference);
    expect(companyEmail.html).toMatch(/white-space:nowrap;">LIV-/);
    expect(companyEmail.html).toContain('td colspan="2"');
    expect(companyEmail.text).toContain(`Número de solicitud: ${reference}`);
    expect(companyEmail.attachments).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          contentId: "continental-logo",
          filename: "continental-auto-parts.png",
        }),
      ]),
    );
    expect(customerEmail).toEqual(
      expect.objectContaining({
        from: "Continental Auto Parts <onboarding@resend.dev>",
        replyTo: "test@example.com",
        subject: "Recibimos tu solicitud de cotización",
        to: ["ana@example.com"],
      }),
    );
    expect(customerEmail.html).toContain(
      "Recibimos tu solicitud, Ana &lt;script&gt;alert(1)&lt;/script&gt;",
    );
    expect(customerEmail.html).toContain(
      "Gracias por contactar a Continental Auto Parts.",
    );
    expect(customerEmail.html).toContain("Elementos solicitados");
    expect(customerEmail.html).toContain(
      "Lado izquierdo, motor 2.0 &lt;b&gt;OEM 1K0-123&lt;/b&gt;",
    );
    expect(customerEmail.html).not.toContain("Cotización de repuestos");
    expect(customerEmail.html).not.toMatch(/<td[^>]*>\s*1\s*<\/td>/);
    expect(customerEmail.attachments).toHaveLength(1);
    expect(JSON.stringify(companyEmail)).not.toContain("re_test_secret");
    expect(JSON.stringify(customerEmail)).not.toContain("re_test_secret");
  });

  it("rejects browser requests from another origin", async () => {
    const response = await inquiriesFunction.fetch(
      request(quoteForm(), "https://attacker.example"),
    );

    expect(response.status).toBe(403);
    expect(resendMocks.send).not.toHaveBeenCalled();
  });

  it("sends the career application and applicant confirmation", async () => {
    vi.stubEnv("CAREERS_TO_EMAIL", "careers@example.com");

    const response = await inquiriesFunction.fetch(request(careerForm()));
    const result = await response.json();

    expect({ result, status: response.status }).toEqual({
      result: { ok: true },
      status: 200,
    });
    expect(resendMocks.send).toHaveBeenCalledTimes(2);
    expect(resendMocks.send).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        replyTo: "applicant@example.com",
        subject: expect.stringMatching(
          /^\[EMP-\d{6}-\d{6}-[A-Z0-9]{4}\] Nueva solicitud de empleo — Ana López$/,
        ),
        to: ["careers@example.com"],
      }),
    );
    expect(resendMocks.send).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        replyTo: "careers@example.com",
        subject: "Recibimos tu solicitud de empleo",
        to: ["applicant@example.com"],
      }),
    );

    const companyEmail = resendMocks.send.mock.calls[0][0];
    const customerEmail = resendMocks.send.mock.calls[1][0];
    const reference = companyEmail.subject.match(/\[(EMP-[A-Z0-9-]+)\]/)?.[1];

    expect(customerEmail.subject).not.toContain(reference);
    expect(companyEmail.html).toContain(reference);
    expect(customerEmail.html).toContain(reference);

    expect(companyEmail.attachments).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ filename: "ana-lopez.pdf" }),
      ]),
    );
    expect(customerEmail.attachments).toHaveLength(1);
  });

  it.each(["special-order", "commercial"] as const)(
    "accepts a non-empty one-character description for %s requests",
    async (kind) => {
      const response = await inquiriesFunction.fetch(
        request(specialOrderForm(kind)),
      );

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ ok: true });
      expect(resendMocks.send).toHaveBeenCalledTimes(2);
      expect(resendMocks.send.mock.calls[0][0].text).toContain(
        "Descripción: X",
      );
      expect(resendMocks.send.mock.calls[1][0].subject).toBe(
        kind === "commercial"
          ? "Recibimos tu solicitud de Línea Comercial"
          : "Recibimos tu solicitud de pedido especial",
      );
      expect(resendMocks.send.mock.calls[1][0].subject).not.toContain("[");
    },
  );

  it("returns a service error when Resend is not configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "");

    const response = await inquiriesFunction.fetch(request(quoteForm()));

    expect(response.status).toBe(503);
    expect(resendMocks.send).not.toHaveBeenCalled();
  });
});
