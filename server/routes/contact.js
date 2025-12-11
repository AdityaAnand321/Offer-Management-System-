const express = require('express');
const Contact = require('../models/Contact');

const router = express.Router();

// Submit contact form
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, query } = req.body;

    if (!name || !email || !subject || !query) {
      return res.status(400).json({ message: 'Please provide all fields' });
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    const contact = new Contact({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      query: query.trim()
    });

    await contact.save();

    res.status(201).json({ 
      message: 'Thank you for contacting us! We will get back to you soon.',
      contact 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;









