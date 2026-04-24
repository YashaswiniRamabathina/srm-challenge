const submitBtn = document.getElementById("submitBtn");
const apiBaseUrlInput = document.getElementById("apiBaseUrl");
const nodesInput = document.getElementById("nodesInput");
const statusEl = document.getElementById("status");
const outputEl = document.getElementById("responseOutput");

function setStatus(message, type) {
  statusEl.textContent = message;
  statusEl.className = `status ${type}`;
}

submitBtn.addEventListener("click", async () => {
  setStatus("Sending request...", "");
  outputEl.textContent = "";

  let parsedData;
  try {
    parsedData = JSON.parse(nodesInput.value);
    if (!Array.isArray(parsedData)) {
      throw new Error("Input must be a JSON array");
    }
  } catch (error) {
    setStatus("Invalid input. Please provide a JSON array.", "error");
    outputEl.textContent = String(error.message || error);
    return;
  }

  const base = apiBaseUrlInput.value.trim() || window.location.origin;
  const target = `${base.replace(/\/$/, "")}/bfhl`;

  try {
    const response = await fetch(target, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ data: parsedData })
    });

    const responseBody = await response.json();
    if (!response.ok) {
      throw new Error(responseBody.error || "Request failed");
    }

    setStatus("Request successful.", "success");
    outputEl.textContent = JSON.stringify(responseBody, null, 2);
  } catch (error) {
    setStatus("API request failed.", "error");
    outputEl.textContent = String(error.message || error);
  }
});
