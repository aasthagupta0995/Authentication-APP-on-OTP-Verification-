export const otpGenerator = () => {
    const otp = Math.floor(100000 + Math.random() * 900000);
    return otp.toString();
}

export const getOTPHtml = (otp) => {
    return `
    <html>
        <body>
            <h1>Your OTP Code</h1>
            <p>Use the following OTP code to verify your account:</p>
            <h2>${otp}</h2>
            <p>This code will expire in 10 minutes.</p>
        </body>
    </html>
    `;
}