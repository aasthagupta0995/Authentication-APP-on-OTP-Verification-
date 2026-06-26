import userModel from "../models/user.model.js";
import sessionModel from "../models/session.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import config from "../config/config.js";
import {sendEmail} from "../services/email.service.js";
import cookieParser from "cookie-parser";
import { otpGenerator } from "../Utils/common.js";
import { getOTPHtml } from "../Utils/common.js";
import {otpModel} from "../models/otp.model.js";
app.use(cookieParser());


/* ==========================
   Helper: Generate Tokens
========================== */
const generateTokens = (userId) => {
    const accessToken = jwt.sign(
        { id: userId },
        config.jwtSecret,
        { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
        { id: userId },
        config.jwtRefreshSecret,
        { expiresIn: "7d" }
    );

    return { accessToken, refreshToken };
};

/* ==========================
   Register User
========================== */
export const registerUser = async (req, res) => {
    try {
        const { email, password, username } = req.body;

        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await userModel.create({
            email,
            password: hashedPassword,
            username,
            verified: false
        });
        
        const otp = otpGenerator();
        const html= getOTPHtml(otp);
        console.log(`Generated OTP for ${email}: ${otp}`);
       const otpHash = await bcrypt.hash(otp, 10);
       await otpModel.create({
        email,
        userId: newUser._id,
        otpHash
       });

        await sendEmail(email, "Authorize your Gmail for Our App", html);

        res.status(201).json({ message: "User registered successfully", user: {
            username: newUser.username,
            email: newUser.email,
            verified: newUser.verified
        }});
    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
};

/* ==========================
   Login User
========================== */
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await userModel.findOne({ email });
        if (!user) {f
            return res.status(401).json({ message: "Invalid credentials" });
        }
        if(!user.verified){
            return res.status(403).json({ message: "Email not verified" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const { accessToken, refreshToken } = generateTokens(user._id);

        // Save session
        await sessionModel.create({
            userId: user._id,
            refreshToken
        });

        // Store cookies
        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            secure: true,
            sameSite: "Strict"
        });

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "Strict"
        });

        res.status(200).json({ message: "Login successful" });

    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
};

/* ==========================
   Refresh Token
========================== */
export const refreshTokenHandler = async (req, res) => {
    try {
        const token = req.cookies.refreshToken;

        if (!token) {
            return res.status(401).json({ message: "No refresh token" });
        }

        // Check session in DB
        const session = await sessionModel.findOne({ refreshToken: token });
        if (!session) {
            return res.status(403).json({ message: "Invalid session" });
        }

        const decoded = jwt.verify(token, config.jwtRefreshSecret);

        const newAccessToken = jwt.sign(
            { id: decoded.id },
            config.jwtSecret,
            { expiresIn: "15m" }
        );

        res.cookie("accessToken", newAccessToken, {
            httpOnly: true,
            secure: true,
            sameSite: "Strict"
        });

        res.status(200).json({ message: "Token refreshed" });

    } catch (error) {
        res.status(403).json({ message: "Invalid refresh token" });
    }
};

/* ==========================
   Logout (Single Device)
========================== */
export const logoutUser = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (refreshToken) {
            await sessionModel.deleteOne({ refreshToken });
        }

        res.clearCookie("accessToken");
        res.clearCookie("refreshToken");

        res.status(200).json({ message: "Logged out successfully" });

    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
};

/* ==========================
   Logout All Devices
========================== */
export const logoutAllDevices = async (req, res) => {
    try {
        const token = req.cookies.refreshToken;

        if (!token) {
            return res.status(400).json({ message: "No token provided" });
        }

        const decoded = jwt.verify(token, config.jwtRefreshSecret);

        await sessionModel.deleteMany({ userId: decoded.id });

        res.clearCookie("accessToken");
        res.clearCookie("refreshToken");

        res.status(200).json({
            message: "Logged out from all devices successfully"
        });

    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }

    export const verifyEmail = async (req, res) => {
        try {
           const {otp,email} = req.body;
           //HASH OR UNHASH AS PER REQUIREMNET 
          const otpHash = await bcrypt.hash(otp, 10);
          const  OTPdOC = await otpModel.findOne({email:email,otpHash:otpHash});
          if(!OTPdOC){
            return res.status(400).json({ message: "Invalid OTP" });
          }
          // OTP is valid, proceed with email verification or other logic
            const user = await userModel.findOne({email:email});
            if(!user){
                return res.status(404).json({ message: "User not found" });
            }
            // Mark the user's email as verified
            user.verified = true;
            await user.save();
            await otpModel.deleteMany({email:email}); // Optionally delete the OTP after successful verification
            res.status(200).json({ message: "Email verified successfully" });
        }
        catch (error) {
            res.status(400).json({ message: "Invalid or expired token" });
        }
    }

};