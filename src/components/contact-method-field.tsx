"use client";

import { useState } from "react";

import "./contact-method-field.css";

export function validateEmail(value: string) {
  if (!value) {
    return "Escribe tu correo electrónico.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "Escribe un correo electrónico válido.";
  }

  return undefined;
}

export function validatePhone(value: string) {
  if (!value) {
    return "Escribe tu número de contacto.";
  }

  if (!/^[0-9+() -]{8,20}$/.test(value)) {
    return "Usa entre 8 y 20 caracteres: números, espacios, +, ( ) o guiones.";
  }

  return undefined;
}

export function ContactFields({
  emailError,
  emailStep,
  idPrefix,
  onEdit,
  phoneError,
  phoneStep,
  validationAttempted = false,
  variant,
}: {
  emailError?: string;
  emailStep?: string;
  idPrefix: string;
  onEdit: () => void;
  phoneError?: string;
  phoneStep?: string;
  validationAttempted?: boolean;
  variant: "inquiry" | "special-order";
}) {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const inputClassName = variant === "inquiry" ? "form-control" : undefined;
  const errorClassName =
    variant === "inquiry" ? "form-field-error" : "special-order-form-error";

  return (
    <>
      <label
        className={inputClassName}
        data-invalid={emailError ? "true" : undefined}
        data-valid={
          variant === "inquiry" &&
          validationAttempted &&
          Boolean(email) &&
          !emailError
            ? "true"
            : undefined
        }
      >
        <span className={variant === "inquiry" ? "field-label" : undefined}>
          {emailStep && <span>{emailStep}</span>} Correo electrónico
        </span>
        <span className="form-input-wrap">
          <input
            aria-describedby={
              emailError ? `${idPrefix}-email-error` : undefined
            }
            aria-invalid={Boolean(emailError)}
            aria-label="Correo electrónico"
            autoComplete="email"
            id={`${idPrefix}-email`}
            inputMode="email"
            maxLength={254}
            name="email"
            onChange={(event) => {
              setEmail(event.target.value);
              onEdit();
            }}
            placeholder="nombre@correo.com"
            required
            type="email"
            value={email}
          />
          {variant === "inquiry" && (
            <span className="validation-check" aria-hidden="true" />
          )}
        </span>
        {emailError && (
          <small
            className={errorClassName}
            id={`${idPrefix}-email-error`}
            role="alert"
          >
            {emailError}
          </small>
        )}
      </label>

      <label
        className={inputClassName}
        data-invalid={phoneError ? "true" : undefined}
        data-valid={
          variant === "inquiry" &&
          validationAttempted &&
          Boolean(phone) &&
          !phoneError
            ? "true"
            : undefined
        }
      >
        <span className={variant === "inquiry" ? "field-label" : undefined}>
          {phoneStep && <span>{phoneStep}</span>} Teléfono
        </span>
        <span className="form-input-wrap">
          <input
            aria-describedby={
              phoneError ? `${idPrefix}-phone-error` : undefined
            }
            aria-invalid={Boolean(phoneError)}
            aria-label="Teléfono"
            autoComplete="tel"
            id={`${idPrefix}-phone`}
            inputMode="tel"
            maxLength={20}
            minLength={8}
            name="phone"
            onChange={(event) => {
              setPhone(event.target.value);
              onEdit();
            }}
            pattern="[0-9+() -]{8,20}"
            placeholder="+503 0000 0000"
            required
            type="tel"
            value={phone}
          />
          {variant === "inquiry" && (
            <span className="validation-check" aria-hidden="true" />
          )}
        </span>
        {phoneError && (
          <small
            className={errorClassName}
            id={`${idPrefix}-phone-error`}
            role="alert"
          >
            {phoneError}
          </small>
        )}
      </label>
    </>
  );
}
