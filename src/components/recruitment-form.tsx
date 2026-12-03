"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { submitForm } from "../lib/form-submission";
import { SubmissionFeedbackModal } from "./submission-feedback-modal";

const MAX_FILE_SIZE = 3 * 1024 * 1024;

type FileState = {
  error?: string;
  name?: string;
};

function validateResume(file: File | undefined): FileState {
  if (!file) {
    return { error: "Adjunta tu currículum en formato PDF." };
  }

  const hasPdfExtension = file.name.toLowerCase().endsWith(".pdf");

  if (file.type !== "application/pdf" || !hasPdfExtension) {
    return { error: "El currículum debe ser un archivo PDF." };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { error: "El PDF no puede pesar más de 3 MB." };
  }

  return { name: file.name };
}

export function RecruitmentForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const formStartedAt = useRef(0);
  const submissionInFlightRef = useRef(false);
  const [fileState, setFileState] = useState<FileState>({});
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    formStartedAt.current = Date.now();
  }, []);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const nextState = validateResume(event.target.files?.[0]);

    setFileState(nextState);
    setSendError("");
    setSent(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submissionInFlightRef.current) {
      return;
    }

    const form = event.currentTarget;
    const input = form.elements.namedItem("resume") as HTMLInputElement;
    const nextState = validateResume(input.files?.[0]);

    setFileState(nextState);

    if (nextState.error) {
      input.focus();
      setSent(false);
      return;
    }

    if (!form.checkValidity()) {
      form.reportValidity();
      setSent(false);
      return;
    }

    const data = new FormData(form);

    data.set("kind", "career");
    data.set("startedAt", String(formStartedAt.current));
    submissionInFlightRef.current = true;
    setIsSending(true);
    setSendError("");
    setSent(false);

    try {
      await submitForm(data);
      setSent(true);
      setFileState({});
      form.reset();
      formStartedAt.current = Date.now();
    } catch (error) {
      setSendError(
        error instanceof Error
          ? error.message
          : "No pudimos enviar tu solicitud. Inténtalo de nuevo.",
      );
    } finally {
      submissionInFlightRef.current = false;
      setIsSending(false);
    }
  }

  return (
    <form
      className="careers-form"
      ref={formRef}
      onChange={() => {
        setSendError("");
        setSent(false);
      }}
      onSubmit={handleSubmit}
    >
      <input
        aria-hidden="true"
        autoComplete="off"
        hidden
        name="website"
        tabIndex={-1}
        type="text"
      />
      <div className="careers-form-heading">
        <div>
          <span>Solicitud de empleo</span>
          <h2>Queremos conocerte.</h2>
        </div>
        <small>Todos los campos son obligatorios.</small>
      </div>

      <div className="careers-form-grid">
        <label>
          <span>Nombre</span>
          <input
            autoComplete="given-name"
            maxLength={60}
            name="firstName"
            placeholder="Tu nombre"
            required
            type="text"
          />
        </label>

        <label>
          <span>Apellido</span>
          <input
            autoComplete="family-name"
            maxLength={60}
            name="lastName"
            placeholder="Tu apellido"
            required
            type="text"
          />
        </label>

        <label>
          <span>Correo electrónico</span>
          <input
            autoComplete="email"
            maxLength={254}
            name="email"
            placeholder="nombre@correo.com"
            required
            type="email"
          />
        </label>

        <label>
          <span>Teléfono</span>
          <input
            autoComplete="tel"
            inputMode="tel"
            maxLength={20}
            minLength={8}
            name="phone"
            pattern="[0-9+() -]{8,20}"
            placeholder="+503 0000 0000"
            required
            type="tel"
          />
        </label>

        <label className="careers-field-full">
          <span>Área de interés</span>
          <select defaultValue="" name="area" required>
            <option disabled value="">
              Seleccione
            </option>
            <option value="auxiliar-bodega">Auxiliar de bodega</option>
            <option value="auxiliar-bodega-automotriz">
              Auxiliar de bodega automotriz
            </option>
            <option value="cajera">Cajera</option>
            <option value="encargada-limpieza">Encargada de limpieza</option>
            <option value="motociclista">Motociclista</option>
            <option value="otros">Otros</option>
            <option value="promotora-ventas">Promotora de ventas</option>
            <option value="sub-gerente">Sub Gerente</option>
            <option value="vendedor">Vendedor</option>
          </select>
        </label>

        <label className="careers-field-full">
          <span>¿Por qué quieres trabajar con nosotros?</span>
          <textarea
            aria-label="¿Por qué quieres trabajar con nosotros?"
            maxLength={800}
            minLength={40}
            name="motivation"
            placeholder="Cuéntanos brevemente sobre tu experiencia y motivación."
            required
            rows={6}
          />
          <small>Entre 40 y 800 caracteres.</small>
        </label>

        <label
          className="careers-upload careers-field-full"
          data-invalid={fileState.error ? "true" : undefined}
        >
          <input
            accept="application/pdf,.pdf"
            aria-label="Adjunta tu currículum"
            aria-describedby="resume-guidance resume-error"
            aria-invalid={fileState.error ? "true" : undefined}
            aria-required="true"
            name="resume"
            onChange={handleFileChange}
            type="file"
          />
          <span className="careers-upload-icon" aria-hidden="true">
            ↑
          </span>
          <span className="careers-upload-copy">
            <strong>{fileState.name ?? "Adjunta tu currículum"}</strong>
            <small id="resume-guidance">PDF · máximo 3 MB</small>
          </span>
          <span className="careers-upload-action">Seleccionar archivo</span>
        </label>

        {fileState.error && (
          <p className="careers-form-error" id="resume-error" role="alert">
            {fileState.error}
          </p>
        )}
      </div>

      <label className="careers-consent">
        <input name="consent" required type="checkbox" />
        <span>
          Confirmo que la información es correcta y autorizo su uso para
          procesos de selección de Continental Auto Parts.
        </span>
      </label>

      <button
        className="button careers-submit"
        disabled={isSending}
        type="submit"
      >
        Enviar mi solicitud <span aria-hidden="true">↗</span>
      </button>

      <p className="careers-integration-note">
        Tus datos y currículum se enviarán únicamente al equipo responsable del
        proceso de selección.
      </p>

      <SubmissionFeedbackModal
        errorMessage={sendError}
        state={
          isSending
            ? "loading"
            : sent
              ? "success"
              : sendError
                ? "error"
                : "idle"
        }
        variant="career"
        onClose={() => {
          setSendError("");
          setSent(false);
        }}
      />
    </form>
  );
}
