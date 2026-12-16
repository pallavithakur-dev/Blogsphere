const ContactMessage = require("../models/ContactMessage");

// Route 48 - Submit Contact Form
const submitInquiry = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const inquiry = await ContactMessage.create({
      name,
      email,
      subject,
      message,
    });

    res.status(201).json({
      success: true,
      message: "Inquiry submitted successfully",
      data: inquiry,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Route 49 - Get All Inquiries
const getInquiries = async (req, res) => {
  try {
    const inquiries = await ContactMessage.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Inquiries fetched successfully",
      data: inquiries,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Route 50 - Update Inquiry Status
const updateInquiryStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["new", "read", "resolved"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be new, read or resolved",
      });
    }

    const inquiry = await ContactMessage.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found",
      });
    }

    inquiry.status = status;
    await inquiry.save();

    res.status(200).json({
      success: true,
      message: "Inquiry status updated successfully",
      data: inquiry,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  submitInquiry,
  getInquiries,
  updateInquiryStatus,
};