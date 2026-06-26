import dotenv from 'dotenv';
dotenv.config();

if(!process.env.MONGO_URI){
    throw new Error('MONGO_URI is not defined in the environment variables');
}
if(!process.env.PORT){
    throw new Error('PORT is not defined in the environment variables');
}
if(!process.env.JWT_SECRET){
    throw new Error('JWT_SECRET is not defined in the environment variables');
}
if(!process.env.GOOGLE_REFRESH_TOKEN){
    throw new Error('GOOGLE_REFRESH_TOKEN is not defined in the environment variables');
}
if(!process.env.GOOGLE_USER_ID){
    throw new Error('GOOGLE_USER_ID is not defined in the environment variables');
}
if(!process.env.GOOGLE_CLIENT_ID){
    throw new Error('GOOGLE_CLIENT_ID is not defined in the environment variables');
}
if(!process.env.GOOGLE_CLIENT_SECRET){
    throw new Error('GOOGLE_CLIENT_SECRET is not defined in the environment variables');
}
const config = {
    mongoURI: process.env.MONGO_URI,
    port: process.env.PORT,
    jwtSecret: process.env.JWT_SECRET,
    googleRefreshToken: process.env.GOOGLE_REFRESH_TOKEN,
    googleUserId: process.env.GOOGLE_USER_ID,
    googleClientId: process.env.GOOGLE_CLIENT_ID,
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET
};

export default config;