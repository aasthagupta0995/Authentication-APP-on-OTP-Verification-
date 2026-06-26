import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
dotenv.config();

// transporter - SMTP server handle email send 

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL,
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
    accessToken: process.env.GOOGLE_ACCESS_TOKEN
  }
});

// verify connection configuration
transporter.verify((error, success) => {
    if (error) {
        console.log(error);
    }
    else {
        console.log("Server is ready to take messages");
    }
});

const sendEmail = async(to, subject, text , html) => {
    const mailOptions = {
        from: process.env.GOOGLE_USER,
        to,
        subject,
        text,
        html
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log("Email sent successfully");
        console.log('URL' , nodemailer.getTestMessageUrl(mailOptions));
    } catch (error) {
        console.error("Error sending email:", error);
    }
};

export default { sendEmail };