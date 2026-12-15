// Wizards Chess — Sign Up and Log In.
// Everything that talks to a server lives in Auth below. Accounts aren't live yet, so each
// function just answers "not available yet". When there's a server, fill in the TODOs;
// the pages already validate input and show errors, so nothing else has to change.

const Auth = (() => {
  const NOT_YET = { ok: false, error: "Accounts aren't live yet — they're coming with online play." };

  // TODO(online): POST /api/auth/login { login, password, remember } -> { ok, user } or { ok:false, error }
  async function login({ login, password, remember }) { return NOT_YET; }

  // TODO(online): POST /api/auth/signup { email, password, username, level } -> { ok, user }
  async function signup({ email, password, username, level }) { return NOT_YET; }

  // TODO(online): GET /api/auth/username-available?name=... -> { available }
  async function usernameAvailable(name) { return { available: true }; }

  // TODO(online): POST /api/auth/forgot { email }
  async function forgotPassword(email) { return NOT_YET; }

  // TODO(online): send the browser to the provider's sign-in page, e.g.
  //   location.href = `/api/auth/oauth/${provider}?mode=${mode}`
  // (Google: "Sign in with Google" / OAuth client ID; Apple: Sign in with Apple; Facebook: Facebook Login.)
  async function social(provider, mode) { return NOT_YET; }

  return { login, signup, usernameAvailable, forgotPassword, social };
})();

(() => {
  const $ = (s) => document.querySelector(s);
  const page = document.body.dataset.page;

  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 3200);
  }
  function err(id, msg) { const e = $(id); e.textContent = msg || ""; e.classList.toggle("hidden", !msg); }
  function busy(form, on) { const b = form.querySelector(".big-btn"); b.disabled = on; b.classList.toggle("loading", on); }

  // show / hide password
  const EYE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 5C6.5 5 2.5 9.5 1 12c1.5 2.5 5.5 7 11 7s9.5-4.5 11-7c-1.5-2.5-5.5-7-11-7z"/><circle cx="12" cy="12" r="3.6" fill="#1b1820"/></svg>';
  const EYE_OFF = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 5C6.5 5 2.5 9.5 1 12c1.5 2.5 5.5 7 11 7s9.5-4.5 11-7c-1.5-2.5-5.5-7-11-7z" opacity=".55"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  document.querySelectorAll("[data-peek]").forEach((b) => {
    b.innerHTML = EYE;
    b.addEventListener("click", () => {
      const inp = document.getElementById(b.dataset.peek);
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      b.innerHTML = show ? EYE_OFF : EYE;
      b.title = show ? "Hide password" : "Show password";
    });
  });

  // Google / Apple / Facebook
  document.querySelectorAll("[data-provider]").forEach((b) => b.addEventListener("click", async () => {
    const name = { google: "Google", apple: "Apple", facebook: "Facebook" }[b.dataset.provider];
    const r = await Auth.social(b.dataset.provider, page);
    if (!r.ok) toast(`${name} sign-in — coming soon with online play`);
  }));

  const emailOk = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);

  // ------------------------------------------------------------------ log in
  if (page === "login") {
    $("#login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const login = $("#l-user").value.trim(), password = $("#l-pass").value;
      if (!login) return err("#l-err", "Enter your username or email.");
      if (!password) return err("#l-err", "Enter your password.");
      err("#l-err");
      busy(e.target, true);
      const r = await Auth.login({ login, password, remember: $("#l-remember").checked });
      busy(e.target, false);
      if (!r.ok) err("#l-err", r.error);
    });
    $("#forgot").addEventListener("click", async (e) => {
      e.preventDefault();
      const v = $("#l-user").value.trim();
      if (!emailOk(v)) return err("#l-err", "Type your email above first, then press Forgot Password.");
      const r = await Auth.forgotPassword(v);
      err("#l-err", r.ok ? "" : r.error);
    });
  }

  // ------------------------------------------------------------------ sign up (3 steps)
  if (page === "signup") {
    const data = { level: null, email: "", password: "", username: "" };
    function go(n) {
      document.querySelectorAll(".step").forEach((s) => s.classList.toggle("hidden", +s.dataset.step !== n));
      document.querySelectorAll("#steps i").forEach((d, i) => d.classList.toggle("on", i < n));
      document.querySelector(`.step[data-step="${n}"] input`)?.focus();
      if (n === 3) suggestNames();
    }
    document.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", () => go(+b.dataset.back)));

    // step 1
    $("#levels").addEventListener("click", (e) => {
      const b = e.target.closest("[data-level]");
      if (!b) return;
      data.level = b.dataset.level;
      document.querySelectorAll("[data-level]").forEach((x) => x.classList.toggle("active", x === b));
      $("#to-2").disabled = false;
    });
    $("#to-2").addEventListener("click", () => go(2));

    // step 2
    function strength(p) {
      let s = 0;
      if (p.length >= 8) s++;
      if (p.length >= 12) s++;
      if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
      if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
      return p ? Math.max(1, s) : 0;
    }
    $("#s-pass").addEventListener("input", (e) => {
      const s = strength(e.target.value);
      $("#strength").dataset.s = s;
      $("#strength span").textContent = ["", "Weak", "Okay", "Good", "Strong"][s];
    });
    $("#s2-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const email = $("#s-email").value.trim(), password = $("#s-pass").value;
      if (!emailOk(email)) return err("#s2-err", "Enter a valid email address.");
      if (password.length < 8) return err("#s2-err", "Your password needs at least 8 characters.");
      if (password.toLowerCase() === email.toLowerCase()) return err("#s2-err", "Your password can't be the same as your email.");
      err("#s2-err");
      Object.assign(data, { email, password });
      go(3);
    });

    // step 3
    const PARTS = [["Arcane", "Mystic", "Ember", "Frost", "Shadow", "Storm", "Rune", "Star"], ["Knight", "Rook", "Bishop", "Wizard", "Mage", "Pawn", "Sage", "Seer"]];
    function suggestNames() {
      const base = (data.email.split("@")[0] || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 14);
      const pick = (a) => a[Math.floor(Math.random() * a.length)];
      const names = [base && base.length >= 3 ? base + Math.floor(Math.random() * 90 + 10) : null,
        pick(PARTS[0]) + pick(PARTS[1]), pick(PARTS[0]) + "_" + pick(PARTS[1]) + Math.floor(Math.random() * 99)].filter(Boolean);
      $("#suggest").innerHTML = "Ideas: " + names.map((n) => `<button type="button">${n}</button>`).join("");
    }
    $("#suggest").addEventListener("click", (e) => { if (e.target.tagName === "BUTTON") { $("#s-user").value = e.target.textContent; err("#s3-err"); } });
    $("#s3-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = $("#s-user").value.trim();
      if (!/^[A-Za-z0-9_-]{3,20}$/.test(username)) return err("#s3-err", "Use 3–20 letters, numbers, _ or -.");
      err("#s3-err");
      busy(e.target, true);
      const avail = await Auth.usernameAvailable(username);
      if (!avail.available) { busy(e.target, false); return err("#s3-err", `"${username}" is taken. Try another.`); }
      data.username = username;
      const r = await Auth.signup(data);
      busy(e.target, false);
      if (!r.ok) err("#s3-err", r.error);
    });

    go(1);
  }
})();
