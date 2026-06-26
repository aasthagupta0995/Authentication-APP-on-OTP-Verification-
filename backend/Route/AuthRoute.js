import express from "express";
import {
    registerUser,
    loginUser,
    refreshTokenHandler,
    logoutUser,
    logoutAllDevices,
verifyEmail
} from "../Controller/AuthController.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/refresh", refreshTokenHandler);
router.post("/logout", logoutUser);
router.post("/logout-all", logoutAllDevices);
router.post("/verify-email", verifyEmail); 

export default router;