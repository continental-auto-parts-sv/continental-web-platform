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
          const stageDuration = reducedMotion ? 0.12 : 0.34;

          timeline
            .fromTo(
              ".submission-feedback-stage",
              {
                opacity: 0,
                scale: reducedMotion ? 1 : 0.92,
                y: reducedMotion ? 0 : 6,
              },
              {
                duration: stageDuration,
                ease: "power2.out",
                opacity: 1,
                scale: 1,
                stagger: reducedMotion ? 0.04 : 0.22,
                y: 0,
              },
              reducedMotion ? 0 : "-=0.08",
            )
            .fromTo(
              ".submission-feedback-stage-line-fill",
              { scaleX: 0 },
              {
                duration: reducedMotion ? 0.12 : 0.54,
                ease: "power2.inOut",
                scaleX: 1,
              },
              reducedMotion ? 0 : "-=0.42",
            )
            .fromTo(
              ".submission-feedback-stage[data-active='true'] .submission-feedback-stage-icon",
              { scale: 1 },
              {
                duration: reducedMotion ? 0.12 : 0.38,
                ease: reducedMotion ? "power2.out" : "back.out(1.7)",
                scale: reducedMotion ? 1 : 1.08,
                yoyo: true,
                repeat: 1,
              },
              reducedMotion ? 0 : "-=0.18",
            )
            .fromTo(
              ".submission-feedback-stage[data-pending='true'] .submission-feedback-stage-icon",
              { scale: reducedMotion ? 1 : 0.9 },
              {
                duration: reducedMotion ? 0.12 : 0.72,
                ease: reducedMotion ? "power2.out" : "elastic.out(1, 0.46)",
                scale: reducedMotion ? 1 : 1.08,
              },
              reducedMotion ? 0 : "-=0.08",
            )
            .fromTo(
              ".submission-feedback-stage[data-pending='true'] .submission-feedback-stage-label",
              {
                opacity: reducedMotion ? 1 : 0.58,
                y: reducedMotion ? 0 : 3,
              },
              {
                duration: reducedMotion ? 0.12 : 0.34,
                ease: "power2.out",
                opacity: 1,
                y: 0,
              },
              reducedMotion ? 0 : "-=0.48",
            )
            .fromTo(
              ".submission-feedback-clock-badge",
              {
                opacity: 0,
                rotation: reducedMotion ? 0 : -24,
                scale: reducedMotion ? 1 : 0.72,
              },
              {
                duration: reducedMotion ? 0.12 : 0.3,
                ease: reducedMotion ? "power2.out" : "back.out(1.5)",
                opacity: 1,
                rotation: 0,
                scale: 1,
              },
              reducedMotion ? 0 : "-=0.42",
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
                <div
                  className="submission-feedback-stage-line"
                  aria-hidden="true"
                >
                  <span className="submission-feedback-stage-line-fill" />
                </div>
                <ol>
                  <li className="submission-feedback-stage" data-active="true">
                    <span
                      className="submission-feedback-stage-icon"
                      aria-hidden="true"
                    >
                      <svg viewBox="0 0 24 24">
                        <path d="m4 11 15-7-6.6 16-1.9-6.5L4 11Z" />
                        <path d="m10.5 13.5 4-4" />
                      </svg>
                    </span>
                    <span className="submission-feedback-stage-label">
                      Solicitud enviada
                    </span>
                  </li>
                  <li className="submission-feedback-stage" data-pending="true">
                    <span
                      className="submission-feedback-stage-icon"
                      aria-hidden="true"
                    >
                      <svg viewBox="0 0 24 24">
                        <path d="M5 5.5h14v10H9l-4 3v-13Z" />
                        <path d="M9 9h6M9 12h4" />
                      </svg>
                      <span className="submission-feedback-clock-badge">
                        <svg viewBox="0 0 16 16">
                          <circle cx="8" cy="8" r="5.5" />
                          <path d="M8 4.7v3.6l2.4 1.4" />
                        </svg>
                      </span>
                    </span>
                    <span className="submission-feedback-stage-label">
                      Respuesta del equipo
                    </span>
                  </li>
                  <li className="submission-feedback-stage">
                    <span
                      className="submission-feedback-stage-icon"
                      aria-hidden="true"
                    >
                      <svg viewBox="0 0 24 24">
                        <path d="m4.5 7 7.5-4 7.5 4v10L12 21l-7.5-4V7Z" />
                        <path d="m4.5 7 7.5 4 7.5-4M12 11v10M8.5 5l7.5 4" />
                      </svg>
                    </span>
                    <span className="submission-feedback-stage-label">
                      Recibe tu repuesto
                    </span>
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
