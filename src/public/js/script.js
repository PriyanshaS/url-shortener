const form = document.querySelector("#shorten-form");
const input = document.querySelector("#long-url");
const expiryInput = document.querySelector("#expiry-days");
const submitButton = document.querySelector("#submit-button");
const buttonLabel = document.querySelector("#button-label");
const feedback = document.querySelector("#feedback");
const result = document.querySelector("#result");
const shortUrl = document.querySelector("#short-url");
const copyButton = document.querySelector("#copy-button");
const expirySummary = document.querySelector("#expiry-summary");

let currentShortUrl = "";

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  feedback.textContent = "";
  feedback.classList.remove("is-error");
  result.hidden = true;
  expirySummary.hidden = true;
  currentShortUrl = "";

  let destination;
  try {
    destination = new URL(input.value.trim());
  } catch {
    showError("Enter a valid URL, including https://.");
    return;
  }
  if (!["http:", "https:"].includes(destination.protocol)) {
    showError("Only http and https URLs are supported.");
    return;
  }

  const expiryDays = expiryInput.value ? Number(expiryInput.value) : undefined;
  if (expiryDays !== undefined && (!Number.isInteger(expiryDays) || expiryDays < 1)) {
    showError("Expiration must be a whole number of days greater than zero.");
    return;
  }

  submitButton.disabled = true;
  buttonLabel.textContent = "Creating link...";

  try {
    const requestBody = { url: destination.href };
    if (expiryDays !== undefined) requestBody.expires_at = expiryDays;

    const response = await fetch("/url/private", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const message =
        typeof data?.error === "string"
          ? data.error
          : typeof data?.message === "string"
            ? data.message
            : "Could not shorten this URL. Please try again.";
      throw new Error(message);
    }
    if (typeof data?.url !== "string" || !data.url) {
      throw new Error("The server did not return a short URL.");
    }

    currentShortUrl = data.url;
    shortUrl.href = currentShortUrl;
    shortUrl.textContent = currentShortUrl;
    result.hidden = false;
    feedback.textContent = "Your short link is ready.";

    const expiresAt = data.expires_at ? new Date(data.expires_at) : null;
    if (expiresAt && !Number.isNaN(expiresAt.getTime())) {
      expirySummary.textContent = `Expires on ${expiresAt.toLocaleString()}.`;
      expirySummary.hidden = false;
    }
  } catch (error) {
    showError(
      error instanceof Error
        ? error.message
        : "Could not shorten this URL. Please try again.",
    );
  } finally {
    submitButton.disabled = false;
    buttonLabel.textContent = "Shorten link";
  }
});

copyButton.addEventListener("click", async () => {
  if (!currentShortUrl) return;

  try {
    await navigator.clipboard.writeText(currentShortUrl);
    feedback.classList.remove("is-error");
    feedback.textContent = "Short link copied to clipboard.";
  } catch {
    showError("Copy failed. You can select and copy the short link above.");
  }
});

function showError(message) {
  feedback.textContent = message;
  feedback.classList.add("is-error");
}
