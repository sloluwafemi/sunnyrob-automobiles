// lib/share.ts

// Open Gmail Web compose (same tab) with to/subject/body prefilled.
// NOTE: Attachments cannot be prefilled on the web.
export function openGmailComposeSameTab({
  to,
  subject,
  body,
}: { to?: string; subject?: string; body?: string } = {}) {
  const enc = encodeURIComponent
  const base = "https://mail.google.com/mail/?view=cm&fs=1"
  const url =
    base +
    (to ? `&to=${enc(to)}` : "") +
    (subject ? `&su=${enc(subject)}` : "") +
    (body ? `&body=${enc(body)}` : "")
  window.location.href = url
}

// Try to open Gmail iOS app with to/subject/body.
// iOS Gmail does not accept attachments from the web.
export function openGmailAppIOS({
  to,
  subject,
  body,
}: { to?: string; subject?: string; body?: string } = {}) {
  const enc = encodeURIComponent
  // Official scheme: gmail://co?to=&subject=&body=
  const gmailUrl =
    `gmail://co?` +
    (to ? `to=${enc(to)}&` : "") +
    (subject ? `subject=${enc(subject)}&` : "") +
    (body ? `body=${enc(body)}&` : "")
  // If Gmail app isn't installed, nothing happens; user can go back.
  window.location.href = gmailUrl
}

// Open WhatsApp with text message (cross-platform stable).
export function openWhatsAppWithText(text: string) {
  const enc = encodeURIComponent(text || "")
  const url = `https://wa.me/?text=${enc}`
  window.open(url, "_blank", "noopener,noreferrer")
}
