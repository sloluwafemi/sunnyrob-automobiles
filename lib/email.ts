// lib/email.ts
// Open the user's email composer with prefilled fields (text only).
// Goals:
// - iOS: respect the device's DEFAULT mail app (Mail, Gmail, Outlook, etc.) → use mailto:
// - Android: try the Gmail app directly → fallback to mailto: → fallback to Gmail web
// - Web/Desktop: mailto: (your existing behavior already works)

const enc = encodeURIComponent;

export function isIOS() {
  if (typeof navigator === "undefined") return false;
  return /iP(hone|od|ad)/i.test(navigator.userAgent);
}

export function isAndroid() {
  if (typeof navigator === "undefined") return false;
  return /Android/i.test(navigator.userAgent);
}

function mailtoUrl({ to, subject, body }: { to?: string; subject?: string; body?: string }) {
  let url = "mailto:";
  const qs: string[] = [];
  if (to) url += to;
  if (subject) qs.push(`subject=${enc(subject)}`);
  if (body) qs.push(`body=${enc(body)}`);
  if (qs.length) url += `?${qs.join("&")}`;
  return url;
}

// Try to open the Gmail APP (Android). If it fails, caller should fallback.
function gmailAppUrl({ to, subject, body }: { to?: string; subject?: string; body?: string }) {
  // Works when Gmail app is installed. If not, nothing happens → we fallback after a short timeout.
  const qs: string[] = [];
  if (to) qs.push(`to=${enc(to)}`);
  if (subject) qs.push(`subject=${enc(subject)}`);
  if (body) qs.push(`body=${enc(body)}`);
  return `googlegmail://co${qs.length ? "?" + qs.join("&") : ""}`;
}

export function openEmailCompose({
  to,
  subject,
  body,
}: {
  to?: string;
  subject?: string;
  body?: string;
}) {
  // iOS → let the OS route mailto: to the DEFAULT mail app (Mail, Gmail, Outlook, etc.)
  if (isIOS()) {
    window.location.href = mailtoUrl({ to, subject, body });
    return;
  }

  // Android → try Gmail app first, then mailto, then Gmail web.
  if (isAndroid()) {
    const gmail = gmailAppUrl({ to, subject, body });

    // Attempt the Gmail app. If it doesn't open within ~700ms, fallback.
    const start = Date.now();
    window.location.href = gmail;

    setTimeout(() => {
      // If the Gmail app didn't take over, we’re probably still in the browser.
      if (Date.now() - start < 1200) {
        // Fallback to mailto:
        const mt = mailtoUrl({ to, subject, body });
        window.location.href = mt;

        // Last-ditch: Gmail web compose (no attachment support, but consistent)
        setTimeout(() => {
          if (document.visibilityState === "visible") {
            const base = "https://mail.google.com/mail/?view=cm&fs=1";
            const url =
              base +
              (to ? `&to=${enc(to)}` : "") +
              (subject ? `&su=${enc(subject)}` : "") +
              (body ? `&body=${enc(body)}` : "");
            window.location.href = url;
          }
        }, 900);
      }
    }, 700);

    return;
  }

  // Desktop/Web default
  window.location.href = mailtoUrl({ to, subject, body });
}
