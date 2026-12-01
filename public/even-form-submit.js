(function () {
  function fieldValue(form, selector) {
    var el = form.querySelector(selector);
    return el && el.value ? String(el.value).trim() : "";
  }

  function collectFormPayload(form, meta) {
    var email = fieldValue(form, 'input[type="email"]');
    var textInputs = Array.prototype.slice
      .call(form.querySelectorAll('input[type="text"]'))
      .map(function (input) {
        return String(input.value || "").trim();
      });

    return {
      formType: (meta && meta.formType) || "website-form",
      email: email,
      firstName: textInputs[0] || "",
      lastName: textInputs[1] || "",
      phone: fieldValue(form, 'input[type="tel"]'),
      message:
        fieldValue(form, "textarea") ||
        (form.querySelector("textarea") && form.querySelector("textarea").value
          ? String(form.querySelector("textarea").value).trim()
          : ""),
      pageUrl: window.location.href,
      fields: (meta && meta.fields) || undefined,
    };
  }

  window.evenSubmitWebsiteForm = async function (form, meta) {
    var payload = collectFormPayload(form, meta);
    if (!payload.email) {
      throw new Error("Email is required");
    }

    var response = await fetch("/api/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    var data = {};
    try {
      data = await response.json();
    } catch (error) {
      data = {};
    }

    if (!response.ok) {
      throw new Error(data.error || "Failed to send enquiry");
    }

    return data;
  };

  window.evenHandleFormSubmit = async function (event, onSuccess, meta) {
    event.preventDefault();
    if (window.evenSubmitWebsiteForm) {
      try {
        await window.evenSubmitWebsiteForm(event.currentTarget, meta);
      } catch (error) {
        console.error(error);
        alert(
          "We could not send your enquiry. Please email contact@evencollection.com",
        );
        return;
      }
    }
    onSuccess();
  };
})();
