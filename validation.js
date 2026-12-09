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
