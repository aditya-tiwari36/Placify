const crypto = require('crypto');

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required');
}

const TOKEN_SECRET = process.env.JWT_SECRET;

const encode = (value) => Buffer.from(value).toString('base64url');
const decode = (value) => Buffer.from(value, 'base64url').toString('utf8');

const sign = (payload) =>
  crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');

const createAuthToken = (user) => {
  const safePayload = JSON.stringify({
    role: user.role,
    Student_ID: user.Student_ID || null,
    Email: user.Email || null,
    Name: user.Name || user.name || null
  });

  const encodedPayload = encode(safePayload);
  return `${encodedPayload}.${sign(encodedPayload)}`;
};

const verifyAuthToken = (token) => {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return null;
  }

  const [encodedPayload, signature] = token.split('.');
  const expectedSignature = sign(encodedPayload);
  const providedSignature = Buffer.from(signature);
  const generatedSignature = Buffer.from(expectedSignature);

  if (providedSignature.length !== generatedSignature.length) {
    return null;
  }

  if (!crypto.timingSafeEqual(providedSignature, generatedSignature)) {
    return null;
  }

  try {
    return JSON.parse(decode(encodedPayload));
  } catch (error) {
    return null;
  }
};

module.exports = { createAuthToken, verifyAuthToken };
