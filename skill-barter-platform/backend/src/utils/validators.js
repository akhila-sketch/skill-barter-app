// Input validators for the API

// Validate email format
const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// Validate password strength (at least 6 chars)
const isValidPassword = (password) => {
  return password && password.length >= 6;
};

// Validate required fields
const validateRequired = (fields, body) => {
  const missing = fields.filter((field) => !body[field]);
  return missing;
};

module.exports = { isValidEmail, isValidPassword, validateRequired };
