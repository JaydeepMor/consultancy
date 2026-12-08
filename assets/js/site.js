/* Jaydeep Mor — consultancy site. No dependencies. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header: scrolled state + mobile menu ---------- */
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });

  /* ---------- Current section in nav ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav ul a[href^="#"]'));
  if ("IntersectionObserver" in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = byId[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
          link.setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });
  }

  /* ---------- 3D architecture stack ---------- */
  var stage = document.querySelector("[data-stack]");
  if (stage) {
    var scene = stage.querySelector(".scene");
    var slabs = Array.prototype.slice.call(stage.querySelectorAll(".slab"));
    var infos = Array.prototype.slice.call(document.querySelectorAll(".layer-info"));
    var pinned = null;

    function show(layer) {
      slabs.forEach(function (s) {
        var on = s.dataset.layer === layer;
        s.classList.toggle("is-active", on);
        s.setAttribute("aria-pressed", String(on && pinned === layer));
      });
      infos.forEach(function (info) {
        info.hidden = info.dataset.info !== (layer || "boundary");
      });
    }

    slabs.forEach(function (slab) {
      var layer = slab.dataset.layer;
      slab.setAttribute("aria-pressed", "false");
      slab.addEventListener("mouseenter", function () { if (!pinned) show(layer); });
      slab.addEventListener("mouseleave", function () { if (!pinned) show(null); });
      slab.addEventListener("focus", function () { if (!pinned) show(layer); });
      slab.addEventListener("blur", function () { if (!pinned) show(null); });
      slab.addEventListener("click", function () {
        pinned = pinned === layer ? null : layer;
        show(pinned || layer);
      });
    });

    // The one orchestrated moment: the stack separates into layers on load.
    if (reduceMotion) {
      stage.classList.add("is-ready");
    } else {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { stage.classList.add("is-ready"); });
      });
    }

    // Gentle tilt that follows the pointer (fine pointers only).
    var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    var hero = document.querySelector(".hero");
    if (finePointer && !reduceMotion && hero) {
      var frame = null;
      hero.addEventListener("pointermove", function (e) {
        if (frame) return;
        frame = requestAnimationFrame(function () {
          frame = null;
          var r = hero.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width - 0.5;
          var y = (e.clientY - r.top) / r.height - 0.5;
          scene.style.setProperty("--rz", (-42 + x * 14).toFixed(2) + "deg");
          scene.style.setProperty("--rx", (58 - y * 10).toFixed(2) + "deg");
        });
      });
      hero.addEventListener("pointerleave", function () {
        scene.style.removeProperty("--rz");
        scene.style.removeProperty("--rx");
      });
    }
  }

  /* ---------- Working hours overlap ---------- */
  var overlap = document.querySelector("[data-overlap]");
  if (overlap && window.Intl) {
    var IST_OFFSET = 330; // minutes ahead of UTC
    var startIST = Number(overlap.dataset.start) * 60;
    var endIST = Number(overlap.dataset.end) * 60;
    var track = overlap.querySelector("[data-track]");
    var myTimeEl = overlap.querySelector("[data-my-time]");
    var text = overlap.querySelector("[data-overlap-text]");

    // Visitor's offset from UTC in minutes (east positive).
    var visitorOffset = -new Date().getTimezoneOffset();
    var shift = visitorOffset - IST_OFFSET; // add to IST minutes to get visitor minutes

    function norm(m) { return ((m % 1440) + 1440) % 1440; }

    // My hours in visitor's local day, possibly wrapping past midnight.
    function mySegments() {
      var s = norm(startIST + shift);
      var e = norm(endIST + shift);
      return s < e ? [[s, e]] : [[s, 1440], [0, e]];
    }
    function seg(cls, from, to) {
      var d = document.createElement("div");
      d.className = "overlap-seg " + cls;
      d.style.left = (from / 1440 * 100) + "%";
      d.style.width = ((to - from) / 1440 * 100) + "%";
      track.appendChild(d);
    }

    var mine = mySegments();
    var yours = [9 * 60, 18 * 60];
    var overlapMins = 0;
    mine.forEach(function (m) {
      seg("seg-mine", m[0], m[1]);
      overlapMins += Math.max(0, Math.min(m[1], yours[1]) - Math.max(m[0], yours[0]));
    });
    seg("seg-yours", yours[0], yours[1]);

    function tick() {
      var now = new Date();
      myTimeEl.textContent = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
      var local = now.getHours() * 60 + now.getMinutes();
      var marker = track.querySelector(".seg-now");
      if (!marker) {
        marker = document.createElement("div");
        marker.className = "overlap-seg seg-now";
        track.appendChild(marker);
      }
      marker.style.left = (local / 1440 * 100) + "%";
    }
    tick();
    setInterval(tick, 30000);

    var hours = Math.round(overlapMins / 30) / 2;
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "your time zone";
    text.innerHTML =
      '<span class="swatch" style="background:rgba(14,124,116,.4)"></span>My hours ' +
      '<span class="swatch" style="background:rgba(227,163,59,.7);margin-left:.6rem"></span>A 9 to 6 workday in ' +
      tz.replace(/_/g, " ") + ". " +
      (hours > 0
        ? "That’s about " + hours + (hours === 1 ? " hour" : " hours") + " of live overlap each day."
        : "There’s little live overlap, so we’d work mostly async with calls scheduled at the edges of the day.");
    text.hidden = false;
  }

  /* ---------- Inquiry form (Web3Forms) ---------- */
  var form = document.getElementById("inquiry-form");
  if (form) {
    var status = form.querySelector(".form-status");
    var submitBtn = form.querySelector('button[type="submit"]');
    var endpoint = form.dataset.endpoint;
    var accessKey = form.dataset.accessKey;
    var captchaSlot = form.querySelector("[data-captcha-slot]");
    var captchaLoaded = false;
    var configured = accessKey && accessKey.indexOf("YOUR_") !== 0;

    // Load hCaptcha (via Web3Forms' helper) only when someone starts filling the form.
    function loadCaptcha() {
      if (captchaLoaded || !configured) return;
      captchaLoaded = true;
      var holder = document.createElement("div");
      holder.className = "h-captcha";
      holder.setAttribute("data-captcha", "true");
      captchaSlot.appendChild(holder);
      var s = document.createElement("script");
      s.src = "https://web3forms.com/client/script.js";
      s.async = true;
      s.defer = true;
      document.body.appendChild(s);
    }
    form.addEventListener("focusin", loadCaptcha, { once: true });

    var required = [
      { el: form.elements.name, check: function (v) { return v.trim().length > 0; } },
      { el: form.elements.email, check: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); } },
      { el: form.elements.message, check: function (v) { return v.trim().length > 0; } }
    ];

    function validateField(item) {
      var ok = item.check(item.el.value);
      var err = document.getElementById(item.el.id + "-error");
      item.el.setAttribute("aria-invalid", String(!ok));
      if (ok) item.el.removeAttribute("aria-describedby");
      else item.el.setAttribute("aria-describedby", err.id);
      err.hidden = ok;
      return ok;
    }
    required.forEach(function (item) {
      item.el.addEventListener("blur", function () {
        if (item.el.value) validateField(item);
      });
      item.el.addEventListener("input", function () {
        if (item.el.getAttribute("aria-invalid") === "true") validateField(item);
      });
    });

    function setStatus(kind, html) {
      status.className = "form-status is-" + kind;
      status.innerHTML = html;
      status.focus();
    }

    var mailFallback = '<a href="mailto:it.jaydeep.mor@gmail.com">it.jaydeep.mor@gmail.com</a>';

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstInvalid = null;
      required.forEach(function (item) {
        if (!validateField(item) && !firstInvalid) firstInvalid = item.el;
      });
      if (firstInvalid) { firstInvalid.focus(); return; }

      if (form.elements.botcheck.checked) {
        // Spam trap was ticked: pretend success, send nothing.
        form.reset();
        setStatus("success", "Inquiry sent.");
        return;
      }

      if (!configured) {
        setStatus("error", "The form isn’t connected yet. Email your inquiry to " + mailFallback + ".");
        return;
      }

      var raw = {};
      new FormData(form).forEach(function (value, key) { raw[key] = String(value).trim(); });

      if (captchaLoaded && "h-captcha-response" in raw && !raw["h-captcha-response"]) {
        setStatus("error", "Complete the “I am human” check above the button, then send again.");
        return;
      }

      var data = buildPayload(raw);

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";

      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      })
        .then(function (res) { return res.json().then(function (json) { return { ok: res.ok, json: json }; }); })
        .then(function (r) {
          if (r.ok && r.json.success) {
            var email = raw.email;
            form.reset();
            if (window.hcaptcha) { try { window.hcaptcha.reset(); } catch (_) {} }
            setStatus("success",
              "<strong>Inquiry sent.</strong> I’ll reply to " + escapeHtml(email) +
              " within one business day. While you wait, have a look at <a href=\"#work\">my recent work</a>.");
          } else {
            throw new Error((r.json && r.json.message) || "The server rejected the request");
          }
        })
        .catch(function (err) {
          setStatus("error",
            "Your inquiry wasn’t sent: " + escapeHtml(err.message || "network error") +
            ". Try again, or email it to " + mailFallback + ".");
        })
        .then(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send inquiry";
        });
    });
  }

  /*
   * Web3Forms prints each field as "key: value" in the notification email, in the
   * order sent. So: readable labels as keys, a deliberate order, empty fields left
   * out, and the reply-to set explicitly so "Reply" in Gmail goes to the client.
   */
  function buildPayload(raw) {
    var tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (_) {}
    var now = new Date();
    var istTime = now.toLocaleString("en-GB", {
      timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: false
    }) + " IST";

    var topic = raw.service || "Project inquiry";
    var who = raw.name + (raw.company ? ", " + raw.company : "");

    var payload = {
      access_key: form.dataset.accessKey,
      subject: topic + " from " + who,
      from_name: "Website inquiry",
      replyto: raw.email
    };

    var fields = [
      ["Name", raw.name],
      ["Email", raw.email],
      ["Company or website", raw.company],
      ["Looking for", raw.service],
      ["Timeline", raw.timeline],
      ["Budget", raw.budget],
      ["Project details", raw.message],
      ["Received", istTime],
      ["Client time zone", tz ? tz.replace(/_/g, " ") : ""]
    ];
    fields.forEach(function (f) { if (f[1]) payload[f[0]] = f[1]; });

    if (raw["h-captcha-response"]) payload["h-captcha-response"] = raw["h-captcha-response"];
    return payload;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
})();
