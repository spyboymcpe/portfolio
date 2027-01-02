// Toasts, friendly error text, and the compact profile button with its modal.

export function errorText(e) {
  const code = String(e?.code || "");
  if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(code)) return "Wrong email or password.";
  if (code.includes("permission-denied")) return "You don't have access to do that.";
  if (/unavailable|network|deadline/.test(code)) return "Connection problem. Check your internet and try again.";
  if (code.includes("too-many-requests")) return "Too many tries. Please wait a while and try again.";
  return "Something went wrong: " + (code || e?.message || "unknown error");
}

// A button whose action is still running is disabled, so it cannot be tapped twice.
export const busy = (action, onError) => function (e) {
  const r = action.call(this, e);
  if (!r?.then) return r;
  this.disabled = true;
  this.setAttribute?.("aria-busy", "true");
  return r.catch(onError).finally(() => { this.disabled = false; this.removeAttribute?.("aria-busy"); });
};

// Only photos, and not huge ones, are accepted for upload.
export function checkImage(file) {
  if (!/^image\/(jpeg|png|webp|gif)$/.test(file?.type || "")) throw new Error("Choose a JPG, PNG, WebP or GIF photo.");
  if (file.size > 10 * 1024 * 1024) throw new Error("That photo is over 10 MB. Choose a smaller one.");
}

// A search box above a list of cards. Cards holding a form are never hidden.
export function searchBox(list, nav, label) {
  const box = make("input", { type: "search", placeholder: label, className: "pui-search", maxLength: 60 });
  box.setAttribute("aria-label", label);
  const none = make("p", { textContent: "Nothing matches your search.", hidden: true });
  const apply = () => {
    const q = box.value.trim().toLowerCase();
    const cards = [...list.querySelectorAll(":scope > .card:not(.spotlight):not(.empty)")].filter(c => !c.querySelector("input"));
    for (const c of cards) c.hidden = !!q && !c.textContent.toLowerCase().includes(q);
    none.hidden = !q || cards.some(c => !c.hidden);
    box.hidden = list.hidden;
    if (list.hidden) none.hidden = true;
  };
  list.before(box, none);
  box.addEventListener("input", apply);
  nav.addEventListener("click", apply);
  new MutationObserver(apply).observe(list, { childList: true, subtree: true });
  apply();
}

// Keeps what was typed until it is sent. Never use this for passwords, UPI IDs or contact details.
export function draft(key, inputs, store) {
  let saved = [];
  try { store ||= localStorage; saved = JSON.parse(store.getItem(key)) || []; } catch {}
  inputs.forEach((n, i) => {
    if (saved[i]) n.value = saved[i];
    n.addEventListener("input", () => { try { store.setItem(key, JSON.stringify(inputs.map(x => x.value))); } catch {} });
  });
  return () => { try { store.removeItem(key); } catch {} };
}

// The only profile fields other players may see. firestore.rules has the same list.
export const PUBLIC_FIELDS = ['tag', 'points', 'bio', 'photo', 'badge', 'vip', 'fx', 'frame', 'clan'];
export const publicProfile = u => Object.fromEntries(PUBLIC_FIELDS.filter(k => u[k] !== undefined).map(k => [k, u[k]]));

// The same message within 6 seconds is shown once.
const seen = new Map();
export function isRepeat(text, now = Date.now()) {
  const repeat = now - (seen.get(text) ?? -Infinity) < 6000;
  if (!repeat) seen.set(text, now);
  return repeat;
}

const make = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter(Boolean));
  return n;
};

// At most two toasts. Errors stay until closed; other messages leave after 5 seconds.
export function notify(text, kind = "info") {
  if (isRepeat(String(text))) return;
  const host = document.querySelector("dialog[open]") || document.body;
  let box = document.querySelector(".pui-notification-container");
  if (!box) box = make("div", { className: "pui-notification-container" });
  if (box.parentNode !== host) host.append(box);
  const toast = make("div", { className: "pui-toast " + kind });
  toast.setAttribute("role", kind === "error" ? "alert" : "status");
  const close = make("button", { type: "button", textContent: "\u00d7", onclick: () => toast.remove() });
  close.setAttribute("aria-label", "Dismiss");
  toast.append(make("span", { textContent: String(text) }), close);
  box.append(toast);
  while (box.children.length > 2) box.firstChild.remove();
  if (kind !== "error") setTimeout(() => toast.remove(), 5000);
}

