import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5003;

// Configure CORS to allow requests from the frontend
const corsOptions = {
  origin: [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "https://t-imoexo.com",
    "https://www.t-imoexo.com",
  ],
  credentials: true,
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Server is running" });
});

// Contact form endpoint
app.post("/api/contact", async (req, res) => {
  try {
    const { name, email, phone, country, requirement, sourcePage } = req.body;

    // Validate required fields
    if (!name || !email || !requirement) {
      return res.status(400).json({
        success: false,
        error: "Required fields are missing",
      });
    }

    // Validate email format
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: "Invalid email format",
      });
    }

    // Validate phone number if provided
    if (phone) {
      const cleanPhone = phone.replace(/\D/g, "");
      if (cleanPhone.length !== 10) {
        return res.status(400).json({
          success: false,
          error: "Phone number must be exactly 10 digits",
        });
      }
    }

    // Check if email credentials are configured
    const emailUser = process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASS;

    if (!emailUser || !emailPass) {
      console.warn("Email credentials not configured. Skipping email sending.");
      // Return success response even without sending emails
      return res.json({
        success: true,
        message:
          "Thank you for contacting us! We've received your message. Note: Email notifications are not configured on the server.",
      });
    }

    // Create transporter for sending emails
    // Note: For production, you should use environment variables for credentials
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com", // Replace with your SMTP server
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER || "your-email@gmail.com", // Your email
        pass: process.env.EMAIL_PASS || "your-app-password", // Your app password
      },
    });

    // Admin email (your personal email) - configurable via environment variable
    const adminEmail = process.env.ADMIN_EMAIL || "ganesh.kale@cybaemtech.com";

    // Admin email content
    const adminMailOptions = {
      from: emailUser,
      to: adminEmail,
      subject: "🚀 New Contact Submission - T-IMOEXO",
      html: `
        <div style='font-family:Arial,sans-serif;margin:0;padding:20px;background-color:#f5f7fa;'>
          <div style='max-width:600px;margin:0 auto;background:white;border-radius:10px;box-shadow:0 4px 12px rgba(0,0,0,0.1);padding:30px;'>
            <h2 style='color:#1E3A8A;margin-top:0;'>New Contact Submission</h2>
            <table style='width:100%;border-collapse:collapse;'>
              <tr>
                <td style='padding:10px;border-bottom:1px solid #eee;font-weight:bold;color:#333;'>Name:</td>
                <td style='padding:10px;border-bottom:1px solid #eee;color:#555;'>${name}</td>
              </tr>
              <tr>
                <td style='padding:10px;border-bottom:1px solid #eee;font-weight:bold;color:#333;'>Email:</td>
                <td style='padding:10px;border-bottom:1px solid #eee;color:#555;'>${email}</td>
              </tr>
              <tr>
                <td style='padding:10px;border-bottom:1px solid #eee;font-weight:bold;color:#333;'>Phone:</td>
                <td style='padding:10px;border-bottom:1px solid #eee;color:#555;'>${
                  phone || "Not provided"
                }</td>
              </tr>
              <tr>
                <td style='padding:10px;border-bottom:1px solid #eee;font-weight:bold;color:#333;'>Country:</td>
                <td style='padding:10px;border-bottom:1px solid #eee;color:#555;'>${
                  country || "Not provided"
                }</td>
              </tr>
              <tr>
                <td style='padding:10px;border-bottom:1px solid #eee;font-weight:bold;color:#333;'>Requirement:</td>
                <td style='padding:10px;border-bottom:1px solid #eee;color:#555;white-space:pre-wrap;'>${requirement}</td>
              </tr>
              <tr>
                <td style='padding:10px;border-bottom:1px solid #eee;font-weight:bold;color:#333;'>Source Page:</td>
                <td style='padding:10px;border-bottom:1px solid #eee;color:#555;'>${
                  sourcePage || "Not provided"
                }</td>
              </tr>
              <tr>
                <td style='padding:10px;font-weight:bold;color:#333;'>IP Address:</td>
                <td style='padding:10px;color:#555;'>${
                  req.ip || "Not available"
                }</td>
              </tr>
            </table>
            <p style='margin-top:20px;color:#777;font-size:14px;'>Submission Date: ${new Date().toLocaleString()}</p>
          </div>
        </div>
      `,
    };

    // User email content
    const userMailOptions = {
      from: emailUser,
      to: email,
      subject: "Thank You for Contacting T-IMOEXO",
      html: `
        <div style='font-family:Arial,sans-serif;margin:0;padding:20px;background-color:#f5f7fa;'>
          <div style='max-width:600px;margin:0 auto;background:white;border-radius:10px;box-shadow:0 4px 12px rgba(0,0,0,0.1);padding:30px;text-align:center;'>
            <h2 style='color:#0D9488;margin-top:0;'>Thank You, ${name}!</h2>
            <p style='color:#555;font-size:16px;line-height:1.6;'>We received your inquiry and will respond within 24 hours.</p>
            <div style='margin:30px 0;'>
              <a href='https://www.t-imoexo.com' style='display:inline-block;padding:12px 30px;background:linear-gradient(to right, #1E3A8A, #0D9488);color:white;text-decoration:none;border-radius:6px;font-weight:bold;'>Visit Our Website</a>
            </div>
            <p style='color:#777;font-size:14px;margin-top:30px;'>If you have any urgent questions, feel free to call us at +91 82374 39036</p>
          </div>
        </div>
      `,
    };

    // Send emails
    await transporter.sendMail(adminMailOptions);
    await transporter.sendMail(userMailOptions);

    res.json({
      success: true,
      message:
        "Thank you for contacting us! We've received your message and sent a confirmation to your email.",
    });
  } catch (error) {
    console.error("Contact form error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to process contact form submission",
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
