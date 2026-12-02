const express = require("express");
const clientAuthrouter = express.Router();
const {registerClient,} = require("../controllers/clientRegisterController");
const {loginClient,} = require("../controllers/clientLoginController");
const {checkClientAuth,logoutClient} = require("../controllers/clientSessionController");
const {forgotClientPassword,verifyClientOtp,resetClientPassword} = require("../controllers/clientPasswordController");
const clientAuthMiddleware = require("../middlewares/clientAuthMiddleware");
const createLoginRateLimiter = require("../middlewares/loginRateLimiter");
const { linkGoogleAccount,getGoogleLinkStatus } = require("../controllers/clientGoogleController");
const {googleLoginOrSignup,} = require("../controllers/clientGoogleAuthController");
const {signupWithGoogle,} = require("../controllers/clientGoogleSignupController");
const clientLoginLimiter = createLoginRateLimiter();


clientAuthrouter.post("/api/client/register", registerClient);
clientAuthrouter.post("/api/client/login", clientLoginLimiter,loginClient);
clientAuthrouter.get( "/api/client/auth", clientAuthMiddleware,checkClientAuth);
clientAuthrouter.post("/api/client/logout", logoutClient);
clientAuthrouter.post("/api/client/forgot-password", forgotClientPassword);
clientAuthrouter.post("/api/client/verify-otp", verifyClientOtp);
clientAuthrouter.post("/api/client/reset-password", resetClientPassword);

clientAuthrouter.post("/api/client/google/login",clientLoginLimiter,googleLoginOrSignup);
clientAuthrouter.post("/api/client/google/link",clientAuthMiddleware,linkGoogleAccount);
clientAuthrouter.get("/api/client/google/status",clientAuthMiddleware,getGoogleLinkStatus);
clientAuthrouter.post("/api/client/google/signup",clientLoginLimiter,googleLoginOrSignup);

module.exports = clientAuthrouter;
