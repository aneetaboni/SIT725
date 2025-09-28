import twilio from 'twilio';
export function getClient(){
  if(!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) return null;
  return twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}
export async function sendSMS(to, body){
  const c = getClient();
  if(!c) { console.warn('[sms] Twilio not configured'); return; }
  await c.messages.create({ from: process.env.TWILIO_FROM, to, body });
}