// Level is worked out from points (100 points per level); there is no separate XP field.
export function levelOf(points) {
  const p = Math.max(0, Math.floor(Number(points) || 0));
  return { level: Math.floor(p / 100) + 1, into: p % 100 };
}

const okImg = u => /^(https:\/\/|data:image\/)/.test(u || "");

// Moves the profile card into a modal and puts a 42px avatar button in the header.
export function mountProfile(header, body) {
  const trigger = make("button", { type: "button", className: "pui-avatar-trigger" });
  trigger.setAttribute("aria-label", "Open profile");
  trigger.setAttribute("aria-haspopup", "dialog");
  const close = make("button", { type: "button", className: "pui-close", textContent: "\u00d7" });
  close.setAttribute("aria-label", "Close profile");
  const summary = make("div", { className: "pui-summary" });
  const panel = make("div", { className: "pui-profile-panel" }, close, summary, body);
  const dialog = make("dialog", { className: "pui-profile-modal-backdrop" }, panel);
  dialog.setAttribute("aria-label", "Profile");
  header.append(trigger);
  document.body.append(dialog);
  trigger.onclick = () => dialog.showModal();
  close.onclick = () => dialog.close();
  // A tap on the dialog itself, outside the panel, is a tap on the backdrop.
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });

  const picture = (me, size) => {
    const ring = make("div", { className: `pui-avatar ${size} ${me?.frame || ""}` });
    ring.append(okImg(me?.photo) ? make("img", { src: me.photo, alt: "" }) : make("span", { textContent: me?.tag?.[0]?.toUpperCase() || "?" }));
    return ring;
  };
  const stat = (label, value) => make("div", { className: "pui-stat" }, make("b", { textContent: value }), make("span", { textContent: label }));

  return {
    update(me) {
      trigger.replaceChildren(picture(me, "small"));
      if (!me) return summary.replaceChildren();
      const { level, into } = levelOf(me.points);
      const win = Number(me.winBalance ?? me.cashBalance ?? 0), dep = Number(me.depositBalance ?? 0);
      const bar = make("progress", { max: 100, value: into });
      bar.setAttribute("aria-label", "Progress to next level");
      const banner = make("div", { className: "pui-banner" });
      if (okImg(me.banner)) banner.append(make("img", { src: me.banner, alt: "" }));
      summary.replaceChildren(
        banner,
        picture(me, "large"),
        make("h2", { className: "pui-nameplate " + (me.fx || ""), textContent: me.tag }),
        make("p", { textContent: [me.badge, me.vip].filter(Boolean).join(" \u00b7 ") || "Free member" }),
        make("p", { textContent: `Level ${level} \u00b7 ${into}/100 points to the next level` }),
        bar,
        make("h3", { textContent: "Wallet" }),
        make("div", { className: "pui-stats" }, stat("Win", "\u20b9" + win), stat("Deposit", "\u20b9" + dep), stat("Points", me.points || 0)),
        make("h3", { textContent: "Stats" }),
        make("div", { className: "pui-stats" }, stat("Matches", me.matches || 0), stat("Wins", me.wins || 0), stat("Kills", me.kills || 0)),
        make("h3", { textContent: "Cosmetics" }),
        make("p", { textContent: `${me.owned?.length || 0} owned \u00b7 name effect: ${me.fx || "none"} \u00b7 frame: ${me.frame || "none"}` })
      );
    }
  };
}

if (typeof window !== "undefined") {
  window.addEventListener("unhandledrejection", e => notify(errorText(e.reason), "error"));
  window.addEventListener("offline", () => notify("You are offline. Changes may not be saved.", "error"));
  window.addEventListener("online", () => notify("You are back online."));
}

// Runs onIdle after this long without a tap or key press. Checked by clock, so sleep counts too.
export function idleAfter(ms, onIdle) {
  let last = Date.now();
  const check = () => { if (Date.now() - last >= ms) { last = Date.now(); onIdle(); return true; } return false; };
  for (const type of ["pointerdown", "keydown"]) document.addEventListener(type, () => { if (!check()) last = Date.now(); }, true);
  document.addEventListener("visibilitychange", check);
  setInterval(check, 30000);
}
