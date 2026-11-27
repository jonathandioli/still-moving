// Vercel serverless function: adds a signup to a Kit (ConvertKit) form.
//
// Required environment variables (Vercel → Project → Settings → Environment Variables):
//   KIT_API_KEY  – a Kit v4 API key (Kit → Settings → Developer → API keys)
//   KIT_FORM_ID  – the numeric ID of the Kit form to add people to
//
// Adding someone to a form triggers that form's confirmation (double opt-in)
// email if it is turned on in Kit.

const KIT = "https://api.kit.com/v4";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function kit(path, apiKey, body) {
  const r = await fetch(KIT + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-Kit-Api-Key": apiKey,
    },
    body: JSON.stringify(body),
  });
  if (!r.ok) {
    const text = await r.text().catch(() => "");
    throw new Error(`Kit ${path} ${r.status}: ${text.slice(0, 300)}`);
  }
  return r.json().catch(() => ({}));
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  let body = req.body || {};
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }

  // Honeypot: bots fill hidden fields. Pretend it worked.
  if (body.company) return res.status(200).json({ ok: true });

  const email = String(body.email || "").trim().toLowerCase();
  const firstName = String(body.first_name || "").trim().slice(0, 80);

  if (!EMAIL_RE.test(email) || email.length > 254) {
    return res.status(400).json({ error: "That email doesn't look quite right." });
  }

  const apiKey = process.env.KIT_API_KEY;
  const formId = process.env.KIT_FORM_ID;
  if (!apiKey || !formId) {
    console.error("Missing KIT_API_KEY or KIT_FORM_ID");
    return res.status(500).json({ error: "Signups aren't switched on yet. Please try again soon." });
  }

  try {
    const subscriber = { email_address: email };
    if (firstName) subscriber.first_name = firstName;

    // Create (or update) the subscriber, then add them to the form.
    await kit("/subscribers", apiKey, subscriber);
    await kit(`/forms/${encodeURIComponent(formId)}/subscribers`, apiKey, {
      email_address: email,
      referrer: req.headers.referer || "",
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: "We couldn't add you just now. Please try again in a minute." });
  }
}
