/* TLC Electric
   Menu toggle, plus the estimate form.

   The form action in estimate.html is mailto:terry@tlcelectric.co.
   This file composes that email only when action starts with "mailto:".
   To use Formspree (or a similar form service), change the action URL
   in estimate.html. Leave this file alone for that switch: any other
   action is submitted by the browser as a normal POST.
*/
(function () {
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");

  function setOpen(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (header && toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") !== "true";
      setOpen(open);
      if (open) {
        var first = nav.querySelector("a");
        if (first) first.focus();
      }
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (!header.contains(event.target)) setOpen(false);
    });
  }

  var form = document.querySelector("#estimate-form");
  if (!form) return;

  var status = document.querySelector("#form-status");
  var copyBox = document.querySelector("#form-copy");

  form.addEventListener("submit", function (event) {
    var action = (form.getAttribute("action") || "").trim();
    if (action.toLowerCase().indexOf("mailto:") !== 0) return;

    event.preventDefault();

    var honey = form.querySelector('[name="_gotcha"]');
    if (honey && honey.value) return;

    var data = new FormData(form);
    var value = function (key) {
      return String(data.get(key) || "").trim();
    };

    var body = [
      "Estimate request from the TLC Electric website",
      "",
      "Name: " + value("name"),
      "Phone: " + value("phone"),
      "Email: " + value("email"),
      "Address / city: " + value("address"),
      "Service type: " + value("service"),
      "Preferred contact method: " + value("contact_method"),
      "",
      "Description:",
      value("description")
    ].join("\n");

    var email = action.replace(/^mailto:/i, "").split("?")[0];
    var subject = "Estimate request from " + value("name");
    var href =
      "mailto:" +
      email +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);

    if (href.length > 1800) {
      if (status) {
        status.textContent =
          "Your email app should open with the subject filled in. This request is too long to attach to the link, so paste the details below into the message and send it to " +
          email +
          ".";
      }
      if (copyBox) {
        copyBox.hidden = false;
        copyBox.value = body;
      }
      window.location.href = "mailto:" + email + "?subject=" + encodeURIComponent(subject);
      return;
    }

    if (status) {
      status.textContent =
        "Your email app should open with this request addressed to " +
        email +
        ". Send that message to submit it. Nothing is stored on this website.";
    }
    window.location.href = href;
  });
})();
