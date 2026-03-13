// Blocked phrases for content moderation (from PRD)
const BLOCKED_PHRASES = [
  'whatsapp',
  'telegram',
  'upi',
  'send number',
  'call me',
  'email me',
  'my number',
  'phone number',
  'contact me',
  'reach me',
  'dm me',
  'direct message',
  'paypal',
  'venmo',
  'bank transfer',
  'wire transfer',
  'cash app',
];

// Blocked words (profanity/abuse)
const BLOCKED_WORDS = [
  'idiot',
  'stupid',
  'moron',
  'scam',
  'fraud',
  'cheat',
  'fake',
  'spam',
];

/**
 * Check if a message contains blocked content
 * Returns { blocked: boolean, reason: string }
 */
const detectSpam = (message) => {
  const lower = message.toLowerCase();

  // Check blocked phrases
  for (const phrase of BLOCKED_PHRASES) {
    if (lower.includes(phrase)) {
      return {
        blocked: true,
        type: 'contact_sharing',
        reason: `Message contains blocked phrase: "${phrase}"`,
      };
    }
  }

  // Check for phone numbers (Indian format or international)
  const phonePattern = /(\+?\d[\s\-.]?){9,}/;
  if (phonePattern.test(message)) {
    return {
      blocked: true,
      type: 'phone_number',
      reason: 'Message appears to contain a phone number',
    };
  }

  // Check for email addresses in messages
  const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  if (emailPattern.test(message)) {
    return {
      blocked: true,
      type: 'email_sharing',
      reason: 'Message appears to contain an email address',
    };
  }

  // Check blocked words
  for (const word of BLOCKED_WORDS) {
    if (lower.includes(word)) {
      return {
        blocked: true,
        type: 'inappropriate_language',
        reason: `Message contains inappropriate language`,
      };
    }
  }

  return { blocked: false };
};

module.exports = { detectSpam, BLOCKED_PHRASES, BLOCKED_WORDS };
