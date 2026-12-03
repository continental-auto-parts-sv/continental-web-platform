import { randomInt } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { Resend } from "resend";

const MAX_REQUEST_SIZE = 4_000_000;
const MAX_ATTACHMENT_SIZE = 3 * 1024 * 1024;
const MAX_PHOTOS = 3;
const MIN_COMPLETION_TIME = 2_000;
const REFERENCE_RANDOM_SPACE = 36 ** 4;
const REFERENCE_TIME_ZONE = "America/El_Salvador";

type SubmissionKind = "career" | "commercial" | "quote" | "special-order";

const referencePrefixes: Record<SubmissionKind, string> = {
  career: "EMP",
  commercial: "COM",
  quote: "LIV",
  "special-order": "ESP",
};

type EmailRow = {
  label: string;
  nowrap?: boolean;
  value: string;
};

type EmailItem = {
  category: string;
  line: string;
  name: string;
  note?: string;
};

type EmailContent = {
  customerSubject: string;
  customerTitle: string;
  details: EmailRow[];
  items?: EmailItem[];
  quoteType: string;
  replyTo: string;
  subject: string;
  title: string;
};

type EmailAudience = "company" | "customer";

const logoPath = join(
  process.cwd(),
  "public",
  "images",
  "brands",
  "continental-horizontal.png",
);

class SubmissionError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export function createInquiryReference(
  kind: SubmissionKind,
  date = new Date(),
  randomValue = randomInt(REFERENCE_RANDOM_SPACE),
) {
  if (
    !Number.isInteger(randomValue) ||
    randomValue < 0 ||
    randomValue >= REFERENCE_RANDOM_SPACE
  ) {
    throw new RangeError("The reference random value is out of range.");
  }

  const dateParts = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
    month: "2-digit",
    second: "2-digit",
    timeZone: REFERENCE_TIME_ZONE,
    year: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(
    dateParts.map(({ type, value }) => [type, value]),
  );
  const datePart = `${values.year}${values.month}${values.day}`;
  const timePart = `${values.hour}${values.minute}${values.second}`;
  const randomPart = randomValue.toString(36).toUpperCase().padStart(4, "0");

  return `${referencePrefixes[kind]}-${datePart}-${timePart}-${randomPart}`;
}

