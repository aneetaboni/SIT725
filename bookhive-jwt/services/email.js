import nodemailer from 'nodemailer';
export function getTransport(){
  if(!process.env.SMTP_HOST) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT||587),
    secure: String(process.env.SMTP_SECURE||'false')==='true',
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined
  });
}
export async function sendEmail(to, subject, html){
  const t = getTransport();
  if(!t) { console.warn('[email] SMTP not configured'); return; }
  await t.sendMail({ from: process.env.EMAIL_FROM||'BookHive <no-reply@bookhive.local>', to, subject, html });
}
