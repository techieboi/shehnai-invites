const TTL = 60 * 60 * 24 * 30;
const styles = { jharokha: "Jharokha", ivory: "Ivory", deepotsav: "Deepotsav", ayodhya: "Ayodhya Dham", shalimar: "Shalimar", shiv: "Shiv Vivah", resham: "Resham", makhmal: "Makhmal", sangamarmar: "Sangamarmar", nilambar: "Nilambar", kahani: "Kahani", garden: "Lotus Garden", royal: "Palace at Dusk" };
const recreationStyles = { deepotsav: styles.deepotsav, ayodhya: styles.ayodhya, ivory: styles.ivory, jharokha: styles.jharokha, shalimar: styles.shalimar };
const security = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "x-robots-tag": "noindex",
  "content-security-policy": "default-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self'; media-src blob:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
};

const escape = value => String(value ?? "").replace(/[&<>"']/g, character =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
const token = (size = 32) => BufferlessHex(crypto.getRandomValues(new Uint8Array(size)));
function BufferlessHex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}
async function digest(value) {
  return BufferlessHex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))));
}
function database(env, sql, ...values) {
  let index = 0;
  const statement = sql.replace(/\?/g, () => "$" + ++index);
  const parameters = values.map(value => value instanceof ArrayBuffer ? Buffer.from(value) : value);
  const execute = () => env.query(statement, parameters);
  return {
    run: execute,
    async all() { return { results: (await execute()).rows }; },
    async first(column) {
      const [row] = (await execute()).rows;
      return column ? row?.[column] : row;
    },
  };
}
const redirect = (location, cookie) => new Response(null, {
  status: 303,
  headers: { "location": location, "cache-control": "no-store", ...(cookie ? { "set-cookie": cookie } : {}) },
});
const cookie = (value, age) => `shehnai_session=${value}; Path=/; Max-Age=${age}; Secure; HttpOnly; SameSite=Lax`;
const routeWedding = id => `/studio/weddings/${id}`;
const error = (title, message, status = 400) => page(title, `<p>${escape(message)}</p><p><a href="/studio">Back to Studio</a></p>`, status);
const field = (label, name, value = "", settings = "") =>
  `<label>${label}<input name="${name}" value="${escape(value)}" ${settings}></label>`;
const button = label => `<button type="submit">${label}</button>`;

