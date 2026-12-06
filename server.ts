import "dotenv/config";
import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import hpp from "hpp";
// @ts-ignore
import xss from "xss-clean";
import nodemailer from "nodemailer";

function sanitizeSingleLine(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, maxLength);
}

function sanitizeMultiline(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface ContactPayload {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
}

async function sendContactEmail(payload: ContactPayload): Promise<"resend" | "smtp" | "unconfigured"> {
  const toEmail = process.env.CONTACT_TO_EMAIL || "denisalexandrescu8@gmail.com";
  const fromEmail = process.env.CONTACT_FROM_EMAIL || process.env.SMTP_USER || "onboarding@resend.dev";
  const subject = `Nuevo proyecto: ${payload.name} — ${payload.projectType}`;

  const textBody = [
    `Nombre: ${payload.name}`,
    `Correo: ${payload.email}`,
    `Tipo de encargo: ${payload.projectType}`,
    `Presupuesto orientativo: ${payload.budget}`,
    "",
    "Detalles del encargo:",
    payload.message,
  ].join("\n");

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #111827; line-height: 1.6;">
      <h2 style="margin-bottom: 16px; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px;">Nueva consulta desde denisalexandrescu.com</h2>
      <p><strong>Nombre:</strong> ${escapeHtml(payload.name)}</p>
      <p><strong>Correo:</strong> <a href="mailto:${escapeHtml(payload.email)}">${escapeHtml(payload.email)}</a></p>
      <p><strong>Tipo de encargo:</strong> ${escapeHtml(payload.projectType)}</p>
      <p><strong>Presupuesto orientativo:</strong> ${escapeHtml(payload.budget)}</p>
      <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
      <p style="white-space: pre-wrap;">${escapeHtml(payload.message)}</p>
    </div>
  `;

  // Option A: Resend HTTP API
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: payload.email,
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Resend API error");
      throw new Error(`Resend failed (${response.status}): ${errorText}`);
    }
    return "resend";
  }

  // Option B: SMTP via Nodemailer
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpHost && smtpUser && smtpPass) {
    const smtpPort = Number(process.env.SMTP_PORT) || 587;
    const smtpSecure = process.env.SMTP_SECURE === "true" || smtpPort === 465;

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      replyTo: payload.email,
      subject,
      text: textBody,
      html: htmlBody,
    });
    return "smtp";
  }

  return "unconfigured";
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.set("trust proxy", 1);

  // 1. Security Middlewares
  app.use(helmet({
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://ais-pre-*.run.app", "https://ais-dev-*.run.app", "https://*.google.com", "https://www.googletagmanager.com"],
        connectSrc: ["'self'", "https://ais-pre-*.run.app", "https://ais-dev-*.run.app", "https://*.google.com", "https://*.googleapis.com", "https://*.google-analytics.com"],
        imgSrc: ["'self'", "data:", "https://*.googleusercontent.com", "https://*.google.com", "https://ai.studio"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        frameSrc: ["'self'", "https://*.google.com", "https://*.youtube.com", "https://ai.studio"],
        frameAncestors: ["'self'", "https://*.google.com", "https://ai.studio", "https://*.run.app"],
      },
    },
    frameguard: false,
  }));

  app.use(cors());
  app.use(express.json({ limit: "16kb" }));
  app.use(hpp());
  app.use(xss());

  // 2. Rate Limiting
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { success: false, error: "Too many requests. Please try again later." },
    standardHeaders: true,
    legacyHeaders: false,
  });

  const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { success: false, error: "Demasiados intentos en poco tiempo. Espera unos minutos o escribe por WhatsApp." },
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use("/api", apiLimiter);

  // 3. API Routes
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/contact", contactLimiter, async (req, res) => {
    const body = req.body || {};

    // Silent honeypot check for bots
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return res.status(200).json({
        success: true,
        deliveryMode: "server",
      });
    }

    const name = sanitizeSingleLine(body.name, 120);
    const email = sanitizeSingleLine(body.email, 180);
    const projectType = sanitizeSingleLine(body.projectType, 120) || "Otro";
    const budget = sanitizeSingleLine(body.budget, 80) || "Aún por definir";
    const message = sanitizeMultiline(body.message, 4000);
    const language = body.language === "en" ? "en" : "es";

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        error: language === "en"
          ? "Please complete all required fields."
          : "Por favor, completa todos los campos obligatorios.",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: language === "en"
          ? "Please enter a valid email address."
          : "El correo electrónico introducido no tiene un formato válido.",
      });
    }

    try {
      const provider = await sendContactEmail({ name, email, projectType, budget, message });

      if (provider === "unconfigured") {
        return res.status(200).json({
          success: true,
          deliveryMode: "fallback",
          message: language === "en"
            ? "Direct server delivery is not configured yet. Please send your pre-filled message via email or WhatsApp."
            : "El envío directo por servidor aún no está configurado. Puedes enviar tu consulta pre-rellenada por correo o WhatsApp.",
        });
      }

      return res.status(200).json({
        success: true,
        deliveryMode: "server",
        message: language === "en"
          ? "Message received. I will reply within 24 hours."
          : "Mensaje recibido correctamente. Te responderé en menos de 24 horas.",
      });
    } catch (error) {
      console.error("[CONTACT DELIVERY ERROR]", error instanceof Error ? error.message : "Unknown error");
      return res.status(502).json({
        success: false,
        deliveryMode: "fallback",
        error: language === "en"
          ? "We could not deliver your email automatically. You can send it directly via your email app or WhatsApp."
          : "No se pudo entregar el correo automáticamente. Puedes enviarlo directamente desde tu correo o por WhatsApp.",
      });
    }
  });

  // 4. Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
