// Sends the contact form as JSON and reports the result in the page. Without JavaScript nothing is
// sent: the endpoint only answers requests that come from this site with a JSON or form body, and a
// plain page navigation would leave the visitor on a bare response.
const form = document.getElementById("contact-form");
const statusLine = document.getElementById("contact-status");
const button = form.querySelector("button[type=submit]");

const MESSAGES = {
  sending: "Sending...",
  sent: "Sent. We will answer by email.",
  name: "Add your name.",
  email: "Check the email address.",
  message: "Write a message.",
  busy: "Too many messages right now. Try again in an hour.",
  failed: "The message could not be sent. Try again in a few minutes.",
};

function show(key, isError) {
  statusLine.textContent = MESSAGES[key];
  statusLine.classList.toggle("error", Boolean(isError));
}

function fieldsOf(data) {
  const fields = { page: window.location.pathname };
  for (const [name, value] of data.entries()) {
    const text = String(value).trim();
    if (text || name === "_gotcha") fields[name] = text;
  }
  return fields;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const fields = fieldsOf(new FormData(form));
  for (const required of ["name", "email", "message"]) {
    if (!fields[required]) {
      show(required, true);
      form.elements[required].focus();
      return;
    }
  }
  button.disabled = true;
  show("sending", false);
  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(fields),
    });
    if (response.ok) {
      form.reset();
      show("sent", false);
      return;
    }
    const answer = await response.json().catch(() => ({}));
    if (response.status === 429) show("busy", true);
    else if (answer.error in MESSAGES) show(answer.error, true);
    else show("failed", true);
  } catch {
    show("failed", true);
  } finally {
    button.disabled = false;
  }
});
