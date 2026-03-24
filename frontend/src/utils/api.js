export const readApiResponse = async (response, fallbackMessage) => {
  let payload = null;
  let rawText = "";

  try {
    rawText = await response.text();
  } catch {
    // Ignore body read failures and fall back to the provided message.
  }

  if (rawText) {
    try {
      payload = JSON.parse(rawText);
    } catch {
      // Some proxy/server errors return plain text or HTML instead of JSON.
    }
  }

  const validationMessage =
    Array.isArray(payload?.error?.subErrors) && payload.error.subErrors.length > 0
      ? payload.error.subErrors[0]
      : null;

  const plainTextMessage =
    rawText &&
    !rawText.trim().startsWith("<!DOCTYPE") &&
    !rawText.trim().startsWith("<html")
      ? rawText.trim()
      : null;

  const message =
    validationMessage ||
    payload?.error?.message ||
    payload?.detail ||
    payload?.message ||
    plainTextMessage ||
    fallbackMessage;

  if (!response.ok || payload?.error) {
    throw new Error(message);
  }

  return payload?.data ?? payload ?? null;
};
