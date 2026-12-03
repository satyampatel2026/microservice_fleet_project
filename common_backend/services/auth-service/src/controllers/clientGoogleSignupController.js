const authDb = require("../model/authDb");
const { OAuth2Client } = require("google-auth-library");
const axios = require("axios");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const googleClient = new OAuth2Client();
const CLIENT_SERVICE_URL =
  process.env.CLIENT_SERVICE_URL || "http://localhost:5004";

function internalOptions() {
  return {
    headers: {
      "x-internal-service-key": process.env.INTERNAL_SERVICE_KEY,
    },
    timeout: 5000,
  };
}

async function signupWithGoogle(req, res) {
  const { credential, name,email: enteredEmail, mobile, termsAccepted, termsVersion } =
    req.body || {};

  if (typeof name !== "string" ||name.trim().length < 3 ||name.trim().length > 100) {
    return res.status(400).json({
      success: false,
      message: "Name must contain 3 to 100 characters",
    });
  }
   if (typeof enteredEmail !== "string" ||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enteredEmail.trim())) {
  return res.status(400).json({
    success: false,
    message: "Enter a valid email address",
  });
}
  if (typeof mobile !== "string" || !/^[6-9][0-9]{9}$/.test(mobile)) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid 10-digit mobile number",
    });
  }

  if (termsAccepted !== true || typeof termsVersion !== "string") {
    return res.status(400).json({
      success: false,
      message: "Please accept Terms and Conditions",
    });
  }

  if (!process.env.GOOGLE_CLIENT_ID || !process.env.INTERNAL_SERVICE_KEY) {
    return res.status(503).json({
      success: false,
      message: "Google signup is not configured",
    });
  }

  let googleUser;

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    googleUser = ticket.getPayload();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Google account could not be verified",
    });
  }

  if (!googleUser?.sub || !googleUser.email || googleUser.email_verified !== true) {
    return res.status(401).json({
      success: false,
      message: "Google account must have a verified email",
    });
  }
  if (enteredEmail.trim().toLowerCase() !== googleUser.email.trim().toLowerCase()) {
  return res.status(409).json({
    success: false,
    message: "Use the same email in the form and Google account",
  });
}
  const email = googleUser.email.trim().toLowerCase();
  const options = internalOptions();

  try {
    // Google ID se pehle se account bana ho to duplicate signup roko.
    const [linkedAccounts] = await authDb.query(
      `SELECT client_id, email, status
       FROM client_accounts
       WHERE google_sub = ?
       LIMIT 1`,
      [googleUser.sub]
    );

    if (linkedAccounts.length > 0) {
      return res.status(409).json({
        success: false,
        message: "This Google account already has a WESTMOTIVE account. Please sign in.",
      });
    }

    // Isi email ka password account ho to naya account mat banao.
    const [existingAccounts] = await authDb.query(
      `SELECT client_id
       FROM client_accounts
       WHERE email = ?
       LIMIT 1`,
      [email]
    );

    if (existingAccounts.length > 0) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered. Sign in and link Google from your profile.",
      });
    }

    // Same Google user ke retry par Client Service duplicate profile nahi banayega.
    const registrationToken = crypto
      .createHmac("sha256", process.env.INTERNAL_SERVICE_KEY)
      .update(`google-client:${googleUser.sub}`)
      .digest("hex");

    const profileData = {
      name: name.trim(),
      email,
      mobile,
      termsAccepted,
      termsVersion,
      registrationToken,
    };

    let profileResponse;

    try {
      profileResponse = await axios.post(
        `${CLIENT_SERVICE_URL}/internal/clients`,
        profileData,
        options
      );
    } catch (error) {
      if (error.response) throw error;

      // Network response na mile to same registration token se retry karo.
      profileResponse = await axios.post(
        `${CLIENT_SERVICE_URL}/internal/clients`,
        profileData,
        options
      );
    }

    const clientId = profileResponse.data?.data?.client_id;

    if (
      profileResponse.data?.success !== true ||
      !Number.isSafeInteger(clientId) ||
      clientId <= 0
    ) {
      throw new Error("Invalid Client Service response");
    }

    // Google-only account me password_hash NULL rahega.
    await authDb.query(
      `INSERT INTO client_accounts
       (client_id, email, password_hash, google_sub, status)
       VALUES (?, ?, NULL, ?, 'inactive')`,
      [clientId, email, googleUser.sub]
    );

    await axios.patch(
      `${CLIENT_SERVICE_URL}/internal/clients/${clientId}/activate`,
      { email },
      options
    );

    await authDb.query(
      `UPDATE client_accounts
       SET status = 'active'
       WHERE client_id = ?`,
      [clientId]
    );

    const token = jwt.sign(
      { id: clientId, email, type: "client" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("client_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000,
      path: "/",
    });

    return res.status(201).json({
      success: true,
      message: "Google signup successful",
      client: {
        id: clientId,
        name: name.trim(),
        email,
      },
    });
  } catch (error) {
    console.error("Google client signup:", error.message);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This email or mobile is already registered. Please sign in.",
      });
    }

    const status = [400, 409, 503].includes(error.response?.status)
      ? error.response.status
      : 503;

    return res.status(status).json({
      success: false,
      message:
        error.response?.data?.message || "Unable to create your account",
    });
  }
}

module.exports = { signupWithGoogle };