function page(title, body, status = 200, theme = "ivory", publicInvite = false, share = "") {
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escape(title)} | Shehnai Invites</title>${share}<link rel="stylesheet" href="/studio.css">
  <body class="${escape(theme)}"><header><a class="brand" href="/"><img src="/brand/shehnai-mark.png" alt="" width="34" height="34"> <span>Shehnai Invites</span></a>
  ${publicInvite ? "" : '<nav><a href="/invites">Designs</a><a href="/studio/logo">Monogram</a><a href="/studio">My weddings</a></nav>'}</header>
  <main${publicInvite ? ` class="invite-main invite-${escape(theme)}"` : ""}>${publicInvite ? "" : `<h1>${escape(title)}</h1>`}${body}</main></body></html>`, { status, headers: security });
}

function text(form, key, max) {
  return String(form.get(key) ?? "").trim().slice(0, max);
}

async function owner(request, env) {
  const value = /(?:^|;\s*)(?:shehnai_session|saath_session)=([a-f0-9]{64})(?:;|$)/.exec(request.headers.get("cookie") ?? "")?.[1];
  if (!value) return null;
  return database(env, "SELECT owner_id FROM sessions WHERE token_hash=? AND expires_at>?", await digest(value), Date.now()).first("owner_id");
}

async function openSession(env, ownerId) {
  const secret = token();
  await database(env, "INSERT INTO sessions VALUES (?, ?, ?)", await digest(secret), ownerId, Date.now() + TTL * 1000).run();
  return cookie(secret, TTL);
}

function accessPage() {
  return page("Your wedding studio", `<section><h2>Start a workspace</h2><p>Save your wedding details, send invitation links and collect guest responses.</p>
    <form method="post" action="/studio/register">${button("Create workspace")}</form></section>
    <section><h2>Open an existing workspace</h2><form method="post" action="/studio/login">
    ${field("Recovery code", "recovery", "", 'required type="password" autocomplete="off" maxlength="64"')}
    ${button("Sign in")}</form></section>`);
}

async function register(env) {
  const id = token(16);
  const recovery = token();
  const session = await openSessionForNewOwner(env, id, recovery);
  const output = page("Save your recovery code", `<section><p>Keep this code in your password manager. You’ll need it to sign in from another device.</p>
    <p class="code"><code>${recovery}</code></p><a class="button" href="/studio">Continue to my weddings</a></section>`);
  output.headers.append("set-cookie", session);
  return output;
}

async function openSessionForNewOwner(env, id, recovery) {
  const secret = token();
  await database(env, `WITH new_owner AS (INSERT INTO owners (id,recovery_hash) VALUES (?,?) RETURNING id)
    INSERT INTO sessions (token_hash,owner_id,expires_at) SELECT ?,id,? FROM new_owner`,
    id, await digest(recovery), await digest(secret), Date.now() + TTL * 1000).run();
  return cookie(secret, TTL);
}

async function dashboard(env, ownerId) {
  const { results } = await database(env, "SELECT id, couple FROM weddings WHERE owner_id=? ORDER BY sort_order DESC", ownerId).all();
  return page("My weddings", `<section><h2>Create a wedding</h2><form method="post" action="/studio/weddings">
    ${field("Couple’s names", "couple", "", 'required maxlength="100" placeholder="Aanya & Rohan"')}${button("Create wedding")}</form></section>
    <section><h2>Saved weddings</h2>${results.length ? `<ul>${results.map(row => `<li><a href="${routeWedding(row.id)}">${escape(row.couple)}</a></li>`).join("")}</ul>` : "<p>Your weddings will appear here.</p>"}</section>
    <form method="post" action="/studio/logout">${button("Sign out")}</form>`);
}

async function editPage(env, wedding, origin) {
  const { results } = await database(env, "SELECT * FROM invitations WHERE wedding_id=? ORDER BY sort_order DESC", wedding.id).all();
  const path = routeWedding(wedding.id);
  const events = JSON.parse(wedding.events);
  const photos = wedding.album_enabled ? (await database(env, "SELECT id FROM wedding_photos WHERE wedding_id=? ORDER BY sort_order DESC", wedding.id).all()).results : [];
  const eventLines = events.map(item => [item.name, item.when, item.where, item.dress ?? ""].join(" | ")).join("\n");
  const count = results.reduce((sum, row) => sum + (row.attending ?? 0), 0);
  return page(wedding.couple, `
    <section><h2>Invitation details</h2><form method="post" action="${path}">
      ${field("Couple’s names", "couple", wedding.couple, 'required maxlength="100"')}
      <label>Design<select name="style">${Object.entries(styles).map(([id, label]) => `<option value="${id}"${id === wedding.style ? " selected" : ""}>${label}</option>`).join("")}</select></label>
      ${field("Wedding date and time (India time)", "wedding_at", wedding.wedding_at, 'type="datetime-local" max="2099-12-31T23:59"')}
      <label class="choice"><input type="checkbox" name="album" value="1"${wedding.album_enabled ? " checked" : ""}> Let invited guests share photos</label>
      <label>Welcome message<textarea name="note" maxlength="700">${escape(wedding.note)}</textarea></label>
      <label>Events <small>One per line. Use event name | date and time | venue | dress code.</small><textarea name="events" rows="5" maxlength="3000" placeholder="Mehndi | 14 February, 5 pm | Courtyard">${escape(eventLines)}</textarea></label>
      ${button("Save invitation")}
    </form><p><a href="${path}/preview">Preview full invitation</a></p></section>
    <section><h2>Create a household link</h2><form method="post" action="${path}/guests">
      ${field("Household name", "household", "", 'required maxlength="100"')}
      ${field("Maximum guests", "max", 2, 'required type="number" min="1" max="30"')}
      ${events.length ? `<fieldset><legend>Invited events</legend>${events.map(event => `<label class="choice"><input type="checkbox" name="include" value="${event.id}" checked> ${escape(event.name)}</label>`).join("")}</fieldset>` : ""}
      ${button("Create invitation link")}</form></section>
    <section><h2>Guest responses</h2><p>${count} attending across ${results.length} household links. <a href="${path}/export">Download CSV</a></p>
    ${events.length ? `<ul>${events.map(event => `<li>${escape(event.name)}: ${results.reduce((sum, row) => sum + (JSON.parse(row.event_counts)[event.id] || 0), 0)} attending</li>`).join("")}</ul>` : ""}
    ${results.map(row => `<article><h3>${escape(row.household)}</h3><p>${row.response ? `${escape(row.response)} · ${row.attending} attending` : "Awaiting reply"}</p>
      ${row.guest_note ? `<p>Guest note: ${escape(row.guest_note)}</p>` : ""}
      <p><a href="/guest/${row.token}">Open invitation link</a> · <a href="https://wa.me/?text=${encodeURIComponent(origin + "/guest/" + row.token)}" rel="noreferrer">Share on WhatsApp</a></p><label>Share with this household<input value="${escape(origin)}/guest/${row.token}" readonly></label><form method="post" action="${path}/guests/${row.token}/revoke">${button("Revoke link")}</form></article>`).join("") || "<p>Households will appear here once you create a link.</p>"}</section>
    ${photos.length ? `<section><h2>Manage shared photos</h2><div class="album-gallery">${photos.map(photo => `<article>
      <img src="${path}/photos/${photo.id}" alt="Wedding guest photo" loading="lazy">
      <form method="post" action="${path}/photos/${photo.id}">${button("Remove")}</form></article>`).join("")}</div></section>` : ""}`, 200, wedding.style);
}

function formatEvents(raw, previous) {
  const used = new Set();
  return raw.split(/\r?\n/).filter(line => line.trim()).slice(0, 20).map(line => {
    const [name = "", when = "", where = "", dress = ""] = line.split("|").map(part => part.trim().slice(0, 150));
    const old = previous.find(event => event.name === name && !used.has(event.id));
    const id = old?.id ?? token(8);
    used.add(id);
    return { id, name, when, where, dress };
  }).filter(event => event.name);
}

function venueLink(venue) {
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(venue);
}

function calendar(wedding) {
  if (!wedding.wedding_at) return error("Date unavailable", "The couple hasn’t added a date yet.", 404);
  const stamp = date => date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const start = new Date(wedding.wedding_at + ":00+05:30");
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const ical = string => String(string).replaceAll("\\","\\\\").replace(/\r?\n/g,"\\n").replace(/[;,]/g, "\\$&");
  const first = JSON.parse(wedding.events)[0];
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Shehnai Invites//Wedding invitation//EN",
    "BEGIN:VEVENT", "UID:" + wedding.id + "@saath-weddings", "DTSTAMP:" + stamp(new Date()),
    "DTSTART:" + stamp(start), "DTEND:" + stamp(end), "SUMMARY:" + ical(wedding.couple + " — Wedding"),
    ...(first?.where ? ["LOCATION:" + ical(first.where)] : []), "END:VEVENT", "END:VCALENDAR"];
  return new Response(lines.join("\r\n") + "\r\n", {
    headers: { "content-type": "text/calendar; charset=utf-8", "content-disposition": 'attachment; filename="wedding.ics"', "cache-control":"no-store" },
  });
}

async function invitePage(env, wedding, invite, origin, previewDetails = "") {
  const allowed = invite ? new Set(JSON.parse(invite.visible_events)) : null;
  const events = JSON.parse(wedding.events).filter(event => !allowed || allowed.has(event.id));
  const guestPath = invite ? "/guest/" + invite.token : routeWedding(wedding.id) + "/preview";
  const showAlbum = Boolean(wedding.album_enabled && invite);
  const photos = showAlbum ? (await database(env, "SELECT id FROM wedding_photos WHERE wedding_id=? ORDER BY sort_order DESC", wedding.id).all()).results : [];
  const share = invite ? `<meta property="og:type" content="website"><meta property="og:title" content="${escape(wedding.couple)} | Wedding invitation">
    <meta property="og:description" content="Open your invitation to see the celebrations and RSVP.">
    <meta property="og:image" content="${escape(origin)}/shehnai-preview.jpg">
    <meta property="og:url" content="${escape(origin + guestPath)}">` : "";
  const formattedDate = wedding.wedding_at
    ? new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(wedding.wedding_at + ":00+05:30"))
    : "";
  const ayodhyaWalk = wedding.style === "ayodhya" ? `<a class="skip-walk" href="#events">Skip the walk and read the invitation</a>
    <section class="ayodhya-runway" id="walk" aria-label="A walk through the wedding">
      <div class="ayodhya-stage" data-ram-walk data-couple="${escape(wedding.couple)}" data-date="${escape(formattedDate)}" data-city="Ayodhya">
        <img class="ram-scene is-active" src="/wedding-sample/redesigned/avni-arjun-temple.webp" alt="" fetchpriority="high">
        <img class="ram-scene" src="/wedding-sample/redesigned/avni-arjun-mandapa.webp" alt="" loading="lazy">
        <img class="ram-scene" src="/wedding-sample/redesigned/avni-arjun-saryu.webp" alt="" loading="lazy">
        <div class="ram-vignette"></div><header class="ram-top"><a href="#walk" aria-label="Start invitation">SHEHNAI <i>✦</i> AYODHYA</a><span>${invite ? escape(invite.household) : "WEDDING INVITATION"}</span></header>
        <div class="ram-copy" aria-live="polite"><p class="eyebrow" data-ram-kicker>AN EVENING IN AYODHYA</p><h1 data-ram-title>${escape(wedding.couple)}</h1><p data-ram-subtitle>${escape(formattedDate)} · AYODHYA</p></div>
        <div class="ram-controls"><span data-ram-progress>ARRIVAL · 1 / 3</span><button type="button" data-ram-next>Walk toward the temple ↓</button><span class="ram-meter"><i></i></span></div>
      </div>
    </section>` : `<section class="invite-cover">
    <p class="eyebrow">${escape(occasions[wedding.occasion] ?? "Wedding")}</p><h1>${escape(wedding.couple)}</h1>
    <p>${escape(wedding.note || "We would love to celebrate with you.")}</p>
    ${formattedDate ? `<p>${escape(formattedDate)} IST</p><span class="countdown" data-countdown="${escape(wedding.wedding_at)}:00+05:30"></span>
    ${wedding.id ? `<a href="${guestPath}/calendar">Save the wedding date</a>` : ""}` : ""}
    </section>`;
  return page(wedding.couple, `${previewDetails ? '<div class="draft-banner"><strong>Invitation preview</strong><a href="#draft-details">Edit or save your invitation</a></div>' : ""}${ayodhyaWalk}${events.length ? `<section id="events" class="${wedding.style === "ayodhya" ? "ayodhya-events" : ""}"><h2>${wedding.style === "ayodhya" ? "The celebrations" : "The celebrations"}</h2>
      ${events.map(event => `<article><h3>${escape(event.name)}</h3><p>${escape(event.when)}<br>${escape(event.where)}</p>
      ${event.where ? `<a href="${venueLink(event.where)}" rel="noreferrer">Get directions</a>` : ""}${event.dress ? `<p>Dress code: ${escape(event.dress)}</p>` : ""}</article>`).join("")}</section>` : ""}
    ${invite ? `<section id="rsvp"><h2>RSVP for ${escape(invite.household)}</h2>
      ${invite.response ? `<p role="status">Saved response: ${escape(invite.response)} · ${invite.attending} attending.</p>` : ""}
      <form method="post" action="${guestPath}">
        <label>Response<select name="response"><option value="yes">Joyfully accepts</option><option value="no"${invite.attending === 0 ? " selected" : ""}>Regretfully declines</option></select></label>
        ${events.length ? `<fieldset><legend>Guests attending each event</legend>${events.map(event =>
          field(escape(event.name), "event_" + event.id, JSON.parse(invite.event_counts)[event.id] ?? 1,
            `type="number" min="0" max="${invite.max_guests}" required`)).join("")}</fieldset>` :
          field("Guests attending", "count", invite.attending || 1, `type="number" min="1" max="${invite.max_guests}" required`)}
        <label>Dietary preferences or a note <small>Optional. Only the couple can see this.</small><textarea name="guest_note" maxlength="500">${escape(invite.guest_note)}</textarea></label>
        ${button("Save my response")}</form></section>` : ""}
    ${showAlbum ? `<section id="album"><h2>Shared wedding album</h2>
      <p>Anyone with an active invitation link can see photos. Please share only photos you have permission to upload.</p>
      <form id="album-upload" action="${guestPath}/photos" method="post" enctype="multipart/form-data">
        <label>Add up to five photos<input type="file" accept="image/*" multiple required></label>${button("Add photos")}</form>
      <p id="upload-status" role="status" aria-live="polite"></p>
      <div class="album-gallery" id="album-gallery">${photos.map(photo =>
        `<img src="${guestPath}/photos/${photo.id}" alt="Wedding guest photo" loading="lazy">`).join("")}</div></section>` : ""}
    ${invite ? `<nav class="invite-tabs" aria-label="Invitation sections">${events.length ? '<a href="#events">Celebrations</a>' : ""}
      <a href="#rsvp">RSVP</a>${showAlbum ? '<a href="#album">Album</a>' : ""}</nav>` : ""}
    ${previewDetails}<script defer src="/studio-invite.js"></script>`, 200, wedding.style, true, share);
}

function csvCell(value) {
  const string = String(value ?? "");
  const safe = /^\s*[=+@-]|^[\t\r\n]/.test(string) ? "'" + string : string;
  return '"' + safe.replaceAll('"', '""') + '"';
}

async function exported(env, wedding) {
  const { results } = await database(env, "SELECT household, max_guests, response, attending, responded_at, event_counts, guest_note FROM invitations WHERE wedding_id=? ORDER BY sort_order", wedding.id).all();
  const events = JSON.parse(wedding.events);
  const rows = [["Household", "Guest limit", "Response", "Attending", "Responded at", "Guest note", ...events.map(event => event.name)], ...results.map(row =>
    [row.household, row.max_guests, row.response, row.attending, row.responded_at, row.guest_note ?? "", ...events.map(event => JSON.parse(row.event_counts)[event.id] ?? "")])];
  return new Response("\uFEFF" + rows.map(row => row.map(csvCell).join(",")).join("\r\n"), {
    headers: { "content-type":"text/csv; charset=utf-8", "content-disposition":'attachment; filename="shehnai-rsvps.csv"', "cache-control":"no-store" },
  });
}

function logoTool(form) {
  const letters = form && Array.from(text(form, "initials", 24)).slice(0, 5).join("");
  if (letters) {
    return new Response(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 540"><rect width="540" height="540" fill="#f9f4ef"/><circle cx="270" cy="270" r="230" fill="none" stroke="#aa8463" stroke-width="2"/><circle cx="270" cy="270" r="214" fill="none" stroke="#aa8463"/><text x="270" y="295" fill="#8e1838" text-anchor="middle" font-size="82" font-family="Georgia,serif">${escape(letters)}</text></svg>`, {
      headers: { ...security, "content-type": "image/svg+xml", "content-disposition": 'attachment; filename="shehnai-monogram.svg"' },
    });
  }
  return page("Wedding monogram", `<section><form method="post" action="/studio/logo">${field("Initials", "initials", "", 'required placeholder="A & R" maxlength="10"')}${button("Download monogram")}</form></section>`);
}

