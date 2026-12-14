import { clothingOptions, methods, office, regions } from "./daten.js";

const form = document.querySelector("#donation-form");
const methodInputs = [...form.querySelectorAll('[name="method"]')];
const details = document.querySelector("#donation-details");
const pickupAddress = document.querySelector("#pickup-address");
const formActions = document.querySelector("#form-actions");
const registrationView = document.querySelector("#registration-view");
const confirmationView = document.querySelector("#bestaetigung");
const confirmationHeading = document.querySelector("#confirmation-title");
const postcodePrefix = office.postcode.slice(0, 2);
const addressFields = ["street", "houseNumber", "postcode", "city"];
const requiredAddressFields = {
  street: "Gib die Straße ein.",
  houseNumber: "Gib die Hausnummer ein.",
  city: "Gib den Ort ein.",
};
const inputs = {
  method: methodInputs,
  clothing: [form.elements.clothing],
  region: [form.elements.region],
  ...Object.fromEntries(addressFields.map((field) => [field, [form.elements[field]]])),
};
const dateFormat = new Intl.DateTimeFormat("de-DE", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Berlin",
});

let registration = null;

function populateOptions(select, options) {
  for (const option of options) {
    select.add(new Option(option.label, option.id));
  }
}

function populateDestinations() {
  const list = document.querySelector("#destination-list");

  for (const region of regions) {
    const column = document.createElement("div");
    const card = document.createElement("article");
    const heading = document.createElement("h3");
    const source = document.createElement("a");

    column.className = "col-sm-6";
    card.className = "destination-card";
    heading.textContent = region.label;
    source.textContent = region.source;
    source.href = region.url;
    source.setAttribute("aria-label", `Lagebericht zu ${region.label}, ${region.source}`);

    card.append(heading, source);
    column.append(card);
    list.append(column);
  }
}

function setError(field, message = "") {
  const feedback = document.querySelector(`#error-${field}`);
  feedback.textContent = message;
  feedback.hidden = !message;

  for (const input of inputs[field]) {
    if (message) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  }
}

function updateFormMode() {
  const method = form.elements.method.value;
  const hasMethod = Object.hasOwn(methods, method);
  const isPickup = method === "pickup";

  details.hidden = details.disabled = !hasMethod;
  formActions.hidden = !hasMethod;
  pickupAddress.hidden = pickupAddress.disabled = !isPickup;

  if (!isPickup) {
    for (const field of addressFields) {
      form.elements[field].value = "";
      setError(field);
    }
  }
}

function readRegistration() {
  const data = new FormData(form);
  const method = data.get("method");
  const clothing = clothingOptions.find((option) => option.id === data.get("clothing"));
  const region = regions.find((option) => option.id === data.get("region"));
  const errors = {};

  if (!Object.hasOwn(methods, method)) {
    return { errors: { method: "Wähle aus, wie du die Kleidung übergibst." } };
  }
  if (!clothing) errors.clothing = "Wähle eine Kleidungsart aus.";
  if (!region) errors.region = "Wähle ein Krisengebiet aus.";

  let address = `${office.street}, ${office.postcode} ${office.city}`;

  if (method === "pickup") {
    const pickup = Object.fromEntries(addressFields.map((field) => [field, String(data.get(field) ?? "").trim()]));

    for (const [field, message] of Object.entries(requiredAddressFields)) {
      if (!pickup[field]) errors[field] = message;
    }
    if (!/^[0-9]{5}$/.test(pickup.postcode)) {
      errors.postcode = "Gib eine fünfstellige PLZ ein.";
    } else if (!pickup.postcode.startsWith(postcodePrefix)) {
      errors.postcode = `Die Abholung ist für PLZ verfügbar, die mit ${postcodePrefix} beginnen.`;
    }

    address = `${pickup.street} ${pickup.houseNumber}, ${pickup.postcode} ${pickup.city}`;
  }

  if (Object.keys(errors).length > 0) return { errors };

  return {
    errors,
    values: {
      method: methods[method],
      clothing: clothing.label,
      region: region.label,
      datetime: `${dateFormat.format(new Date())} Uhr`,
      address,
    },
  };
}

function updateView(moveFocus) {
  let location = window.location.hash;
  const showConfirmation = location === "#bestaetigung" && registration !== null;
  const wasConfirmation = !confirmationView.hidden;

  if (location === "#bestaetigung" && !showConfirmation) {
    history.replaceState(null, "", "#registrierung");
    location = "#registrierung";
  }

  confirmationView.hidden = !showConfirmation;
  registrationView.hidden = showConfirmation;

  for (const link of document.querySelectorAll(".primary-nav a")) {
    const activeLocation = showConfirmation ? "" : location || "#registrierung";
    if (link.hash === activeLocation) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }

  if (showConfirmation) {
    for (const [field, value] of Object.entries(registration)) {
      document.querySelector(`#summary-${field}`).textContent = value;
    }
    document.title = "Spende registriert | Kleiderwege";
    confirmationHeading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    return;
  }

  if (wasConfirmation) {
    for (const value of confirmationView.querySelectorAll(".summary-list dd")) {
      value.textContent = "";
    }
  }
  registration = null;
  document.title = "Kleiderspende registrieren | Kleiderwege";

  if (moveFocus) {
    const target = {
      "#registrierung": "#form-title",
      "#ablauf": "#ablauf",
      "#zielgebiete": "#zielgebiete",
      "#hauptinhalt": "#hauptinhalt",
      "#hinweise": "#hinweise",
    }[location];
    if (target) {
      const section = document.querySelector(target);
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: "start" });
    } else if (wasConfirmation) {
      document.querySelector("#form-title").focus({ preventScroll: true });
    }
  }
}

populateOptions(form.elements.clothing, clothingOptions);
populateOptions(form.elements.region, regions);
populateDestinations();
document.querySelector("#office-address").textContent = `${office.street}, ${office.postcode} ${office.city}`;
document.querySelector("#service-area").textContent = `PLZ-Gebiet ${postcodePrefix}…`;
document.querySelector("#postcode-hint").textContent = `Die Abhol-PLZ muss mit ${postcodePrefix} beginnen.`;

form.addEventListener("change", (event) => {
  const field = event.target.name;
  if (field === "method") updateFormMode();
  if (Object.hasOwn(inputs, field)) setError(field);
});

form.addEventListener("input", (event) => {
  const field = event.target.name;
  if (addressFields.includes(field)) setError(field);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const { errors, values } = readRegistration();

  for (const field of Object.keys(inputs)) setError(field, errors[field]);

  if (!values) {
    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    firstInvalid.focus();
    return;
  }

  registration = values;
  form.reset();
  updateFormMode();
  window.location.hash = "bestaetigung";
  updateView(false);
});

window.addEventListener("hashchange", () => updateView(true));
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    registration = null;
    form.reset();
    updateFormMode();
    updateView(false);
  }
});
updateFormMode();
updateView(false);