function textField(
  formData: FormData,
  name: string,
  maximumLength: number,
  required = true,
) {
  const value = String(formData.get(name) ?? "").trim();

  if (required && !value) {
    throw new SubmissionError(`Falta el campo ${name}.`);
  }

  if (value.length > maximumLength) {
    throw new SubmissionError(`El campo ${name} es demasiado largo.`);
  }

  return value;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderDetailRows(rows: EmailRow[]) {
  return rows
    .map(({ label, nowrap, value }) => {
      const renderedValue = nowrap
        ? `<span style="white-space:nowrap;">${escapeHtml(value)}</span>`
        : escapeHtml(value);

      return `
        <tr>
          <td colspan="2" style="border-bottom:1px solid #ececeb;
            padding:14px 0;text-align:left;vertical-align:top;">
            <div style="color:#6d625c;font-size:12px;font-weight:600;
              line-height:1.4;margin:0 0 5px;">
              ${escapeHtml(label)}
            </div>
            <div style="color:#252527;font-size:14px;font-weight:600;
              line-height:1.5;overflow-wrap:anywhere;white-space:pre-wrap;
              word-break:break-word;">
              ${renderedValue}
            </div>
          </td>
        </tr>`;
    })
    .join("");
}

function renderItems(items: EmailItem[]) {
  const rows = items
    .map(
      (item) => `
        <tr>
          <td style="border-bottom:1px solid #e5e5e3;color:#252527;
            font-size:14px;font-weight:700;line-height:1.45;
            padding:14px 12px;vertical-align:top;word-break:break-word;">
            ${escapeHtml(item.name)}
            ${
              item.note
                ? `<div style="color:#6d625c;font-size:12px;font-weight:400;
                  line-height:1.5;margin-top:7px;white-space:pre-wrap;">
                  <strong style="color:#252527;">Detalles:</strong>
                  ${escapeHtml(item.note)}
                </div>`
                : ""
            }
          </td>
          <td style="border-bottom:1px solid #e5e5e3;color:#6d625c;
            font-size:13px;line-height:1.45;padding:14px 12px;
            vertical-align:top;word-break:break-word;">
            ${escapeHtml(item.category || "Sin categoría")}
          </td>
          <td style="border-bottom:1px solid #e5e5e3;color:#6d625c;
            font-size:13px;line-height:1.45;padding:14px 12px;
            vertical-align:top;word-break:break-word;">
            ${escapeHtml(item.line)}
          </td>
        </tr>`,
    )
    .join("");

  return `
    <div style="margin-top:28px;">
      <p style="color:#252527;font-size:13px;font-weight:700;
        letter-spacing:.08em;margin:0 0 10px;text-transform:uppercase;">
        Elementos solicitados
      </p>
      <div style="border:1px solid #dededc;border-radius:10px;overflow:hidden;">
        <table aria-label="Elementos solicitados" style="border-collapse:
          collapse;font-family:Arial,sans-serif;table-layout:fixed;width:100%;">
          <thead>
            <tr style="background:#252527;">
              <th scope="col" style="color:#fff;font-size:11px;
                letter-spacing:.04em;padding:12px;text-align:left;
                text-transform:uppercase;width:42%;">Elemento</th>
              <th scope="col" style="color:#fff;font-size:11px;
                letter-spacing:.04em;padding:12px;text-align:left;
                text-transform:uppercase;width:34%;">Categoría</th>
              <th scope="col" style="color:#fff;font-size:11px;
                letter-spacing:.04em;padding:12px;text-align:left;
                text-transform:uppercase;width:24%;">Línea</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>`;
}

function renderEmail(email: EmailContent, audience: EmailAudience) {
  const details = renderDetailRows(email.details);
  const items = email.items?.length ? renderItems(email.items) : "";
  const isCustomerEmail = audience === "customer";
  const title = isCustomerEmail ? email.customerTitle : email.title;
  const introduction = isCustomerEmail
    ? `Gracias por contactar a Continental Auto Parts. Recibimos la
      información que enviaste y nuestro equipo la revisará. Conserva este
      correo como confirmación de tu solicitud.`
    : `Se recibió una nueva solicitud desde el sitio web. A continuación se
      muestra la información proporcionada por el cliente.`;
  const footer = isCustomerEmail
    ? `Este correo confirma que recibimos tu solicitud. Puedes responder a
      este mensaje si necesitas agregar información.`
    : `Enviado automáticamente desde el formulario de Continental Auto
      Parts.<br />Puedes responder directamente a este correo para contactar
      al solicitante.`;

  return `<!doctype html>
    <html lang="es">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <meta name="x-apple-disable-message-reformatting" />
        <style>
          body, table, td {
            -ms-text-size-adjust: 100%;
            -webkit-text-size-adjust: 100%;
          }
          table, td {
            mso-table-lspace: 0;
            mso-table-rspace: 0;
          }
          img {
            -ms-interpolation-mode: bicubic;
          }
          @media only screen and (max-width: 600px) {
            .email-frame {
              padding: 16px 8px !important;
            }
            .email-logo {
              padding: 24px 20px 18px !important;
            }
            .email-content {
              padding: 0 20px 28px !important;
            }
            .email-footer {
              padding: 18px 20px !important;
            }
          }
        </style>
      </head>
      <body style="background:#f3f3f1;margin:0;padding:0;">
        <table role="presentation" style="background:#f3f3f1;
          border-collapse:collapse;width:100%;">
          <tbody>
            <tr>
              <td align="center" class="email-frame"
                style="padding:32px 12px;">
                <table role="presentation" style="background:#fff;
                  border-collapse:separate;border-radius:14px;
                  box-shadow:0 8px 30px rgba(37,37,39,.08);max-width:680px;
                  overflow:hidden;width:100%;">
                  <tbody>
                    <tr>
                      <td style="background:#ed0b0d;height:5px;"></td>
                    </tr>
                    <tr>
                      <td class="email-logo" style="padding:28px 34px 22px;">
                        <img alt="Continental Auto Parts"
                          src="cid:continental-logo"
                          style="display:block;height:auto;max-width:210px;
                          width:100%;" width="210" />
                      </td>
                    </tr>
                    <tr>
                      <td class="email-content" style="padding:0 34px 34px;">
                        <h1 style="color:#252527;font-family:Arial,sans-serif;
                          font-size:27px;line-height:1.2;margin:0 0 10px;">
                          ${escapeHtml(title)}
                        </h1>
                        <p style="color:#6d625c;font-family:Arial,sans-serif;
                          font-size:14px;line-height:1.6;margin:0 0 26px;">
                          ${introduction}
                        </p>
                        ${items}
                        <div style="margin-top:28px;">
                          <p style="color:#252527;font-family:Arial,sans-serif;
                            font-size:13px;font-weight:700;letter-spacing:.08em;
                            margin:0 0 4px;text-transform:uppercase;">
                            Información de la solicitud
                          </p>
                          <table role="presentation" style="border-collapse:
                            collapse;font-family:Arial,sans-serif;width:100%;">
                            <tbody>${details}</tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <td class="email-footer"
                        style="background:#252527;color:#bcb8b5;
                        font-family:Arial,sans-serif;font-size:12px;
                        line-height:1.5;padding:20px 34px;">
                        ${footer}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>`;
}

function renderText(email: EmailContent, audience: EmailAudience) {
  const isCustomerEmail = audience === "customer";

  return [
    isCustomerEmail ? email.customerTitle : email.title,
    `Tipo: ${email.quoteType}`,
    "",
    ...(isCustomerEmail
      ? [
          "Gracias por contactar a Continental Auto Parts.",
          "Recibimos tu solicitud y nuestro equipo revisará la información.",
          "",
        ]
      : []),
    ...(email.items?.length
      ? [
          "Elementos solicitados:",
          ...email.items.map(
            (item) =>
              `${item.name} — ${item.category} — ${item.line}${
                item.note ? ` — Detalles: ${item.note}` : ""
              }`,
          ),
          "",
        ]
      : []),
    ...email.details.map(({ label, value }) => `${label}: ${value}`),
  ].join("\n");
}

function validateContactFields(email: string, phone: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new SubmissionError("El correo de contacto no es válido.");
  }

  if (!/^[0-9+() -]{8,20}$/.test(phone)) {
    throw new SubmissionError("El teléfono de contacto no es válido.");
  }

  return email;
}

