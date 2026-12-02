"use client";

import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import "./submission-feedback-modal.css";

gsap.registerPlugin(useGSAP);

const subscribeToClient = () => () => undefined;

export type SubmissionFeedbackState = "idle" | "loading" | "success" | "error";

type SubmissionFeedbackModalProps = {
  errorMessage?: string;
  fallbackHref?: string;
  onClose: () => void;
  state: SubmissionFeedbackState;
  variant: "career" | "request";
};

export function SubmissionFeedbackModal({
  errorMessage,
  fallbackHref,
  onClose,
  state,
  variant,
}: SubmissionFeedbackModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const isMounted = useSyncExternalStore(
    subscribeToClient,
    () => true,
    () => false,
  );
  const isOpen = state !== "idle";

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    if (state === "loading") {
      cardRef.current?.focus({ preventScroll: true });
    } else {
      closeButtonRef.current?.focus({ preventScroll: true });
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Tab") {
        event.preventDefault();

        if (state === "loading") {
          cardRef.current?.focus({ preventScroll: true });
        } else {
          closeButtonRef.current?.focus({ preventScroll: true });
        }
      }

      if (event.key === "Escape" && state !== "loading") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [isOpen, onClose, state]);

  useGSAP(
    () => {
      if (!isOpen) {
        return;
      }

      const reducedMotion =
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ??
        false;
      const duration = reducedMotion ? 0.16 : 0.42;

      gsap.fromTo(
        ".submission-feedback-backdrop",
        { opacity: 0 },
        {
          duration: reducedMotion ? 0.12 : 0.28,
          ease: "power2.out",
          opacity: 1,
        },
      );
      gsap.fromTo(
        cardRef.current,
        {
          opacity: 0,
          scale: reducedMotion ? 1 : 0.96,
          y: reducedMotion ? 0 : 18,
        },
        {
          duration,
          ease: "power3.out",
          opacity: 1,
          scale: 1,
          y: 0,
        },
      );
    },
    { dependencies: [isOpen], scope: modalRef },
  );

  useGSAP(
    () => {
      if (!isOpen) {
        return;
      }

      const reducedMotion =
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ??
        false;
      const content = ".submission-feedback-content";

      gsap.fromTo(
        content,
        { opacity: 0, y: reducedMotion ? 0 : 10 },
        {
          duration: reducedMotion ? 0.12 : 0.32,
          ease: "power2.out",
          opacity: 1,
          y: 0,
        },
      );

      if (state === "loading" && !reducedMotion) {
        gsap.to(".submission-feedback-spinner", {
          duration: 0.9,
          ease: "none",
          repeat: -1,
          rotation: 360,
        });
      }

      if (state === "success") {
        const timeline = gsap.timeline({
          defaults: { ease: "power3.out" },
        });

        timeline
          .fromTo(
            ".submission-feedback-success-icon",
            { opacity: 0, scale: reducedMotion ? 1 : 0.72 },
            {
              duration: reducedMotion ? 0.12 : 0.4,
              opacity: 1,
              scale: 1,
            },
          )
          .fromTo(
            ".submission-feedback-check",
            { strokeDashoffset: 42 },
            {
              duration: reducedMotion ? 0.12 : 0.36,
              strokeDashoffset: 0,
            },
            reducedMotion ? 0 : "-=0.16",
          );

        if (variant === "request") {
          timeline.fromTo(
            ".submission-feedback-progress-fill",
            { scaleX: 0 },
            {
              duration: reducedMotion ? 0.12 : 0.72,
              ease: "power2.inOut",
              scaleX: 1,
            },
            reducedMotion ? 0 : "-=0.08",
          );
        }
      }
    },
    {
      dependencies: [isOpen, state, variant],
      revertOnUpdate: true,
      scope: modalRef,
    },
  );

  if (!isMounted || !isOpen) {
    return null;
  }

  return createPortal(
    <div
      className="submission-feedback-modal"
      ref={modalRef}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && state !== "loading") {
          onClose();
        }
      }}
    >
      <div className="submission-feedback-backdrop" aria-hidden="true" />
      <div
        aria-busy={state === "loading"}
        aria-labelledby={titleId}
        aria-live="polite"
        aria-modal="true"
        className="submission-feedback-card"
        ref={cardRef}
        role="dialog"
        tabIndex={-1}
      >
        {state === "loading" && (
          <div className="submission-feedback-content" role="status">
            <svg
              aria-hidden="true"
              className="submission-feedback-spinner"
              viewBox="0 0 64 64"
            >
              <circle cx="32" cy="32" r="26" />
              <path d="M32 6a26 26 0 0 1 24 16" />
            </svg>
            <h2 id={titleId}>Enviando solicitud</h2>
          </div>
        )}

        {state === "success" && (
          <div className="submission-feedback-content" role="status">
            <div
              className="submission-feedback-success-icon"
              aria-hidden="true"
            >
              <svg viewBox="0 0 72 72">
                <circle cx="36" cy="36" r="35" />
                <path
                  className="submission-feedback-check"
                  d="m21 37 10 10 21-23"
                />
              </svg>
            </div>
            <h2 id={titleId}>Solicitud enviada</h2>

            {variant === "request" && (
              <div
                className="submission-feedback-progress"
                aria-label="Solicitud enviada; respuesta del equipo y recepción del repuesto pendientes"
              >
                <div className="submission-feedback-progress-track">
                  <span className="submission-feedback-progress-fill" />
                </div>
                <ol>
                  <li data-active="true">
                    <span aria-hidden="true" />
                    Solicitud enviada
                  </li>
                  <li>
                    <span aria-hidden="true" />
                    Respuesta del equipo
                  </li>
                  <li>
                    <span aria-hidden="true" />
                    Recibe tu repuesto
                  </li>
                </ol>
              </div>
            )}

            <button
              className="submission-feedback-button"
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
            >
              Listo
            </button>
          </div>
        )}

        {state === "error" && (
          <div className="submission-feedback-content" role="alert">
            <div className="submission-feedback-error-icon" aria-hidden="true">
              !
            </div>
            <h2 id={titleId}>No se pudo enviar</h2>
            {errorMessage && <p>{errorMessage}</p>}
            <div className="submission-feedback-actions">
              {fallbackHref && (
                <a
                  className="submission-feedback-button"
                  href={fallbackHref}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Continuar en WhatsApp
                </a>
              )}
              <button
                className="submission-feedback-button"
                data-secondary={fallbackHref ? "true" : undefined}
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
              >
                Volver
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
