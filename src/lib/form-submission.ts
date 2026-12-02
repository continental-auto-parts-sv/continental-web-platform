type SubmissionResponse = {
  error?: string;
  ok?: boolean;
};

export async function submitForm(formData: FormData) {
  const formEndpoint = process.env.NEXT_PUBLIC_FORM_ENDPOINT?.trim();

  if (!formEndpoint) {
    throw new Error(
      "El envío por correo todavía no está disponible en este entorno.",
    );
  }

  const response = await fetch(formEndpoint, {
    body: formData,
    method: "POST",
  });
  const result = (await response
    .json()
    .catch(() => ({}))) as SubmissionResponse;

  if (!response.ok || !result.ok) {
    throw new Error(
      result.error ?? "No pudimos enviar tu solicitud. Inténtalo de nuevo.",
    );
  }
}