function validateVehicle(formData: FormData, vinRequired: boolean) {
  const year = textField(formData, "year", 4);
  const numericYear = Number(year);
  const maximumYear = new Date().getFullYear() + 1;

  if (
    !Number.isInteger(numericYear) ||
    numericYear < 1950 ||
    numericYear > maximumYear
  ) {
    throw new SubmissionError("El año del vehículo no es válido.");
  }

  const vin = textField(formData, "vin", 40, vinRequired).toUpperCase();

  if (vin && (vin.length < 5 || !/^[A-Z0-9 -]+$/.test(vin))) {
    throw new SubmissionError("El VIN o chasis no es válido.");
  }

  return {
    brand: textField(formData, "brand", 80),
    model: textField(formData, "model", 100),
    vin,
    year,
  };
}

function parseQuoteItems(formData: FormData): EmailItem[] {
  const value = textField(formData, "quoteItems", 20_000, false);

  if (!value) {
    return [];
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(value);
  } catch {
    throw new SubmissionError("La selección de repuestos no es válida.");
  }

  if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 20) {
    throw new SubmissionError("La selección de repuestos no es válida.");
  }

  return parsed.map((entry) => {
    if (!entry || typeof entry !== "object") {
      throw new SubmissionError("La selección de repuestos no es válida.");
    }

    const item = entry as Record<string, unknown>;
    const name = typeof item.name === "string" ? item.name.trim() : "";
    const line = typeof item.lineName === "string" ? item.lineName.trim() : "";
    const note = typeof item.note === "string" ? item.note.trim() : "";
    const categoryPath = Array.isArray(item.categoryPath)
      ? item.categoryPath
      : [];

    if (
      !name ||
      name.length > 140 ||
      !line ||
      line.length > 80 ||
      note.length > 500 ||
      categoryPath.length > 6 ||
      !categoryPath.every(
        (category) =>
          typeof category === "string" &&
          category.trim().length > 0 &&
          category.trim().length <= 100,
      )
    ) {
      throw new SubmissionError("La selección de repuestos no es válida.");
    }

    return {
      category: categoryPath
        .map((category) => String(category).trim())
        .join(" / "),
      line,
      name,
      note,
    };
  });
}

function validateRequest(request: Request) {
  if (request.method !== "POST") {
    throw new SubmissionError("Método no permitido.", 405);
  }

  const origin = request.headers.get("origin");
  const requestHost = new URL(request.url).host;

  if (!origin || new URL(origin).host !== requestHost) {
    throw new SubmissionError("Origen no permitido.", 403);
  }

  const contentType = request.headers.get("content-type") ?? "";

  if (!contentType.startsWith("multipart/form-data")) {
    throw new SubmissionError("Formato de solicitud no válido.", 415);
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);

  if (contentLength > MAX_REQUEST_SIZE) {
    throw new SubmissionError(
      "Los archivos exceden el límite total de 3 MB.",
      413,
    );
  }
}

function validateBotFields(formData: FormData) {
  if (textField(formData, "website", 200, false)) {
    return false;
  }

  const startedAt = Number(textField(formData, "startedAt", 20));
  const elapsed = Date.now() - startedAt;

  if (!Number.isFinite(startedAt) || elapsed < MIN_COMPLETION_TIME) {
    throw new SubmissionError("Completa el formulario e inténtalo de nuevo.");
  }

  return true;
}

