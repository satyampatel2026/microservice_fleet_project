require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const partnerKycRouter = require("./src/routes/partnerKycRoute");
const adminPartnerRouter = require("./src/routes/adminPartnerRoute");
const adminKycRouter = require("./src/routes/adminKycRoute");
const internalPartnerRouter = require("./src/routes/internalPartnerRoute");
const partnerServicesRouter = require("./src/routes/partnerServicesRoute");
const partnerEmployeeRouter = require("./src/routes/partnerEmployeeRoute");
const partnerProfileRouter = require("./src/routes/partnerProfileRoute");
const partnerNotificationRouter = require("./src/routes/partnerNotificationRoute");
const partnerInventoryRouter = require("./src/routes/partnerInventoryRoute");
const app = express();

const PORT = process.env.SERVER_PORT || 5003;

// Middlewares
const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  "http://localhost:5173,http://localhost:5174,http://localhost:5175"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Browser Origin ke bina request (jaise server-to-server) allow hai.
      callback(null, !origin || allowedOrigins.includes(origin));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/", partnerKycRouter);
app.use("/", adminPartnerRouter);
app.use("/", adminKycRouter);
app.use("/", internalPartnerRouter);
app.use("/", partnerServicesRouter);
app.use("/", partnerEmployeeRouter);
app.use("/", partnerProfileRouter);
app.use("/", partnerNotificationRouter);
app.use("/api/partners/me/inventory", partnerInventoryRouter);

app.listen(PORT, () => {
  console.log(`Partner service is running on port ${PORT}`);
});