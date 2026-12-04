import nodemailer from "nodemailer";
import dns from "dns";

// Force IPv4 resolution to prevent IPv6 ENETUNREACH errors on hosts without IPv6 routing
if (dns.setDefaultResultOrder) {
    dns.setDefaultResultOrder("ipv4first");
}

const ipv4Lookup = (hostname, options, cb) => {
    dns.lookup(hostname, { family: 4 }, cb);
};

function createSmtpTransporter() {
    const user = process.env.EMAIL_USER || process.env.GOOGLE_USER;
    const pass = process.env.EMAIL_PASS || process.env.GMAIL_APP_PASSWORD;

    if (user && pass) {
        const host = process.env.SMTP_HOST || "smtp.gmail.com";
        const port = Number(process.env.SMTP_PORT) || 465;
        const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465;

        return nodemailer.createTransport({
            host,
            port,
            secure,
            family: 4,
            lookup: ipv4Lookup,
            auth: { user, pass },
            connectionTimeout: 8000,
            socketTimeout: 8000,
        });
    }

    if (
        process.env.GOOGLE_USER &&
        process.env.GOOGLE_CLIENT_ID &&
        process.env.GOOGLE_CLIENT_SECRET &&
        process.env.GOOGLE_REFRESH_TOKEN
    ) {
        return nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 465,
            secure: true,
            family: 4,
            lookup: ipv4Lookup,
            auth: {
                type: "OAuth2",
                user: process.env.GOOGLE_USER,
                clientId: process.env.GOOGLE_CLIENT_ID,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
            },
            connectionTimeout: 8000,
            socketTimeout: 8000,
        });
    }

    return null;
}

export async function sendEmail({ to, subject, html, text }) {
    const transporter = createSmtpTransporter();

    if (!transporter) {
        throw new Error("SMTP email credentials (EMAIL_USER and EMAIL_PASS) are not configured.");
    }

    const senderName = process.env.EMAIL_SENDER_NAME || "CodeReview";
    const senderEmail = process.env.EMAIL_USER || process.env.GOOGLE_USER;

    const details = await transporter.sendMail({
        from: `"${senderName}" <${senderEmail}>`,
        to,
        subject,
        html,
        text,
    });

    console.log("[Email] Sent successfully via free SMTP:", details?.messageId);
    return details;
}
