const authDb = require("../model/authDb");
const { OAuth2Client } = require("google-auth-library");
const axios = require("axios");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const googleClient = new OAuth2Client();
const CLIENT_URL =
  process.env.CLIENT_SERVICE_URL || "http://localhost:5004";

function internalConfig() {
  return {
    headers: {
      "x-internal-service-key": process.env.INTERNAL_SERVICE_KEY,
    },
    timeout: 5000,
  };
}

async function getClientProfile(clientId) {
  const response = await axios.get(
    `${CLIENT_URL}/internal/clients/${clientId}/profile`,
    internalConfig()
  );

  return response.data?.data;
}

async function activateClient(clientId, email) {
  await axios.patch(
    `${CLIENT_URL}/internal/clients/${clientId}/activate`,
    { email },
    internalConfig()
  );

  await authDb.query(
    `UPDATE client_accounts
     SET status = 'active'
     WHERE client_id = ?`,
    [clientId]
  );
}

function sendClientCookie(res, clientId, email) {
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
}

async function googleLoginOrSignup(req, res) {
  const credential = req.body?.credential;

  if (!credential) {
    return res.status(400).json({
      success: false,
      message: "Google credential is required",
    });
  }

  if (!process.env.GOOGLE_CLIENT_ID || !process.env.INTERNAL_SERVICE_KEY) {
    return res.status(503).json({
      success: false,
      message: "Google sign-in is not configured",
    });
  }

  let googleUser;

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    googleUser = ticket.getPayload();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Google account could not be verified",
    });
  }

  if (!googleUser?.sub || !googleUser.email || googleUser.email_verified !== true) {
    return res.status(401).json({
      success: false,
      message: "Google must provide a verified email",
    });
  }

  const email = googleUser.email.trim().toLowerCase();

  try {
    // Pehle linked Google account dhoondo.
    let [accounts] = await authDb.query(
      `SELECT client_id, email, google_sub, status
       FROM client_accounts
       WHERE google_sub = ?
       LIMIT 1`,
      [googleUser.sub]
    );

    // Google pehli baar use ho raha ho to existing email account dhoondo.
    if (!accounts.length) {
      [accounts] = await authDb.query(
        `SELECT client_id, email, google_sub, status
         FROM client_accounts
         WHERE email = ?
         LIMIT 1`,
        [email]
      );
    }

    if (accounts.length) {
      const account = accounts[0];

      if (account.email.toLowerCase() !== email) {
        return res.status(409).json({
          success: false,
          message: "Google email does not match this account",
        });
      }

      if (account.google_sub && account.google_sub !== googleUser.sub) {
        return res.status(409).json({
          success: false,
          message: "This email is linked to a different Google account",
        });
      }

      if (account.status !== "active" && !account.google_sub) {
        return res.status(403).json({
          success: false,
          message: "Finish your existing registration first",
        });
      }

      const profile = await getClientProfile(account.client_id);

      if (profile?.status !== "active" || profile?.email !== email) {
        return res.status(403).json({
          success: false,
          message: "Client account is not active",
        });
      }

      // Same verified email wale existing account ko Google se link karo.
      if (!account.google_sub) {
        await authDb.query(
          `UPDATE client_accounts
           SET google_sub = ?
           WHERE client_id = ? AND google_sub IS NULL`,
          [googleUser.sub, account.client_id]
        );
      }

      sendClientCookie(res, account.client_id, email);

      return res.json({
        success: true,
        message: "Google sign-in successful",
        client: {
          id: account.client_id,
          name: profile.name,
          email,
        },
      });
    }

    // Naya client: current Terms version Client Service se lo.
    const termsResponse = await axios.get(
      `${CLIENT_URL}/api/client/terms`,
      internalConfig()
    );

    const termsVersion = termsResponse.data?.data?.version;

    if (termsResponse.data?.success !== true || !termsVersion) {
      throw new Error("Could not load current Terms version");
    }

    const name =
      String(googleUser.name || googleUser.given_name || "Google Client")
        .trim()
        .slice(0, 100);

    const registrationToken = crypto
      .createHmac("sha256", process.env.INTERNAL_SERVICE_KEY)
      .update(`google-client:${googleUser.sub}`)
      .digest("hex");

    const profileResponse = await axios.post(
      `${CLIENT_URL}/internal/clients`,
      {
        name,
        email,
        mobile: null,
        authProvider: "google",
        termsAccepted: true,
        termsVersion,
        registrationToken,
      },
      internalConfig()
    );

    const clientId = profileResponse.data?.data?.client_id;

    if (
      profileResponse.data?.success !== true ||
      !Number.isSafeInteger(clientId) ||
      clientId <= 0
    ) {
      throw new Error("Client profile could not be created");
    }

    await authDb.query(
      `INSERT INTO client_accounts
       (client_id, email, password_hash, google_sub, status)
       VALUES (?, ?, NULL, ?, 'inactive')`,
      [clientId, email, googleUser.sub]
    );

    await activateClient(clientId, email);
    sendClientCookie(res, clientId, email);

    return res.status(201).json({
      success: true,
      message: "Google account created",
      client: { id: clientId, name, email },
    });
  } catch (error) {
    console.error("Google login/signup:", error.message);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This Google account or email is already in use",
      });
    }

    const status = [400, 409, 503].includes(error.response?.status)
      ? error.response.status
      : 503;

    return res.status(status).json({
      success: false,
      message:
        error.response?.data?.message ||
        "Google sign-in could not be completed",
    });
  }
}

module.exports = { googleLoginOrSignup };