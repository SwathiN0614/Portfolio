// ==========================================================================
// PORTFOLIO BACKEND — Contact Form API
// Node.js + Express + Nodemailer
// ==========================================================================

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// --------------------------------------------------------------------------
// Middleware
// --------------------------------------------------------------------------
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || '*', // lock this to your domain in production
}));
app.use(express.json());

// Basic rate limiting to prevent spam/abuse (5 requests per 15 min per IP)
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many requests. Please try again later.' }
});

// --------------------------------------------------------------------------
// Mail transporter (using Gmail as example — swap for any SMTP provider)
// --------------------------------------------------------------------------
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER, // your gmail address
    pass: process.env.EMAIL_PASS, // gmail App Password (not your normal password)
  },
});

// --------------------------------------------------------------------------
// Helper: basic input validation
// --------------------------------------------------------------------------
function validateContactInput({ name, email, subject, message }) {
  const errors = [];
  if (!name || name.trim().length < 2) errors.push('Name is required.');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Valid email is required.');
  if (!subject || subject.trim().length < 2) errors.push('Subject is required.');
  if (!message || message.trim().length < 5) errors.push('Message is too short.');
  return errors;
}

// --------------------------------------------------------------------------
// Routes
// --------------------------------------------------------------------------

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Contact form submission
app.post('/api/contact', contactLimiter, async (req, res) => {
  const { name, email, subject, message } = req.body;

  const errors = validateContactInput({ name, email, subject, message });
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors.join(' ') });
  }

  try {
    // Email sent TO you (the portfolio owner)
    await transporter.sendMail({
      from: `"Portfolio Contact Form" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      replyTo: email,
      subject: `New message: ${subject}`,
      html: `
        <h3>New contact form submission</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
      `,
    });

    // Optional auto-reply confirmation TO the sender
    await transporter.sendMail({
      from: `"Swathi" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Thanks for reaching out!',
      html: `
        <p>Hi ${name},</p>
        <p>Thanks for your message — I've received it and will get back to you soon.</p>
        <p>Best,<br>Swathi</p>
      `,
    });

    res.status(200).json({ success: true, message: 'Message sent successfully!' });
  } catch (err) {
    console.error('Email send error:', err);
    res.status(500).json({ success: false, message: 'Failed to send message. Please try again later.' });
  }
});

// --------------------------------------------------------------------------
// Start server
// --------------------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});