async function photoResponse(env, weddingId, photoId) {
  const content = await database(env, "SELECT content FROM wedding_photos WHERE id=? AND wedding_id=?", photoId, weddingId).first("content");
  if (!content) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(content), { headers: {
    "content-type": "image/jpeg", "cache-control": "private, no-store", "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer", "x-robots-tag":"noindex",
  } });
}

async function uploadPhoto(request, env, wedding, guestPath) {
  const failure = (error, status) => Response.json({ error }, { status });
  if (request.headers.get("content-type") !== "image/jpeg") return failure("Use the invitation’s photo uploader.", 415);
  const reader = request.body?.getReader();
  if (!reader) return failure("Choose a photo.", 400);
  const buffer = new Uint8Array(400000);
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    if (size + value.length > buffer.length) {
      await reader.cancel();
      return failure("The resized photo is too large.", 413);
    }
    buffer.set(value, size);
    size += value.length;
  }
  if (size < 5 || buffer[0] !== 255 || buffer[1] !== 216 || buffer[size-2] !== 255 || buffer[size-1] !== 217) {
    return failure("The upload is not a supported JPEG.", 400);
  }
  const id = token(16);
  const result = await database(env, `WITH slot AS (
    UPDATE weddings SET photo_count=photo_count+1 WHERE id=? AND album_enabled=1 AND photo_count<40 RETURNING id
  ) INSERT INTO wedding_photos (id,wedding_id,content) SELECT ?,id,? FROM slot`,
    wedding.id, id, buffer.slice(0, size).buffer).run();
  if (!result.rowCount) return failure("This album is full or closed.", 409);
  return Response.json({ url: guestPath + "/photos/" + id }, { status: 201 });
}

