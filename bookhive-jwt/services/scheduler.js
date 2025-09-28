import cron from 'node-cron';
import Borrow from '../models/Borrow.js';
import User from '../models/User.js';
import Book from '../models/Book.js';
import { sendEmail } from './email.js';
import { sendSMS } from './sms.js';

cron.schedule('0 9 * * *', async () => {
  try {
    const now = new Date();
    const soon = new Date(Date.now() + 48*60*60*1000);
    const borrows = await Borrow.find({ status:'borrowed', dueAt:{ $gte: now, $lte: soon } }).populate('user book');
    for(const loan of borrows){
      const u = loan.user, b = loan.book;
      if(u?.notifications?.email){
        await sendEmail(u.email, `Due soon: ${b.title}`, `<p>Hi ${u.name},</p><p>Your book <b>${b.title}</b> is due on <b>${loan.dueAt.toDateString()}</b>.</p>`);
      }
      if(u?.notifications?.sms && u?.notifications?.phone){
        await sendSMS(u.notifications.phone, `Reminder: ${b.title} due ${loan.dueAt.toDateString()}`);
      }
    }
  } catch(e){ console.error('[scheduler]', e.message); }
});
