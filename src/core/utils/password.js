const argon2 = require("argon2");
const nodemailer = require("nodemailer");
const prisma = require("../../core/database/prisma");
const { mailerEnv } = require("../config/env");
/**
 * Hash password using Argon2
 * @param {String} password - Plain text password
 * @returns {Promise<String>} Hashed password
 */
const hashPassword = async (password) => {
  try {
    const hash = await argon2.hash(password, {
      type: argon2.argon2id, // Use Argon2id variant (recommended)
      memoryCost: 2 ** 16, // 64 MB
      timeCost: 3, // Number of iterations
      parallelism: 1,
    });
    return hash;
  } catch (error) {
    throw new Error("Error hashing password: " + error.message);
  }
};

const sendEmail = async ({ to, subject, template }) => {
  try {
    let transporter = nodemailer.createTransport({
      host: mailerEnv.host,
      port: mailerEnv.port,
      secure: false,
      auth: {
        user: mailerEnv.user,
        pass: mailerEnv.pass,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    await transporter.verify();

    await transporter.sendMail({
      from: `"Cherry" <${mailerEnv.user}`,
      to,
      replyTo: mailerEnv.user,
      subject,
      html: template,
    });
  } catch (error) {
    console.error("Error sending email:", error);
    throw new Error("Error hashing password: " + error.message);
  }
};

const generateFourDigitCode = () => {
  return Math.floor(1000 + Math.random() * 9000);
};

const generateUniqueUserName = async (baseUsername) => {
  baseUsername = baseUsername.toLowerCase().replace(/\s+/g, "");

  let username = baseUsername;

  for (let i = 0; i < 10; i++) {
    const exists = await prisma.user.findUnique({
      where: { username },
    });

    if (!exists) {
      return username;
    }

    const randomNum = Math.floor(Math.random() * 1000);
    username = `${baseUsername}_${randomNum}`;
  }

  return `${baseUsername}_${Date.now()}`;
};

const OtpExpirAt = () => {
  return new Date(Date.now() + 5 * 60 * 1000);
};
/**
 * Verify password against hash using Argon2
 * @param {String} hash - Hashed password
 * @param {String} password - Plain text password
 * @returns {Promise<Boolean>} True if password matches
 */
const verifyPassword = async (hash, password) => {
  try {
    return await argon2.verify(hash, password);
  } catch (error) {
    throw new Error("Error verifying password: " + error.message);
  }
};

module.exports = {
  hashPassword,
  verifyPassword,
  sendEmail,
  generateFourDigitCode,
  OtpExpirAt,
  generateUniqueUserName,
};
