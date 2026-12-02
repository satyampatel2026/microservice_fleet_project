const { sendEmail } = require("./emailService");

async function sendProfileEmail(profileUrl, subject, text) {
  const response = await fetch(profileUrl, {
    headers: { "x-internal-service-key": process.env.INTERNAL_SERVICE_KEY },
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    throw new Error(`Profile lookup failed (${response.status})`);
  }

  const { data } = await response.json();

  if (!data?.email) {
    throw new Error("Profile email is missing");
  }

  await sendEmail({ to: data.email, subject, text });
}

async function sendPaymentEmails({ clientUrl, clientId, partnerId, orderId, amountPaise }) {
  const partnerUrl = process.env.PARTNER_SERVICE_URL || "http://localhost:5003";
  const amount = (amountPaise / 100).toFixed(2);

  await Promise.all([
    sendProfileEmail(
      `${clientUrl}/internal/clients/${clientId}/profile`,
      "Your WESTMOTIVE payment is confirmed",
      [
  "Hello,",
  "Thank you for your payment. WESTMOTIVE has confirmed the transaction.",
  `Amount paid: INR ${amount}\nOrder reference: ${orderId}`,
  "Please keep this order reference for any payment-related queries.",
].join("\n\n")
    ).catch((error) => console.error("Client payment email:", error.message)),

    sendProfileEmail(
      `${partnerUrl}/internal/partners/${partnerId}/profile`,
     "Customer payment confirmed | WESTMOTIVE",
      [
  "Hello,",
  "WESTMOTIVE has confirmed the customer's payment for the order below.",
  `Customer payment: INR ${amount}\nOrder reference: ${orderId}`,
  "You can review the associated service request in your partner portal.",
].join("\n\n")
    ).catch((error) => console.error("Partner payment email:", error.message)),
  ]);
}

module.exports = { sendPaymentEmails };