const occasions = { wedding: "Wedding", roka: "Roka", save: "Save the date", engagement: "Engagement" };
const designImages = {
  ivory: "/snapshot-media/2905fe31d9d7-1jv4g3o.webp",
  jharokha: "/snapshot-media/dda8d13a7110-1hnenxp.webp",
  deepotsav: "/snapshot-media/6d238df28417-1r5m2yd.webp",
  ayodhya: "/wedding-sample/redesigned/avni-arjun-temple.webp",
  shalimar: "/snapshot-media/70cc04a3d506-walk-shalimar-poster.jpg",
  shiv: "/snapshot-media/1f3f43b4992b-walk-shiv-vivah-poster-v3.jpg",
  resham: "/snapshot-media/d163e2679c91-llglrg.webp",
  makhmal: "/snapshot-media/e604d03ace5d-1ak9qbp.webp",
  sangamarmar: "/snapshot-media/c332690093e0-10xz55g.webp",
  nilambar: "/snapshot-media/840509d98055-1qdzc0m.webp",
  kahani: "/snapshot-media/3a41687ccf0a-1miydwn.webp",
  garden: "/snapshot-media/c5560cdbe78c-gxwvqk.webp",
  royal: "/snapshot-media/e242030500b9-walk-haveli-poster.jpg",
};

