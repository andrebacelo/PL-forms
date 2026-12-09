// ===== Part III: client side validation of #myform =====
// The HTML5 attributes (required, pattern, type="email", ...) stay in the HTML,
// so the form is still validated by the browser if JavaScript is turned off.
// With JavaScript on, the browser bubbles are replaced by our own inline
// error messages, shown right next to each field.

const form = document.getElementById("myform");
