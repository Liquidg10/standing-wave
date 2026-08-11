(function () {
  "use strict";

  var MEASUREMENT_ID = "G-JWQ3D0W0JS";
  var CONSENT_KEY = "standingwave.analyticsConsent.v1";
  var CANONICAL_ORIGIN = "https://standingwave.ink";
  var CANONICAL_HOST = "standingwave.ink";
  var started = false;

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;

  // Consent Mode is established before any Google resource can be requested.
  // Only analytics_storage can ever be granted; this publication uses no ads.
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    functionality_storage: "denied",
    personalization_storage: "denied",
    security_storage: "denied",
    wait_for_update: 500,
  });
  window.gtag("set", "ads_data_redaction", true);
  window.gtag("set", "url_passthrough", false);

  function readConsent() {
    try {
      return window.localStorage.getItem(CONSENT_KEY);
    } catch (_error) {
      return null;
    }
  }

  function saveConsent(value) {
    try {
      window.localStorage.setItem(CONSENT_KEY, value);
    } catch (_error) {
      // A blocked storage API should not prevent the visitor's current choice.
    }
  }

  function publicPath(pathname) {
    var path = pathname || "/";
    path = path.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
    if (path.length > 1) path = path.replace(/\/$/, "");

    if (
      path === "/" ||
      path === "/start" ||
      path === "/about" ||
      path === "/topics"
    ) {
      return path;
    }
    if (/^\/issues\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path)) return path;
    return null;
  }

  function safeReferrer() {
    if (!document.referrer) return "";
    try {
      var referrer = new URL(document.referrer);
      if (referrer.origin !== CANONICAL_ORIGIN) return referrer.origin;
      var path = publicPath(referrer.pathname);
      return path ? CANONICAL_ORIGIN + path : CANONICAL_ORIGIN;
    } catch (_error) {
      return "";
    }
  }

  function startAnalytics() {
    if (started) return;
    if (window.location.hostname !== CANONICAL_HOST) return;
    var path = publicPath(window.location.pathname);
    if (!path) return;
    started = true;

    var script = document.createElement("script");
    script.async = true;
    script.src =
      "https://www.googletagmanager.com/gtag/js?id=" +
      encodeURIComponent(MEASUREMENT_ID);
    document.head.appendChild(script);

    var pageParameters = {
      page_location: CANONICAL_ORIGIN + path,
      page_path: path,
      page_referrer: safeReferrer(),
      page_title: document.title.slice(0, 150),
    };
    window.gtag("js", new Date());
    window.gtag("set", pageParameters);
    window.gtag("config", MEASUREMENT_ID, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    window.gtag("event", "page_view", pageParameters);
  }

  function applyConsent(value) {
    var granted = value === "granted";
    saveConsent(granted ? "granted" : "denied");
    window.gtag("consent", "update", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: granted ? "granted" : "denied",
      functionality_storage: "denied",
      personalization_storage: "denied",
      security_storage: "denied",
    });
    if (granted) startAnalytics();
  }

  function mountControls() {
    var panel = document.createElement("section");
    panel.className = "analytics-consent";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-labelledby", "analytics-consent-title");
    panel.setAttribute("aria-describedby", "analytics-consent-copy");
    panel.innerHTML =
      '<strong id="analytics-consent-title">Anonymous reading analytics?</strong>' +
      '<p id="analytics-consent-copy">Allow one sanitized page view so The Standing Wave can learn which public issues get read. Google stays off until you opt in; advertising storage stays off. <a href="/about#analytics-and-privacy">Details</a></p>' +
      '<div class="analytics-consent__actions">' +
      '<button type="button" data-analytics-choice="denied">Decline</button>' +
      '<button class="analytics-consent__allow" type="button" data-analytics-choice="granted">Allow analytics</button>' +
      "</div>";

    var settings = document.createElement("button");
    settings.className = "analytics-settings";
    settings.type = "button";
    settings.textContent = "Analytics settings";

    function showPanel() {
      panel.hidden = false;
      settings.hidden = true;
      var firstButton = panel.querySelector("button");
      if (firstButton) firstButton.focus();
    }

    function hidePanel() {
      panel.hidden = true;
      settings.hidden = false;
      settings.focus();
    }

    panel.addEventListener("click", function (event) {
      var button = event.target.closest("[data-analytics-choice]");
      if (!button) return;
      applyConsent(button.getAttribute("data-analytics-choice"));
      hidePanel();
    });
    settings.addEventListener("click", showPanel);
    document
      .querySelectorAll("[data-analytics-settings]")
      .forEach(function (button) {
        button.addEventListener("click", showPanel);
      });

    document.body.appendChild(panel);
    document.body.appendChild(settings);

    var choice = readConsent();
    panel.hidden = choice === "granted" || choice === "denied";
    settings.hidden = !panel.hidden;
  }

  var savedConsent = readConsent();
  if (savedConsent === "granted") {
    window.gtag("consent", "update", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "granted",
      functionality_storage: "denied",
      personalization_storage: "denied",
      security_storage: "denied",
    });
    startAnalytics();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountControls, {
      once: true,
    });
  } else {
    mountControls();
  }
})();
