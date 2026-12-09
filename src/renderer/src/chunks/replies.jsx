import { getWindowState, centralControlApi, getIpcErrorMessage, formatMonthDayTime } from "../main.jsx";
const QUOTED_STRING_PATTERN = /"(?:[^"\\]|\\.)*"/g,
  EMAIL_ADDRESS_PATTERN = /<([^<>\s]+@[^<>\s]+)>|[^\s<>",;()[\]]+@[^\s<>",;()[\]]+/g;
function parseEmailAddresses(e) {
  const n = new Set(),
    t = [];
  for (const o of (e ?? "").replace(QUOTED_STRING_PATTERN, " ").matchAll(EMAIL_ADDRESS_PATTERN)) {
    const s = (o[1] ?? o[0]).replace(/\.+$/, ""),
      r = s.toLowerCase();
    n.has(r) || (n.add(r), t.push(s));
  }
  return t;
}
function isMailerDaemonMessage(e) {
  return /^(?:mailer-daemon|postmaster|microsoftexchange[0-9a-f]{32})@/i.test(e.senderEmail.trim());
}
function pickReplyTargetMessage(e) {
  const n = e.filter((o) => !isMailerDaemonMessage(o)),
    t = n.filter((o) => !o.deliveryStatus);
  return t.findLast((o) => !o.isMe) ?? t.at(-1) ?? n.at(-1);
}
function isOwnMessage(e, n) {
  const t = n.trim().toLowerCase();
  return !!e.isMe || (t !== "" && e.senderEmail.trim().toLowerCase() === t);
}
function buildReplyRecipients(e, n, t) {
  const o = new Set(n.own.map((h) => h.toLowerCase())),
    s = (h) => !o.has(h.toLowerCase()),
    r = isOwnMessage(e, n.address),
    a = parseEmailAddresses(e.recipientEmail),
    c = (e.ccEmails ?? []).flatMap((h) => parseEmailAddresses(h)),
    i = r ? a : e.replyTo?.length ? e.replyTo : parseEmailAddresses(e.senderEmail),
    u = i.filter(s).length ? i.filter(s) : i,
    f = new Set(u.map((h) => h.toLowerCase())),
    d = t ? (r ? c : [...a, ...c]) : [],
    l = parseEmailAddresses(d.join(", ")).filter((h) => s(h) && !f.has(h.toLowerCase()));
  return {
    to: u.join(", "),
    cc: l.join(", "),
  };
}
function findMessagesFromRecipient(e, n, t) {
  const o = parseEmailAddresses(e.to);
  if (o.length !== 1) return [];
  const s = o[0].toLowerCase();
  return n.filter((r) => !isOwnMessage(r, t.address) && r.senderEmail.trim().toLowerCase() === s);
}
function listReplyToAddresses(e, n) {
  return e.some((t) => !t.replyTo)
    ? null
    : [...new Set(e.map((t) => buildReplyRecipients(t, n, false).to.toLowerCase()))];
}
function findReplyTargetMessage(e, n, t) {
  const o = e.replyToMessageId ? n.find((r) => r.id === e.replyToMessageId) : undefined;
  if (o) return o;
  const s = findMessagesFromRecipient(e, n, t);
  if (!(s.length > 1 && listReplyToAddresses(s, t)?.length !== 1)) return s.at(-1);
}
function checkReplyDestination(e, n, t) {
  if (e.toTyped || !n || isOwnMessage(n, t.address))
    return {
      found: "fine",
    };
  const o = parseEmailAddresses(e.to);
  if (o.length !== 1 || o[0].toLowerCase() !== n.senderEmail.trim().toLowerCase())
    return {
      found: "fine",
    };
  if (isMailerDaemonMessage(n))
    return {
      found: "mail-server",
      message: n,
    };
  if (!n.replyTo)
    return {
      found: "unknown",
      messages: [n],
    };
  const s = buildReplyRecipients(n, t, false).to;
  return s.toLowerCase() === o[0].toLowerCase()
    ? {
        found: "fine",
      }
    : {
        found: "elsewhere",
        message: n,
        to: s,
      };
}
function inspectReplyDestination(e, n, t) {
  const o = e.replyToMessageId ? n.find((i) => i.id === e.replyToMessageId) : undefined;
  if (o || e.toTyped) return checkReplyDestination(e, o, t);
  const s = findMessagesFromRecipient(e, n, t),
    r = s.at(-1);
  if (s.length < 2 || !r || isMailerDaemonMessage(r)) return checkReplyDestination(e, r, t);
  const a = s.filter((i) => !i.replyTo);
  if (a.length)
    return {
      found: "unknown",
      messages: a,
    };
  const c = listReplyToAddresses(s, t) ?? [];
  return c.length === 1
    ? checkReplyDestination(e, r, t)
    : {
        found: "which",
        messages: s,
        asks: c,
      };
}
function mergeCcAddresses(e, n) {
  const t = new Set([...parseEmailAddresses(e.to), ...parseEmailAddresses(e.cc)].map((s) => s.toLowerCase())),
    o = parseEmailAddresses(n).filter((s) => !t.has(s.toLowerCase()));
  return [e.cc?.trim(), ...o].filter(Boolean).join(", ");
}
const READ_REPLY_TO_TIMEOUT_MS = 6e3;
async function fetchMessageReplyTo(e, n) {
  const { setState } = getWindowState();
  let o;
  try {
    const s = await Promise.race([
      centralControlApi.readReplyTo(e, n.id),
      new Promise((r, a) => {
        o = setTimeout(() => a(new Error("it didn’t answer in time")), READ_REPLY_TO_TIMEOUT_MS);
      }),
    ]);
    return s
      ? (setState((r) => ({
          threads: r.threads.map((a) =>
            a.id === e
              ? {
                  ...a,
                  messages: a.messages.map((c) =>
                    c.id === n.id
                      ? {
                          ...c,
                          replyTo: s,
                        }
                      : c,
                  ),
                }
              : a,
          ),
        })),
        {
          replyTo: s,
        })
      : {
          why: "its mailbox no longer has that email where it was",
        };
  } catch (s) {
    return {
      why: getIpcErrorMessage(s, "no answer").replace(/[.\s]*$/, ""),
    };
  } finally {
    clearTimeout(o);
  }
}
function getOwnAddresses(e) {
  const { accounts } = getWindowState().getState();
  return {
    address: accounts.find((t) => t.id === e.accountId)?.email ?? "",
    own: accounts.map((t) => t.email),
  };
}
async function resolveReplyDestination(e, n, t) {
  const o = getOwnAddresses(e),
    s = inspectReplyDestination(n, e.messages, o);
  if (s.found !== "unknown") return s;
  const [r] = s.messages;
  if (s.messages.some((d) => d.id === t))
    return {
      found: "unchecked",
      message: r,
    };
  const a = await Promise.all(s.messages.map((d) => fetchMessageReplyTo(e.id, d))),
    c = a.find((d) => "why" in d);
  if (c)
    return {
      found: "unchecked",
      message: r,
      why: c.why,
    };
  const i = new Map(s.messages.map((d, l) => [d.id, a[l]])),
    u = e.messages.map((d) => {
      const l = i.get(d.id);
      return l && "replyTo" in l
        ? {
            ...d,
            replyTo: l.replyTo,
          }
        : d;
    }),
    f = inspectReplyDestination(n, u, o);
  return f.found === "unknown"
    ? {
        found: "unchecked",
        message: r,
      }
    : f;
}
function joinWithAnd(e) {
  return e.length > 1 ? `${e.slice(0, -1).join(", ")} and ${e.at(-1)}` : (e[0] ?? "");
}
async function checkSavedDraft(e, n) {
  const { getState, setState } = getWindowState(),
    s = getState().threads.find((f) => f.id === e),
    r = s?.draft;
  if (!s || !r)
    return {
      found: "as-is",
    };
  const a = await resolveReplyDestination(s, r, n);
  if (a.found === "fine")
    return {
      found: "as-is",
    };
  if (a.found === "unchecked")
    return {
      found: "unchecked",
      note: `Opened your saved draft. Couldn’t check where ${a.message.senderEmail} wants replies to go: check the To address before sending.`,
    };
  if (a.found === "which")
    return {
      found: "unchecked",
      note: `Opened your saved draft, to ${r.to}. More than one of its emails here asks for replies, at ${joinWithAnd(a.asks)}: check the To address before sending.`,
    };
  const c = a.found === "elsewhere" ? a.to : "",
    i =
      a.found === "elsewhere"
        ? `but that email asks replies to go to ${c}`
        : "a mail server’s report that an email bounced, which nobody reads",
    { compose } = getState();
  if (compose.open && compose.replyToThreadId === s.id)
    return {
      found: "unchecked",
      note: `Your saved draft goes to ${r.to}, ${i}. Change the To address before sending.`,
    };
  try {
    const f = await centralControlApi.saveDraft({
      threadId: s.id,
      accountId: r.accountId ?? s.accountId,
      replyToMessageId: a.found === "elsewhere" ? a.message.id : undefined,
      availabilityOfferId: r.availabilityOfferId,
      to: c,
      cc: r.cc,
      bcc: r.bcc,
      subject: r.subject,
      body: r.body,
      attachments: r.attachments,
      includeSignature: r.includeSignature,
    });
    setState((d) => ({
      threads: d.threads.map((l) => (l.id === f.id ? f : l)),
    }));
  } catch (f) {
    return {
      found: "unchecked",
      note: `Your saved draft goes to ${r.to}, ${i}, and the draft couldn’t be changed (${getIpcErrorMessage(f, "not saved")}). Change the To address before sending.`,
    };
  }
  return {
    found: "corrected",
    note:
      a.found === "elsewhere"
        ? `Your saved draft was addressed to ${r.to}, ${i}. It’s addressed there now.`
        : `Your saved draft was addressed to ${r.to}, ${i}. Add who it’s for.`,
  };
}
async function checkBeforeSending(e) {
  const n = getWindowState()
    .getState()
    .threads.find((o) => o.id === e.replyToThreadId);
  if (!n)
    return {
      found: "as-is",
    };
  const t = await resolveReplyDestination(n, e);
  switch (t.found) {
    case "fine":
      return {
        found: "as-is",
      };
    case "elsewhere":
      return {
        found: "readdressed",
        to: t.to,
        note: `${t.message.senderEmail} asks replies to go to ${t.to}, so the email is addressed there now. Check it and send again.`,
      };
    case "mail-server":
      return {
        found: "readdressed",
        to: "",
        note: "Nobody reads replies to a mail server’s report that an email bounced. Add who this is for.",
      };
    case "unchecked":
      return {
        found: "unchecked",
        note: `Couldn’t check where ${t.message.senderEmail} wants replies to go${t.why ? ` (${t.why})` : ""}. Send again to send it to ${e.to.trim()} anyway.`,
      };
    case "which":
      return {
        found: "unchecked",
        note: `More than one email here from ${e.to.trim()} asks for replies, at ${joinWithAnd(t.asks)}. Check the To address, or send again to send it to ${e.to.trim()} anyway.`,
      };
  }
}
async function openReply(e, n) {
  const { getState } = getWindowState(),
    o = getState().threads.find((m) => m.id === e);
  if (!o?.messages.length) return false;
  const s = o.messages.find((m) => m.id === n.messageId) ?? pickReplyTargetMessage(o.messages),
    r = /^re:/i.test(o.subject) ? o.subject : `Re: ${o.subject}`,
    a = n.body ?? "",
    c = o.draft,
    i = !!c?.body.trim() && c?.body !== a;
  if (!s || isMailerDaemonMessage(s)) {
    const m = i ? await checkSavedDraft(o.id) : null,
      M = getState().openCompose(
        {
          accountId: o.accountId,
          to: "",
          subject: r,
          body: a,
          replyToThreadId: o.id,
        },
        i
          ? {
              savedDraft: {
                note: m?.note,
              },
            }
          : undefined,
      );
    return (
      M &&
        getState().showUndoBanner(
          "Nobody reads replies to a mail server’s report that an email bounced. Add who this is for.",
        ),
      M
    );
  }
  const u = s,
    f = getOwnAddresses(o);
  let d = u.replyTo;
  if (!d && !isOwnMessage(u, f.address)) {
    const m = await fetchMessageReplyTo(o.id, u);
    "why" in m
      ? getState().showUndoBanner(
          `Couldn’t check where ${u.senderEmail} wants replies to go (${m.why}). Check the To address before sending.`,
        )
      : (d = m.replyTo);
  }
  const l = buildReplyRecipients(
      {
        ...u,
        replyTo: d,
      },
      f,
      !!n.all,
    ),
    h = {
      accountId: o.accountId,
      ...l,
      subject: r,
      body: a,
      replyToThreadId: o.id,
      replyToMessageId: u.id,
    };
  if (!i) return getState().openCompose(h);
  const Y = await checkSavedDraft(o.id, u.id),
    b = getState().threads.find((m) => m.id === o.id),
    y = b?.draft;
  if (!y) return getState().openCompose(h);
  const k = findReplyTargetMessage(y, b.messages, f),
    v = k?.id === u.id,
    C = y.replyToMessageId === u.id,
    S = !!n.all && v && !C;
  return getState().openCompose(h, {
    savedDraft: {
      cc: n.all && C ? mergeCcAddresses(y, l.cc) : undefined,
      replyToMessageId: k?.id,
      note: Y.note ?? (S ? REPLY_ALL_NO_TARGET_MESSAGE : v ? undefined : describeOpenedDraft(k, f)),
      action:
        v && !S
          ? undefined
          : {
              label: "Answer this one",
              run: () => applyReplyRecipientsToCompose(o.id, u.id, l),
            },
    },
  });
}
const REPLY_ALL_NO_TARGET_MESSAGE =
  "Opened your saved draft as it was saved. It doesn’t say which email it answers, so Reply All added no one.";
function describeOpenedDraft(e, n) {
  return e
    ? `Opened your saved draft, a reply to ${isOwnMessage(e, n.address) ? "your" : `${e.senderName || e.senderEmail}’s`} email of ${formatMonthDayTime(e.sentAt)}.`
    : "Opened your saved draft for this conversation";
}
function applyReplyRecipientsToCompose(e, n, t) {
  const { getState, setState } = getWindowState(),
    { compose } = getState();
  !compose.open ||
    compose.replyToThreadId !== e ||
    setState({
      compose: {
        ...compose,
        to: t.to,
        toTyped: undefined,
        cc: t.cc,
        showCcBcc: !!(t.cc || compose.bcc),
        replyToMessageId: n,
      },
    });
}
function greetedName(e, n) {
  const t = e.find((o) => o.id === n) ?? pickReplyTargetMessage(e);
  return t && !t.isMe ? t.senderName : "";
}
export { READ_REPLY_TO_TIMEOUT_MS as REPLY_TO_WAIT_MS, checkBeforeSending, checkSavedDraft, greetedName, openReply };
