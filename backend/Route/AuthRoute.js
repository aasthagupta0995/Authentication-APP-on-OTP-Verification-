import express from "express";
import {
    registerUser,
    loginUser,
    refreshTokenHandler,
    logoutUser,
    logoutAllDevices
} from "../Controller/AuthController.js";

const router = express.Router();

// ✅ Register
router.post("/register", registerUser);

// ✅ Login
router.post("/login", loginUser);

// ✅ Refresh token
router.post("/refresh", refreshTokenHandler);

// ✅ Logout (single device)
router.post("/logout", logoutUser);

// ✅ Logout all devices
router.post("/logout-all", logoutAllDevices);

//getverify email
router.get("/verify-email/:token", getVerifyEmail);
export default router;