function exampleEvents(date, occasion) {
  const day = new Date(date + "T12:00:00Z");
  const format = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "UTC" });
  const offsets = occasion === "wedding" ? [["Mehndi", -2, "Colourful festive wear"], ["Sangeet", -1, "Festive evening wear"], ["Wedding ceremony", 0, "Traditional attire"]] :
    [[occasions[occasion], 0, ""]];
  return offsets.map(([name, offset, dress]) => {
    const event = new Date(day);
    event.setUTCDate(event.getUTCDate() + offset);
    return [name, format.format(event), "", dress].join(" | ");
  }).join("\n");
}

function readDraft(form, defaults = true) {
  const bride = text(form, "bride", 48);
  const groom = text(form, "groom", 48);
  const date = text(form, "date", 10);
  const time = text(form, "time", 5) || "17:30";
  const occasion = text(form, "occasion", 16);
  const style = text(form, "style", 16);
  if (!bride || !groom || !/^20\d\d-\d\d-\d\d$/.test(date) ||
    !/^\d\d:\d\d$/.test(time) || !Number.isFinite(Date.parse(`${date}T${time}:00+05:30`)) ||
    !Object.hasOwn(occasions, occasion) || !Object.hasOwn(styles, style)) return null;
  return {
    bride, groom, date, time, occasion, style,
    couple: bride + " & " + groom,
    note: text(form, "note", 700),
    events: form.has("events") ? text(form, "events", 3000) : defaults ? exampleEvents(date, occasion) : "",
  };
}

function occasionOptions(selected) {
  return Object.entries(occasions).map(([id, label]) =>
    `<label class="choice"><input type="radio" name="occasion" value="${id}"${id === selected ? " checked" : ""}> ${label}</label>`).join("");
}

function requestedStyle(url, fallback) {
  const design = url.searchParams.get("design");
  const mapped = ({ ayodhya:"deepotsav", "walk-ram-mandir":"ayodhya", "walk-shalimar":"shalimar", "walk-shiv-vivah":"shiv", kamal:"garden", "walk-haveli":"royal" })[design] ?? design;
  return Object.hasOwn(styles, mapped) ? mapped : fallback;
}
function designOptions(selected) {
  return Object.entries(recreationStyles).map(([id, label]) =>
    `<label class="design-card"><input type="radio" name="style" value="${id}"${id === selected ? " checked" : ""}>
      <img src="${designImages[id]}" alt="" loading="lazy" width="180" height="210">
      <span>${escape(label)}</span></label>`).join("");
}

function startPage(draft = {}) {
  return page("Make your wedding website", `<form class="start-form" method="post" action="/wedding/start">
    <section><h2>What’s the occasion?</h2><div class="occasion-row">${occasionOptions(draft.occasion ?? "wedding")}</div></section>
    <section><h2>Your names</h2><div class="name-fields">
      ${field("Bride", "bride", draft.bride, 'required maxlength="48" autocomplete="given-name"')}
      ${field("Groom", "groom", draft.groom, 'required maxlength="48" autocomplete="off"')}</div></section>
    <section><h2>When is it?</h2><p>A rough date is fine. You can adjust the events in the preview.</p>
      ${field("Date", "date", draft.date, 'required type="date" min="2000-01-01" max="2099-12-31"')}</section>
    <section><h2>Choose your design</h2><div class="design-choices">${designOptions(draft.style ?? "jharokha")}</div></section>
    ${button("Preview our wedding website")}<p>No sign-up needed to preview.</p></form>`);
}

function draftInputs(draft) {
  return ["bride","groom","date","time","occasion","style"].map(key =>
    `<input type="hidden" name="${key}" value="${escape(draft[key])}">`).join("");
}

