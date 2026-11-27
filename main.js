(function () {
  // Below-the-fold content fades in on scroll; the top of the page never waits for this script
  document.documentElement.classList.add("js");

  // Footer year
  var y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();

  // Scroll reveals
  var targets = document.querySelectorAll(".reveal, .arrow-band");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add("is-in"); });
  }

  // Hero button: scroll to the signup form, then put the cursor in the email field
  document.querySelectorAll("[data-jump]").forEach(function (a) {
    a.addEventListener("click", function (ev) {
      var target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      ev.preventDefault();
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      var email = target.querySelector('input[type="email"]');
      if (email) setTimeout(function () { email.focus({ preventScroll: true }); }, reduce ? 0 : 700);
      history.replaceState(null, "", a.getAttribute("href"));
    });
  });

  // Signup forms
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  document.querySelectorAll("[data-signup]").forEach(function (form) {
    var msg = form.querySelector(".signup__msg");
    var btn = form.querySelector("button");

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      msg.classList.remove("is-error");

      var email = (form.email.value || "").trim();
      var firstName = form.first_name ? form.first_name.value.trim() : "";

      if (!EMAIL_RE.test(email)) {
        msg.textContent = "That email doesn't look quite right.";
        msg.classList.add("is-error");
        form.email.focus();
        return;
      }

      btn.disabled = true;
      msg.textContent = "Adding you…";

      fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          first_name: firstName,
          company: form.company.value,
          source: form.id || (form.classList.contains("signup--full") ? "footer" : "hero")
        })
      })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error(res.d.error || "Something went wrong.");
          form.classList.add("is-done");
          msg.textContent = "You're on the list. Check your inbox to confirm.";
        })
        .catch(function (err) {
          btn.disabled = false;
          msg.textContent = err.message || "Something went wrong. Please try again.";
          msg.classList.add("is-error");
        });
    });
  });
})();
