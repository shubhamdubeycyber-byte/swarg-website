// Enquiry form delivery. Set ONE of these (in Vercel -> Settings -> Environment Variables):
//   VITE_FORM_ENDPOINT  e.g. https://formspree.io/f/xxxxxxxx   (free; emails you every enquiry)
//   VITE_CONTACT_EMAIL  e.g. hello@yourdomain.com              (opens the visitor's email app)
// With neither set, the form runs in demo mode (validates only).
export const FORM_ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT || "";
export const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || "";
export const FORM_MODE = FORM_ENDPOINT ? "endpoint" : CONTACT_EMAIL ? "mailto" : "demo";