async function draftPreview(env, draft, signedIn) {
  const namesAndDate = draftInputs(draft);
  const details = `<section id="draft-details"><h2>Make it yours</h2>
    <form method="post" action="/wedding/start">
      <div class="name-fields">${field("Bride", "bride", draft.bride, 'required maxlength="48"')}
      ${field("Groom", "groom", draft.groom, 'required maxlength="48"')}</div>
      <div class="occasion-row">${occasionOptions(draft.occasion)}</div>
      <div class="name-fields">${field("Date", "date", draft.date, 'required type="date"')}
      ${field("Time (IST)", "time", draft.time, 'required type="time"')}</div>
      <label>Design<select name="style">${Object.entries(styles).map(([id, label]) => `<option value="${id}"${id === draft.style ? " selected" : ""}>${label}</option>`).join("")}</select></label>
      <label>Welcome message<textarea name="note" maxlength="700">${escape(draft.note)}</textarea></label>
      <label>Events <small>One per line: event | date and time | venue | dress code</small>
      <textarea name="events" rows="5" maxlength="3000">${escape(draft.events)}</textarea></label>
      ${button("Update preview")}
    </form></section>
    <section><h2>Save and get a shareable link</h2><p>Save your preview to create household links and manage RSVPs.</p>
      <form method="post" action="/wedding/save">${namesAndDate}
      <textarea hidden name="note">${escape(draft.note)}</textarea><textarea hidden name="events">${escape(draft.events)}</textarea>
      ${signedIn ? "" : field("Recovery code, if you already have a workspace", "recovery", "", 'type="password" maxlength="64" autocomplete="off"')}
      ${button(signedIn ? "Save this invitation" : "Save to a workspace")}</form>
    </section>`;
  return invitePage(env, {
    id: "", couple: draft.couple, style: draft.style, note: draft.note, occasion: draft.occasion,
    wedding_at: draft.date + "T" + draft.time, events: JSON.stringify(formatEvents(draft.events, [])),
  }, null, null, details);
}

async function saveDraft(request, env, draft, form) {
  let ownerId = await owner(request, env);
  const supplied = text(form, "recovery", 64).toLowerCase();
  let session;
  if (!ownerId && supplied) {
    if (/^[0-9a-f]{64}$/.test(supplied)) ownerId = await database(env, "SELECT id FROM owners WHERE recovery_hash=?", await digest(supplied)).first("id");
    if (!ownerId) return error("Check your recovery code", "Go back to your preview and try again.", 401);
    session = await openSession(env, ownerId);
  }
  const id = token(16);
  const events = JSON.stringify(formatEvents(draft.events, []));
  const weddingAt = draft.date + "T" + draft.time;
  if (!ownerId) {
    const newOwner = token(16);
    const recovery = token();
    const secret = token();
    await database(env, `WITH new_owner AS (INSERT INTO owners (id,recovery_hash) VALUES (?,?) RETURNING id),
      new_session AS (INSERT INTO sessions (token_hash,owner_id,expires_at) SELECT ?,id,? FROM new_owner)
      INSERT INTO weddings (id,owner_id,couple,style,note,events,wedding_at,occasion)
      SELECT ?,id,?,?,?,?,?,? FROM new_owner`,
      newOwner, await digest(recovery), await digest(secret), Date.now() + TTL*1000,
      id, draft.couple, draft.style, draft.note, events, weddingAt, draft.occasion).run();
    const result = page("Your invitation is saved", `<section><p>Keep this recovery code somewhere safe. It lets you open your workspace on another device.</p>
      <p class="code"><code>${recovery}</code></p><a class="button" href="${routeWedding(id)}">Manage this invitation</a></section>`);
    result.headers.set("set-cookie", cookie(secret, TTL));
    return result;
  }
  await database(env, "INSERT INTO weddings (id,owner_id,couple,style,note,events,wedding_at,occasion) VALUES (?,?,?,?,?,?,?,?)",
    id, ownerId, draft.couple, draft.style, draft.note, events, weddingAt, draft.occasion).run();
  return redirect(routeWedding(id), session);
}