async function readAttachments(formData: FormData, kind: SubmissionKind) {
  const files =
    kind === "career" ? formData.getAll("resume") : formData.getAll("photo");
  const attachments = [];

  if (kind === "career" && files.length !== 1) {
    throw new SubmissionError("Adjunta tu currículum en formato PDF.");
  }

  if (files.length > MAX_PHOTOS) {
    throw new SubmissionError("Puedes adjuntar un máximo de 3 fotografías.");
  }

  let totalSize = 0;

  for (const entry of files) {
    const isUploadedFile =
      typeof entry !== "string" &&
      typeof entry.name === "string" &&
      typeof entry.type === "string" &&
      typeof entry.size === "number" &&
      typeof entry.arrayBuffer === "function";

    if (!isUploadedFile || entry.size === 0) {
      continue;
    }

    const extension = entry.name.toLowerCase();
    const isPdf =
      entry.type === "application/pdf" && extension.endsWith(".pdf");
    const isPhoto =
      ["image/jpeg", "image/png", "image/webp"].includes(entry.type) &&
      [".jpeg", ".jpg", ".png", ".webp"].some((suffix) =>
        extension.endsWith(suffix),
      );

    if (kind === "career" ? !isPdf : !isPhoto) {
      throw new SubmissionError(
        kind === "career"
          ? "El currículum debe ser un archivo PDF."
          : "Las fotografías deben ser JPG, PNG o WebP.",
      );
    }

    totalSize += entry.size;

    if (entry.size > MAX_ATTACHMENT_SIZE || totalSize > MAX_ATTACHMENT_SIZE) {
      throw new SubmissionError(
        "Los archivos pueden pesar como máximo 3 MB en total.",
        413,
      );
    }

    attachments.push({
      content: Buffer.from(await entry.arrayBuffer()),
      filename: entry.name.replace(/[^a-zA-Z0-9._ -]/g, "_"),
    });
  }

  if (kind === "career" && attachments.length !== 1) {
    throw new SubmissionError("Adjunta tu currículum en formato PDF.");
  }

  return attachments;
}

function quoteEmail(formData: FormData, reference: string) {
  const name = textField(formData, "name", 120);
  const email = textField(formData, "email", 254);
  const phone = textField(formData, "phone", 20);
  const vehicle = validateVehicle(formData, false);
  const parts = textField(formData, "parts", 2_000);
  const items = parseQuoteItems(formData);
  const replyTo = validateContactFields(email, phone);
  const details = [
    { label: "Número de solicitud", nowrap: true, value: reference },
    { label: "Nombre", value: name },
    { label: "Correo electrónico", value: email },
    { label: "Teléfono", value: phone },
    { label: "Marca", value: vehicle.brand },
    { label: "Modelo", value: vehicle.model },
    { label: "Año", value: vehicle.year },
    { label: "VIN o chasis", value: vehicle.vin || "No proporcionado" },
  ];

  return {
    customerSubject: "Recibimos tu solicitud de cotización",
    customerTitle: `Recibimos tu solicitud, ${name}`,
    details,
    items:
      items.length > 0
        ? items
        : [
            {
              category: "No especificada",
              line: "Repuestos",
              name: parts,
              note: "",
            },
          ],
    quoteType: "Cotización de repuestos",
    replyTo,
    subject: `[${reference}] Nueva cotización web — ${vehicle.brand} ${vehicle.model}`,
    title: "Nueva solicitud de cotización",
  };
}

function specialOrderEmail(
  formData: FormData,
  kind: SubmissionKind,
  reference: string,
) {
  const name = textField(formData, "name", 120);
  const email = textField(formData, "email", 254);
  const phone = textField(formData, "phone", 20);
  const vehicle = validateVehicle(formData, true);
  const part = textField(formData, "part", 140);
  const description = textField(formData, "description", 1_200);

  const commercial = kind === "commercial";
  const details = [
    { label: "Número de solicitud", nowrap: true, value: reference },
    { label: "Nombre", value: name },
    { label: "Correo electrónico", value: email },
    { label: "Teléfono", value: phone },
    { label: "Marca", value: vehicle.brand },
    { label: "Modelo", value: vehicle.model },
    { label: "Año", value: vehicle.year },
    { label: "VIN o chasis", value: vehicle.vin },
    { label: "Descripción", value: description },
  ];

  return {
    customerSubject: commercial
      ? "Recibimos tu solicitud de Línea Comercial"
      : "Recibimos tu solicitud de pedido especial",
    customerTitle: `Recibimos tu solicitud, ${name}`,
    details,
    items: [
      {
        category: commercial ? "Categoría seleccionada" : "Pedido especial",
        line: commercial ? "Línea Comercial" : "Pedido especial",
        name: part,
      },
    ],
    quoteType: commercial ? "Línea Comercial" : "Pedido especial",
    replyTo: validateContactFields(email, phone),
    subject: commercial
      ? `[${reference}] Nueva cotización comercial — ${part}`
      : `[${reference}] Nuevo pedido especial — ${part}`,
    title: commercial
      ? "Nueva solicitud de Línea Comercial"
      : "Nueva solicitud de pedido especial",
  };
}

