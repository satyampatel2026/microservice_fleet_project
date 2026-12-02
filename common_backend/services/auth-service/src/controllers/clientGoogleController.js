const authDb = require("../model/authDb");
const { OAuth2Client } = require("google-auth-library");
const axios = require("axios");
const jwt = require("jsonwebtoken");

const CLIENT_SERVICE_URL =process.env.CLIENT_SERVICE_URL || "http://localhost:5004";

const googleClient = new OAuth2Client();

async function linkGoogleAccount(req, res) {
  const credential = req.body?.credential;
  const clientId = req.clientId;
  const clientEmail = String(req.clientEmail || "").toLowerCase();

  if (!credential) {
    return res.status(400).json({
      success: false,
      message: "Google credential is required",
    });
  }

  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(503).json({
      success: false,
      message: "Google login is not configured",
    });
  }

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const googleUser = ticket.getPayload();

    if (
      !googleUser?.sub ||
      googleUser.email_verified !== true ||
      googleUser.email?.toLowerCase() !== clientEmail
    ) {
      return res.status(403).json({
        success: false,
        message: "Use a verified Google account with your client email",
      });
    }

    const [result] = await authDb.query(
      `UPDATE client_accounts
       SET google_sub = ?
       WHERE client_id = ?
         AND email = ?
         AND status = 'active'
         AND (google_sub IS NULL OR google_sub = ?)`,
      [googleUser.sub, clientId, clientEmail, googleUser.sub]
    );

    if (result.affectedRows === 0) {
      const [accounts] = await authDb.query(
        `SELECT google_sub
         FROM client_accounts
         WHERE client_id = ? AND email = ? AND status = 'active'
         LIMIT 1`,
        [clientId, clientEmail]
      );

      if (!accounts.length) {
        return res.status(404).json({
          success: false,
          message: "Active client account not found",
        });
      }

      if (accounts[0].google_sub !== googleUser.sub) {
        return res.status(409).json({
          success: false,
          message: "A different Google account is already linked",
        });
      }
    }

    return res.json({
      success: true,
      message: "Google account linked successfully",
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This Google account is linked to another client",
      });
    }

    console.error("Link Google account:", error.message);

    return res.status(401).json({
      success: false,
      message: "Unable to verify Google account",
    });
  }
}

async function getGoogleLinkStatus(req, res) {
  try {
    const [accounts] = await authDb.query(
      `SELECT google_sub
       FROM client_accounts
       WHERE client_id = ?
         AND status = 'active'
       LIMIT 1`,
      [req.clientId]
    );

    if (!accounts.length) {
      return res.status(404).json({
        success: false,
        message: "Active client account not found",
      });
    }

    return res.json({
      success: true,
      data: {
        linked: Boolean(accounts[0].google_sub),
      },
    });
  } catch (error) {
    console.error("Get Google link status:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to check Google link status",
    });
  }
}

module.exports = { linkGoogleAccount,getGoogleLinkStatus};