const argon2 = require("argon2");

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
      parallelism: 1, // Number of threads
    });
    return hash;
  } catch (error) {
    throw new Error("Error hashing password: " + error.message);
  }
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
};
