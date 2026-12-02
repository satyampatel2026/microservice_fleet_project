const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  connectionTimeout: 5000,
  greetingTimeout: 5000,
  socketTimeout: 10000,
});

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function sendEmail({ to, subject, text }) {
  const paragraphs = text
    .split("\n\n")
    .map((paragraph) => {
      const content = escapeHtml(paragraph).replace(/\n/g, "<br>");
      return `<p style="margin:0 0 16px">${content}</p>`;
    })
    .join("");

  const html = `
    <div style="max-width:560px;margin:24px auto;border:1px solid #e2e8f0;font-family:Arial,sans-serif;color:#1e293b">
      <div style="background:#134e4a;color:#ffffff;padding:18px 24px;font-size:20px;font-weight:bold">
        WESTMOTIVE
      </div>
      <div style="padding:24px;font-size:15px;line-height:1.6">
        <h1 style="margin:0 0 16px;font-size:22px;line-height:1.25">
          ${escapeHtml(subject)}
        </h1>
        ${paragraphs}
        <p style="margin:24px 0 0;color:#475569">Regards,<br>WESTMOTIVE Team</p>
      </div>
    </div>
  `;

  return transporter.sendMail({
    from: {
      name: "WESTMOTIVE",
      address: process.env.EMAIL_USER,
    },
    to,
    subject,
    text: `${text}\n\nRegards,\nWESTMOTIVE Team`,
    html,
  });
}

module.exports = { sendEmail };