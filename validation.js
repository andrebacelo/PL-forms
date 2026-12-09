// ===== Part III: client side validation of #myform =====
// The HTML5 attributes (required, pattern, type="email", ...) stay in the HTML,
// so the form is still validated by the browser if JavaScript is turned off.
// With JavaScript on, the browser bubbles are replaced by our own inline
// error messages, shown right next to each field.

const form = document.getElementById("myform");

// ----- validation rules (the same rules defined in Part I and II) -----
const NAME_RE = /^\p{L}+([ '-]\p{L}+)*$/u;       // letters, with spaces, hyphens or apostrophes between words
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i; // username@domain.xxx
const POSTCODE_RE = /^\d{4}-\d{3}$/;              // DDDD-DDD
const CARD_RE = /^\d{13,19}$/;                    // 13 to 19 digits
const CVV_RE = /^\d{3}$/;                         // 3 digits

// Each rule receives the value of the field and returns an error message,
// or "" (empty string) when the value is valid.
const rules = {
    firstname(value) {
        if (value === "") return "Please enter your first name.";
        if (!NAME_RE.test(value)) return "The first name can only have letters, spaces, hyphens and apostrophes.";
        return "";
    },

    lastname(value) {
        if (value === "") return "Please enter your last name.";
        if (!NAME_RE.test(value)) return "The last name can only have letters, spaces, hyphens and apostrophes.";
        return "";
    },

    email(value) {
        if (value === "") return "Please enter your email address.";
        if (!EMAIL_RE.test(value)) return "Use the format username@domain.xxx (e.g. ana@server.com).";
        return "";
    },

    street(value) {
        return value === "" ? "Please enter your street." : "";
    },

    city(value) {
        return value === "" ? "Please enter your city." : "";
    },

    postcode(value) {
        if (value === "") return "Please enter your postal code.";
        if (!POSTCODE_RE.test(value)) return "The postal code must have the format DDDD-DDD (e.g. 4900-348).";
        return "";
    },

    country(value) {
        return value === "" ? "Please select your country." : "";
    },

    cardtype(value) {
        return value === "" ? "Please choose the credit card type." : "";
    },

    cardnumber(value) {
        if (value === "") return "Please enter the card number.";
        if (!/^\d+$/.test(value)) return "The card number can only have digits (no spaces or dashes).";
        if (!CARD_RE.test(value)) return `The card number must have 13 to 19 digits (it has ${value.length}).`;
        return "";
    },

    expiry(value) {
        if (value === "") return "Please enter the expiry date.";
        const date = parseMonth(value);
        if (date === null) return "Use the format MM/YYYY (e.g. 05/2027).";

        const now = new Date();
        const currentMonth = now.getFullYear() * 12 + now.getMonth() + 1;
        if (date.year * 12 + date.month < currentMonth) return "This card has expired. Please check the date.";
        return "";
    },

    cvv(value) {
        if (value === "") return "Please enter the CVV.";
        if (!CVV_RE.test(value)) return "The CVV must have 3 digits.";
        return "";
    },

    terms(value, field) {
        return field.checked ? "" : "You must agree to the terms and conditions.";
    },
};

// Reads the expiry date. type="month" gives "2027-05"; browsers that don't
// support it (e.g. Safari on macOS) show a text box, where the user types "05/2027".
// Returns { year, month } or null when the value is not a valid month.
function parseMonth(value) {
    let year;
    let month;
    let match = value.match(/^(\d{4})-(\d{2})$/);
    if (match) {
        year = Number(match[1]);
        month = Number(match[2]);
    } else {
        match = value.match(/^(\d{2})\/(\d{4})$/);
        if (!match) return null;
        month = Number(match[1]);
        year = Number(match[2]);
    }
    if (month < 1 || month > 12) return null;
    return { year, month };
}

// ----- inline error messages -----
// Returns the <span> that shows the error message of a field
// (it is created the first time it is needed).
function errorElement(name) {
    let span = document.getElementById(name + "-error");
    if (span) return span;

    span = document.createElement("span");
    span.id = name + "-error";
    span.className = "error-message";
    span.setAttribute("aria-live", "polite"); // screen readers read the message when it changes

    const field = form.elements[name];
    if (name === "cardtype") {
        field[0].closest("fieldset").append(span); // at the end of the radio group
    } else if (name === "terms") {
        field.labels[0].after(span);               // after "I agree to the terms..."
    } else {
        field.after(span);                         // right below the field
    }
    return span;
}

// Validates one field and shows (or hides) its message.
// Returns true when the field is valid.
function validateField(name) {
    const field = form.elements[name];
    const message = rules[name](field.value.trim(), field);

    const span = errorElement(name);
    span.textContent = message;

    // the radio buttons are marked as a group (their fieldset)
    const box = name === "cardtype" ? field[0].closest("fieldset") : field;
    box.classList.toggle("invalid", message !== "");
    box.classList.toggle("valid", message === "");

    const inputs = name === "cardtype" ? [...field] : [field];
    inputs.forEach(input => {
        input.setCustomValidity(message); // keeps :user-invalid / :user-valid (CSS) in sync
        input.setAttribute("aria-invalid", message !== "");
        input.setAttribute("aria-describedby", span.id);
    });

    return message === "";
}

// ----- live validation -----
// A field is only checked after the user leaves it for the first time,
// so there are no errors while the user is still typing it for the first time.
// From then on, it is checked on every key press.
const touched = new Set();

for (const name of Object.keys(rules)) {
    const field = form.elements[name];
    const inputs = name === "cardtype" ? [...field] : [field];

    inputs.forEach(input => {
        input.addEventListener("blur", () => {
            touched.add(name);
            validateField(name);
        });
        input.addEventListener("input", () => {
            if (touched.has(name)) validateField(name);
        });
        input.addEventListener("change", () => {
            touched.add(name);
            validateField(name);
        });
    });
}

// ----- validation on submit -----
// Turn off the browser bubbles: from now on the messages are ours.
form.noValidate = true;

form.addEventListener("submit", event => {
    event.preventDefault(); // there is no server in this exercise: the form is never really sent

    // validate every field (not only the ones the user already visited)
    let firstInvalid = null;
    for (const name of Object.keys(rules)) {
        touched.add(name);
        if (!validateField(name) && firstInvalid === null) firstInvalid = name;
    }

    if (firstInvalid !== null) {
        showStatus("Please correct the fields marked in red.", "error");
        const field = form.elements[firstInvalid];
        (firstInvalid === "cardtype" ? field[0] : field).focus();
        return;
    }

    showStatus(`Thank you, ${form.elements.firstname.value.trim()}! Your details are valid.`, "success");

    // start again with an empty form
    form.reset();
    touched.clear();
    form.querySelectorAll(".valid, .invalid").forEach(el => el.classList.remove("valid", "invalid"));
    form.querySelectorAll(".error-message").forEach(span => (span.textContent = ""));
});

// Shows a message about the whole form, below the submit button.
function showStatus(text, type) {
    let status = document.getElementById("form-status");
    if (!status) {
        status = document.createElement("p");
        status.id = "form-status";
        status.setAttribute("role", "status"); // read by screen readers when it changes
        form.querySelector('input[type="submit"]').after(status);
    }
    status.textContent = text;
    status.className = "form-status " + type;
}