async function handle(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method === "HEAD" ? "GET" : request.method;
  const rawPhoto = /^\/guest\/[a-f0-9]{48}\/photos$/.test(path);
  let form;
  if (method === "POST" && rawPhoto && request.headers.get("origin") !== url.origin) return new Response(null, { status: 403 });
  if (method === "POST" && !rawPhoto && !path.startsWith("/api/")) {
    if (request.headers.get("origin") !== url.origin) return error("Request blocked", "Please open this form from the website.", 403);
    if (Number(request.headers.get("content-length")) > 16000) return error("Form too large", "Please shorten the text.", 413);
    if (!(request.headers.get("content-type") ?? "").startsWith("application/x-www-form-urlencoded")) {
      return error("Invalid form", "Open the page again and resubmit the form.", 415);
    }
    const values = await request.text();
    if (values.length > 16000) return error("Form too large", "Please shorten the text.", 413);
    form = new URLSearchParams(values);
  }
  if (!["GET", "POST"].includes(method)) return new Response(null, { status: 405 });
  if (["/api/events", "/api/wedding/beacon"].includes(path)) return new Response(null, { status: 204 });
  if (path.startsWith("/api/")) return Response.json({ error: "This service is unavailable on the rebuilt site." }, { status: 503 });
  if (path === "/wedding/plans" || path === "/studio/checkout") {
    let checkout;
    if (env.PAYMENT_URL) {
      const candidate = URL.parse(env.PAYMENT_URL);
      const hosts = ["buy.stripe.com", "rzp.io", "rzp.link", "pages.razorpay.com"];
      if (candidate?.protocol === "https:" && !candidate.username && !candidate.password && hosts.includes(candidate.hostname)) {
        checkout = candidate.href;
      }
    }
    return page("Plans and payment", `<section><p>Ask the studio about pricing for your wedding invitation, then use the payment link provided with your quote.</p>
      <p><a href="/pricing">See pricing</a> · <a href="/contact">Contact the studio</a></p>
      ${checkout ? `<p><a class="button" href="${escape(checkout)}" rel="noreferrer">Open secure checkout</a></p>` : ""}</section>`);
  }
  if (path === "/wedding/start") {
    if (!form) return startPage({ style: requestedStyle(url, "jharokha") });
    const draft = readDraft(form);
    return draft ? draftPreview(env, draft, Boolean(await owner(request, env))) :
      error("Check your invitation details", "Go back and choose an occasion, a date, a design and both names.");
  }
  if (path === "/wedding/save" && form) {
    const draft = readDraft(form, false);
    return draft ? saveDraft(request, env, draft, form) : error("Invalid preview", "Start with a new preview.");
  }
  if (path === "/studio/logo" || path === "/logo/make") return logoTool(form);
  if (path === "/video" || path === "/video/make" || path === "/studio/video") {
    return page("Make a video invitation", `<section><form id="video-form">
      <h2>What’s the occasion?</h2><div class="occasion-row">${occasionOptions("wedding")}</div>
      <h2>Choose your design</h2><div class="design-choices">${designOptions(requestedStyle(url, "ivory"))}</div>
      <h2>Your names</h2><div class="name-fields">${field("Bride", "bride", "", 'maxlength="48" required')}
      ${field("Groom", "groom", "", 'maxlength="48" required')}</div>
      ${field("Date", "date", "", 'type="date" required')}
      ${field("Venue (optional)", "venue", "", 'maxlength="90"')}
      ${button("Preview our video")}</form><p id="video-status" role="status" aria-live="polite"></p>
      <video id="video-preview" controls playsinline hidden></video><p><a class="button" id="video-download" hidden>Download video</a></p>
      <noscript><p>Enable JavaScript to create a video in your browser.</p></noscript>
      <script src="/studio-video.js" defer></script></section>
      <p><a href="/invites/video">Browse the studio collection</a> · <a href="/contact">Ask about a custom film</a></p>`);
  }

  const guest = /^\/guest\/([a-f0-9]{48})(?:\/(calendar|photos)(?:\/([a-f0-9]{32}))?)?$/.exec(path);
  if (guest) {
    const invitation = await database(env, "SELECT * FROM invitations WHERE token=?", guest[1]).first();
    if (!invitation) return error("Invitation unavailable", "Ask the couple for a current invitation link.", 404);
    const wedding = await database(env, "SELECT * FROM weddings WHERE id=?", invitation.wedding_id).first();
    if (!wedding) return error("Invitation unavailable", "Ask the couple for a current invitation link.", 404);
    const [, guestToken, feature, photoId] = guest;
    const guestPath = "/guest/" + guestToken;
    if (feature === "calendar" && !photoId && method === "GET") {
      const allowedIds = new Set(JSON.parse(invitation.visible_events));
      return calendar({ ...wedding, events: JSON.stringify(JSON.parse(wedding.events).filter(event => allowedIds.has(event.id))) });
    }
    if (feature === "photos" && wedding.album_enabled) {
      if (method === "GET" && photoId) return photoResponse(env, wedding.id, photoId);
      if (method === "POST" && !photoId) return uploadPhoto(request, env, wedding, guestPath);
    }
    if (feature) return new Response(null, { status: 404 });
    if (!form) return invitePage(env, wedding, invitation, url.origin);
    const answer = form.get("response");
    const allowed = new Set(JSON.parse(invitation.visible_events));
    const events = JSON.parse(wedding.events).filter(event => allowed.has(event.id));
    const counts = Object.fromEntries(events.map(event => [event.id, answer === "no" ? 0 : Number(form.get("event_" + event.id))]));
    const count = answer === "no" ? 0 : events.length ? Math.max(...Object.values(counts)) : Number(form.get("count"));
    const validCount = value => Number.isInteger(value) && value >= 0 && value <= invitation.max_guests;
    if (!["yes", "no"].includes(answer) || !Object.values(counts).every(validCount) ||
        (answer === "yes" && (!validCount(count) || count < 1))) {
      return error("Check your response", "Enter how many guests will attend each event, or decline the invitation.");
    }
    await database(env, "UPDATE invitations SET response=?, attending=?, responded_at=?, event_counts=?, guest_note=? WHERE token=?",
      answer === "yes" ? "Accepted" : "Declined", count, new Date().toISOString(), JSON.stringify(counts), text(form, "guest_note", 500), guest[1]).run();
    return redirect(path);
  }

  if (["/signin", "/account", "/create", "/wedding", "/wedding/edit", "/wedding/guests", "/wedding/cards"].includes(path)) return redirect("/studio");
  if (!path.startsWith("/studio")) return new Response(null, { status: 404 });
  if (path === "/studio/register" && form) return register(env);
  if (path === "/studio/login" && form) {
    const code = text(form, "recovery", 64).toLowerCase();
    const id = /^[a-f0-9]{64}$/.test(code) && await database(env, "SELECT id FROM owners WHERE recovery_hash=?", await digest(code)).first("id");
    return id ? redirect("/studio", await openSession(env, id)) : error("Sign-in failed", "Check your recovery code and try again.", 401);
  }

  const ownerId = await owner(request, env);
  if (path === "/studio") return ownerId ? dashboard(env, ownerId) : accessPage();
  if (!ownerId) return redirect("/studio");
  if (path === "/studio/logout" && form) {
    const secret = /(?:^|;\s*)(?:shehnai_session|saath_session)=([a-f0-9]{64})/.exec(request.headers.get("cookie"))[1];
    await database(env, "DELETE FROM sessions WHERE token_hash=?", await digest(secret)).run();
    return redirect("/studio", cookie("", 0));
  }
  if (path === "/studio/weddings" && form) {
    const id = token(16);
    const couple = text(form, "couple", 100);
    if (!couple) return error("Names are required", "Enter the couple’s names to create an invitation.");
    await database(env, "INSERT INTO weddings (id,owner_id,couple,style) VALUES (?, ?, ?, 'ivory')", id, ownerId, couple).run();
    return redirect(routeWedding(id));
  }

  const match = /^\/studio\/weddings\/([a-f0-9]{32})(?:\/(.+))?$/.exec(path);
  if (!match) return error("Page unavailable", "Open your wedding from My weddings.", 404);
  const [, id, action] = match;
  const wedding = await database(env, "SELECT * FROM weddings WHERE id=? AND owner_id=?", id, ownerId).first();
  if (!wedding) return error("Wedding unavailable", "Open a wedding from this workspace.", 404);
  if (!form) {
    if (!action) return editPage(env, wedding, url.origin);
    if (action === "preview") return invitePage(env, wedding, null, url.origin);
    if (action === "preview/calendar") return calendar(wedding);
    if (/^photos\/[a-f0-9]{32}$/.test(action ?? "")) return photoResponse(env, wedding.id, action.split("/")[1]);
    if (action === "export") return exported(env, wedding);
  }
  if (!action && form) {
    const couple = text(form, "couple", 100);
    const style = text(form, "style", 16);
    if (!couple || !Object.hasOwn(styles, style)) return error("Check invitation details", "Enter the names and select a design.");
    const events = formatEvents(text(form, "events", 3000), JSON.parse(wedding.events));
    const weddingAt = text(form, "wedding_at", 16);
    if (weddingAt && (!/^20[0-9]{2}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}$/.test(weddingAt) ||
        !Number.isFinite(Date.parse(weddingAt + ":00+05:30")))) return error("Check the wedding date", "Enter a valid date and time.");
    await database(env, "UPDATE weddings SET couple=?, style=?, note=?, events=?, wedding_at=?, album_enabled=? WHERE id=? AND owner_id=?",
      couple, style, text(form, "note", 700), JSON.stringify(events), weddingAt, form.get("album") === "1" ? 1 : 0, id, ownerId).run();
    return redirect(routeWedding(id));
  }
  if (form && action === "guests") {
    const name = text(form, "household", 100);
    const max = Number(form.get("max"));
    if (!name || !Number.isInteger(max) || max < 1 || max > 30) return error("Check household details", "Enter a name and a valid household size.");
    const selected = new Set(form.getAll("include"));
    const events = JSON.parse(wedding.events);
    const visible = events.map(event => event.id).filter(event => selected.has(event));
    if (events.length && !visible.length) return error("Select invited events", "Choose at least one event before creating the link.");
    await database(env, "INSERT INTO invitations (token,wedding_id,household,max_guests,visible_events) VALUES (?,?,?,?,?)",
      token(24), id, name, max, JSON.stringify(visible)).run();
    return redirect(routeWedding(id));
  }
  const photo = /^photos\/([a-f0-9]{32})$/.exec(action ?? "");
  if (form && photo) {
    await database(env, `WITH removed AS (DELETE FROM wedding_photos WHERE id=? AND wedding_id=? RETURNING wedding_id)
      UPDATE weddings SET photo_count=photo_count-1 WHERE id IN (SELECT wedding_id FROM removed)`, photo[1], wedding.id).run();
    return redirect(routeWedding(wedding.id));
  }
  const revoke = /^guests\/([a-f0-9]{48})\/revoke$/.exec(action ?? "");
  if (form && revoke) {
    await database(env, "DELETE FROM invitations WHERE token=? AND wedding_id=?", revoke[1], id).run();
    return redirect(routeWedding(id));
  }
  return error("Page unavailable", "Open your wedding from My weddings.", 404);
}

export default {
  async fetch(request, env) {
    try {
      const response = await handle(request, env);
      return request.method === "HEAD" ? new Response(null, { status: response.status, headers: response.headers }) : response;
    } catch (exception) {
      console.error(exception.message);
      return error("The studio is temporarily unavailable", "Please try again in a moment.", 503);
    }
  },
};
