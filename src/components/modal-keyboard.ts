"use client";

import { useEffect, type RefObject } from "react";

const phoneViewportQuery = "(max-width: 760px)";
const textEntrySelector =
  'input:not([type="button"]):not([type="checkbox"]):not([type="file"]):not([type="radio"]):not([type="submit"]), select, textarea';

function usesPhoneViewport() {
  return window.matchMedia?.(phoneViewportQuery).matches ?? false;
}

function scrollFieldVertically(
  field: HTMLElement,
  card: HTMLElement | null,
  behavior: ScrollBehavior = "auto",
) {
  if (!card) {
    return;
  }

  const fieldRect = field.getBoundingClientRect();
  const cardRect = card.getBoundingClientRect();
  const fieldCenter = fieldRect.top + fieldRect.height / 2;
  const cardCenter = cardRect.top + cardRect.height / 2;
  const nextScrollTop = Math.max(0, card.scrollTop + fieldCenter - cardCenter);

  if (typeof card.scrollTo === "function") {
    card.scrollTo({ top: nextScrollTop, behavior });
    return;
  }

  card.scrollTop = nextScrollTop;
}

export function openDialogWithResponsiveFocus(
  dialog: HTMLDialogElement,
  desktopTarget: HTMLElement | null,
) {
  const shouldAvoidKeyboard = usesPhoneViewport();

  if (shouldAvoidKeyboard) {
    dialog.setAttribute("autofocus", "");
  }

  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }

  if (shouldAvoidKeyboard) {
    dialog.focus({ preventScroll: true });
    dialog.removeAttribute("autofocus");
    return;
  }

  desktopTarget?.focus({ preventScroll: true });
}

export function focusInvalidModalField(
  field: HTMLElement,
  card: HTMLElement | null,
) {
  if (usesPhoneViewport()) {
    scrollFieldVertically(field, card);
    card?.focus({ preventScroll: true });
    return;
  }

  field.focus();
}

export function useMobileModalInputVisibility(
  cardRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const card = cardRef.current;

    if (!card) {
      return;
    }

    const viewport = window.visualViewport;
    let activeField: HTMLElement | null = null;
    let scrollFrame = 0;
    let scrollTimer = 0;

    const updateViewportHeight = () => {
      if (!usesPhoneViewport()) {
        return;
      }

      const viewportHeight = viewport?.height ?? window.innerHeight;

      card.style.setProperty(
        "--mobile-modal-viewport-height",
        `${viewportHeight}px`,
      );
    };

    const scrollFieldIntoView = () => {
      if (!activeField || !usesPhoneViewport()) {
        return;
      }

      window.cancelAnimationFrame(scrollFrame);
      scrollFrame = window.requestAnimationFrame(() => {
        if (activeField) {
          scrollFieldVertically(activeField, card, "smooth");
        }
      });
    };

    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target;

      if (
        !usesPhoneViewport() ||
        !(target instanceof HTMLElement) ||
        !target.matches(textEntrySelector)
      ) {
        return;
      }

      activeField = target;
      card.dataset.keyboardActive = "true";
      scrollFieldIntoView();
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(scrollFieldIntoView, 320);
    };

    const handleFocusOut = (event: FocusEvent) => {
      if (event.target === activeField) {
        activeField = null;
        delete card.dataset.keyboardActive;
      }
    };

    const handleViewportResize = () => {
      updateViewportHeight();
      scrollFieldIntoView();
    };

    updateViewportHeight();
    card.addEventListener("focusin", handleFocusIn);
    card.addEventListener("focusout", handleFocusOut);
    window.addEventListener("resize", handleViewportResize);
    window.addEventListener("orientationchange", handleViewportResize);
    viewport?.addEventListener("resize", handleViewportResize);

    return () => {
      window.cancelAnimationFrame(scrollFrame);
      window.clearTimeout(scrollTimer);
      card.style.removeProperty("--mobile-modal-viewport-height");
      delete card.dataset.keyboardActive;
      card.removeEventListener("focusin", handleFocusIn);
      card.removeEventListener("focusout", handleFocusOut);
      window.removeEventListener("resize", handleViewportResize);
      window.removeEventListener("orientationchange", handleViewportResize);
      viewport?.removeEventListener("resize", handleViewportResize);
    };
  }, [cardRef]);
}