function careerEmail(formData: FormData, reference: string) {
  const firstName = textField(formData, "firstName", 60);
  const lastName = textField(formData, "lastName", 60);
  const email = textField(formData, "email", 254);
  const phone = textField(formData, "phone", 20);
  const area = textField(formData, "area", 80);
  const motivation = textField(formData, "motivation", 800);
  const consent = textField(formData, "consent", 10);

  if (consent !== "on") {
    throw new SubmissionError("Debes autorizar el uso de tus datos.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new SubmissionError("El correo electrónico no es válido.");
  }

  if (!/^[0-9+() -]{8,20}$/.test(phone)) {
    throw new SubmissionError("El teléfono no es válido.");
  }

  if (motivation.length < 40) {
    throw new SubmissionError("La motivación es demasiado corta.");
  }

  const details = [
    { label: "Número de solicitud", nowrap: true, value: reference },
    { label: "Nombre", value: `${firstName} ${lastName}` },
    { label: "Correo", value: email },
    { label: "Teléfono", value: phone },
    { label: "Área de interés", value: area },
    { label: "Motivación", value: motivation },
  ];

  return {
    customerSubject: "Recibimos tu solicitud de empleo",
    customerTitle: `Recibimos tu solicitud, ${firstName}`,
    details,
    quoteType: "Solicitud de empleo",
    replyTo: email,
    subject: `[${reference}] Nueva solicitud de empleo — ${firstName} ${lastName}`,
    title: "Nueva solicitud de empleo",
  };
}

async function handleRequest(request: Request) {
  validateRequest(request);

  const formData = await request.formData();

  if (!validateBotFields(formData)) {
    return Response.json({ ok: true });
  }

  const kind = textField(formData, "kind", 20) as SubmissionKind;

  if (!["career", "commercial", "quote", "special-order"].includes(kind)) {
    throw new SubmissionError("Tipo de formulario no válido.");
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const to =
    kind === "career"
      ? process.env.CAREERS_TO_EMAIL
      : process.env.CONTACT_TO_EMAIL;

  if (!apiKey || !from || !to) {
    throw new SubmissionError(
      "El servicio de correo todavía no está configurado.",
      503,
    );
  }

  const reference = createInquiryReference(kind);

  const email =
    kind === "quote"
      ? quoteEmail(formData, reference)
      : kind === "career"
        ? careerEmail(formData, reference)
        : specialOrderEmail(formData, kind, reference);
  const attachments = await readAttachments(formData, kind);
  const logo = await readFile(logoPath);
  const resend = new Resend(apiKey);
  const companyEmail = resend.emails.send({
    attachments: [
      {
        content: logo,
        contentId: "continental-logo",
        filename: "continental-auto-parts.png",
      },
      ...attachments,
    ],
    from,
    html: renderEmail(email, "company"),
    replyTo: email.replyTo,
    subject: email.subject,
    text: renderText(email, "company"),
    to: [to],
  });
  const customerEmail = resend.emails.send({
    attachments: [
      {
        content: logo,
        contentId: "continental-logo",
        filename: "continental-auto-parts.png",
      },
    ],
    from,
    html: renderEmail(email, "customer"),
    replyTo: to,
    subject: email.customerSubject,
    text: renderText(email, "customer"),
    to: [email.replyTo],
  });
  const [{ error: companyError }, { error: customerError }] = await Promise.all(
    [companyEmail, customerEmail],
  );

  if (companyError || customerError) {
    throw new SubmissionError("No se pudieron enviar los correos.", 502);
  }

  return Response.json({ ok: true });
}

const inquiriesFunction = {
  async fetch(request: Request) {
    try {
      return await handleRequest(request);
    } catch (error) {
      const status = error instanceof SubmissionError ? error.status : 500;
      const message =
        error instanceof SubmissionError
          ? error.message
          : "No se pudo procesar la solicitud.";

      return Response.json({ error: message }, { status });
    }
  },
};

export default inquiriesFunction;
