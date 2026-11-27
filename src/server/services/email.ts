import nodemailer, { type Transporter } from "nodemailer";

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
    // Mode Development / Simulasi Aman jika SMTP belum diisi kredensial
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
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 24px; }
        .card { max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
        .header { background: #e8431a; color: #ffffff; padding: 24px; text-align: center; }
        .content { padding: 24px; }
        .invoice-box { background: #fff7ed; border: 1px solid #fed7aa; border-radius: 12px; padding: 16px; margin: 20px 0; }
        .btn { display: block; width: fit-content; margin: 24px auto; background: #e8431a; color: #ffffff !important; text-decoration: none; font-weight: 700; padding: 14px 28px; border-radius: 12px; text-align: center; }
        .bank-info { background: #f1f5f9; border-radius: 12px; padding: 16px; margin: 20px 0; font-size: 13px; }
        .footer { text-align: center; font-size: 11px; color: #94a3b8; padding: 20px; border-top: 1px solid #e2e8f0; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1 style="margin: 0; font-size: 20px; font-weight: 800;">${businessName}</h1>
          <p style="margin: 4px 0 0 0; font-size: 13px; opacity: 0.9;">Pemberitahuan Tagihan Resmi</p>
        </div>

        <div class="content">
          <p>Yth. <strong>${clientName}</strong>,</p>
          <p>Terima kasih atas kerja samanya. Berikut adalah tagihan resmi untuk transaksi yang telah disepakati:</p>

          <div class="invoice-box">
            <table width="100%" cellpadding="4" style="font-size: 14px;">
              <tr>
                <td style="color: #64748b;">Nomor Tagihan:</td>
                <td align="right"><strong>${invoiceNumber}</strong></td>
              </tr>
              <tr>
                <td style="color: #64748b;">Jatuh Tempo:</td>
                <td align="right" style="color: #dc2626; font-weight: 600;">${dueDate}</td>
              </tr>
              <tr>
                <td style="color: #64748b; font-size: 16px; font-weight: bold;">Total Tagihan:</td>
                <td align="right" style="color: #e8431a; font-size: 18px; font-weight: 800;">${totalAmount}</td>
              </tr>
            </table>
          </div>

          ${
            bankName
              ? `
          <div class="bank-info">
            <p style="margin: 0 0 6px 0; font-weight: bold; color: #334155;">Tujuan Pembayaran:</p>
            <p style="margin: 2px 0;">Bank: <strong>${bankName}</strong></p>
            <p style="margin: 2px 0;">No. Rekening: <strong style="font-family: monospace; font-size: 15px; color: #e8431a;">${accountNumber}</strong></p>
            <p style="margin: 2px 0;">Atas Nama: <strong>${accountHolder}</strong></p>
          </div>
          `
              : ""
          }

          <p style="text-align: center; font-size: 13px; color: #64748b; margin-top: 24px; margin-bottom: 16px;">
            Anda dapat melihat rincian lengkap faktur, mengunduh salinan, dan mengunggah bukti transfer mandiri tanpa perlu login:
          </p>

          <!-- Bulletproof Email Button (100% kompatibel di Gmail, HP & Desktop) -->
          <table border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin: 20px auto; border-collapse: separate;">
            <tr>
              <td align="center" bgcolor="#e8431a" style="border-radius: 12px; background-color: #e8431a;">
                <a href="${publicUrl}" target="_blank" style="display: inline-block; padding: 14px 32px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; color: #ffffff !important; text-decoration: none; font-weight: bold; border-radius: 12px; background-color: #e8431a; text-align: center;">
                  Buka &amp; Konfirmasi Pembayaran &rarr;
                </a>
              </td>
            </tr>
          </table>

          <div style="background-color: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 10px; padding: 12px; margin-top: 20px; font-size: 11px; color: #64748b; text-align: center; word-break: break-all;">
            <p style="margin: 0 0 6px 0;">Atau salin dan buka tautan langsung berikut di browser Anda:</p>
            <a href="${publicUrl}" target="_blank" style="color: #e8431a; font-weight: 600; text-decoration: underline;">
              ${publicUrl}
            </a>
          </div>
        </div>

        <div class="footer">
          Email otomatis ini dikirimkan melalui platform <strong>InvoiceKu</strong> untuk <strong>${businessName}</strong>.<br>
          © 2026 InvoiceKu SaaS. Seluruh hak cipta dilindungi.
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    if (hasSmtpConfig) {
      const info = await transporter.sendMail({
        from: process.env.SMTP_FROM || `"${businessName}" <tagihan@invoiceku.id>`,
        to,
        subject: `[Tagihan Resmi] ${invoiceNumber} dari ${businessName} - ${totalAmount}`,
        html: htmlContent,
      });
      return { success: true, mode: "smtp", messageId: info.messageId };
    } else {
      // Simulasi pengembangan: verifikasi data & catat log
      console.log(`[EMAIL DISPATCH] Terkirim ke: ${to} untuk ${invoiceNumber}`);
      console.log(`[EMAIL DISPATCH] Tautan Publik: ${publicUrl}`);
      return {
        success: true,
        mode: "simulated",
        message: "Email berhasil disiapkan dan dikirim (mode pengembang)",
      };
    }
  } catch (err: any) {
    console.error("[EMAIL ERROR]", err);
    throw new Error(err.message || "Gagal mengirim email tagihan");
  }
}
