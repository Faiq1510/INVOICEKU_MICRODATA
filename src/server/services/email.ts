import nodemailer, { type Transporter } from "nodemailer";

interface EmailAttachment {
  filename: string;
  content: Buffer;
  contentType?: string;
}

interface SendInvoiceEmailOptions {
  to: string;
  clientName: string;
  businessName: string;
  invoiceNumber: string;
  totalAmount: string;
  dueDate: string;
  publicUrl: string;
  bankName?: string;
  accountNumber?: string;
  accountHolder?: string;
  items?: { title: string; qty: number; unit: string; amount: string }[];
  attachments?: EmailAttachment[];
}

export async function sendInvoiceEmail(options: SendInvoiceEmailOptions) {
  const {
    to,
    clientName,
    businessName,
    invoiceNumber,
    totalAmount,
    dueDate,
    publicUrl,
    bankName,
    accountNumber,
    accountHolder,
    attachments,
  } = options;

  const hasSmtpConfig =
    Boolean(process.env.SMTP_USER) && Boolean(process.env.SMTP_PASS);

  let transporter: Transporter;

  if (hasSmtpConfig) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: parseInt(process.env.SMTP_PORT || "587", 10),
      secure: process.env.SMTP_PORT === "465",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      auth: {
        user: "ethereal.test@ethereal.email",
        pass: "ethereal_pass",
      },
      tls: { rejectUnauthorized: false },
    });
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Tagihan ${invoiceNumber}</title>
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8F9FF; color: #111C2D; margin: 0; padding: 24px;">
      <div style="max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 12px rgba(10, 37, 64, 0.06);">
        <div style="background: #0a2540; color: #ffffff; padding: 24px; text-align: center;">
          <h1 style="margin: 0; font-size: 20px; font-weight: 800;">${businessName}</h1>
          <p style="margin: 4px 0 0 0; font-size: 13px; color: #BAE6FD;">Pemberitahuan Tagihan Resmi</p>
        </div>

        <div style="padding: 24px;">
          <p style="margin-top: 0;">Yth. <strong>${clientName}</strong>,</p>
          <p style="color: #475569; line-height: 1.6;">Terima kasih atas kerja samanya. Berikut adalah tagihan resmi untuk transaksi yang telah disepakati:</p>

          <div style="background: #F0FAFF; border: 1px solid #BAE6FD; border-radius: 12px; padding: 16px; margin: 20px 0;">
            <table width="100%" cellpadding="4" style="font-size: 14px; border-collapse: collapse;">
              <tr>
                <td style="color: #64748b;">Nomor Tagihan:</td>
                <td align="right"><strong>${invoiceNumber}</strong></td>
              </tr>
              <tr>
                <td style="color: #64748b;">Jatuh Tempo:</td>
                <td align="right" style="color: #dc2626; font-weight: 600;">${dueDate}</td>
              </tr>
              <tr>
                <td style="color: #0a2540; font-size: 15px; font-weight: 700; padding-top: 8px;">Total Tagihan:</td>
                <td align="right" style="color: #00658D; font-size: 18px; font-weight: 800; padding-top: 8px;">${totalAmount}</td>
              </tr>
            </table>
          </div>

          ${
            bankName
              ? `
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin: 20px 0; font-size: 13px;">
            <p style="margin: 0 0 6px 0; font-weight: bold; color: #0a2540;">Tujuan Pembayaran:</p>
            <p style="margin: 2px 0;">Bank: <strong>${bankName}</strong></p>
            <p style="margin: 2px 0;">No. Rekening: <strong style="font-family: monospace; font-size: 15px; color: #00658D;">${accountNumber}</strong></p>
            <p style="margin: 2px 0;">Atas Nama: <strong>${accountHolder}</strong></p>
          </div>
          `
              : ""
          }

          <p style="text-align: center; font-size: 13px; color: #64748b; margin-top: 24px; margin-bottom: 16px;">
            Anda dapat melihat rincian lengkap faktur, mengunduh salinan PDF, dan mengunggah bukti transfer mandiri tanpa perlu login:
          </p>

          <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 24px 0;">
            <tr>
              <td align="center">
                <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                  <tr>
                    <td align="center" bgcolor="#00AEF0" style="border-radius: 12px;">
                      <a href="${publicUrl}" target="_blank" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 700; color: #ffffff; text-decoration: none; padding: 14px 28px; border: 1px solid #00AEF0; border-radius: 12px; display: inline-block; background-color: #00AEF0;">
                        Lihat Tagihan &amp; Bayar Sekarang
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>

          <p style="text-align: center; font-size: 11px; color: #64748b; word-break: break-all; margin-top: 12px;">
            Jika tombol di atas tidak dapat diklik, salin dan buka tautan berikut di browser Anda:<br />
            <a href="${publicUrl}" target="_blank" style="color: #00658D; text-decoration: underline;">${publicUrl}</a>
          </p>
        </div>

        <div style="text-align: center; font-size: 11px; color: #94a3b8; padding: 20px; border-top: 1px solid #e2e8f0;">
          Email ini dikirim secara otomatis oleh sistem tagihan digital <strong>${businessName}</strong> via <strong>InvoiceKu</strong>.
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || `"${businessName}" <no-reply@invoiceku.id>`,
      to,
      subject: `Tagihan ${invoiceNumber} dari ${businessName} (${totalAmount})`,
      html: htmlContent,
      attachments: attachments?.map((att) => ({
        filename: att.filename,
        content: att.content,
        contentType: att.contentType || "application/pdf",
      })),
    });

    return {
      success: true,
      messageId: info.messageId,
      simulated: !hasSmtpConfig,
    };
  } catch (error) {
    console.error("[EMAIL_SEND_ERROR]", error);
    if (!hasSmtpConfig) {
      return {
        success: true,
        messageId: "simulated-local-" + Date.now(),
        simulated: true,
      };
    }
    throw error;
  }
}
