import Borrow from '../models/Borrow.js';
import Book from '../models/Book.js';

export async function borrow(req,res){
  const { bookId } = req.body;
  const book = await Book.findById(bookId);
  if(!book) return res.status(404).json({ error: 'Book not found' });
  if(book.copiesAvailable<=0) return res.status(400).json({ error: 'No copies available' });
  const dueAt = new Date(Date.now()+14*24*60*60*1000);
  await Borrow.create({ user: req.user.id, book: bookId, dueAt });
  book.copiesAvailable -= 1;
  if(book.copiesAvailable<=0) book.status='unavailable';
  await book.save();
  res.json({ ok:true });
}

export async function returnBook(req,res){
  const loan = await Borrow.findOne({ _id:req.params.id, user:req.user.id, status:'borrowed' }).populate('book');
  if(!loan) return res.status(404).json({ error:'Loan not found' });
  loan.status='returned'; loan.returnedAt=new Date(); await loan.save();
  loan.book.copiesAvailable += 1; loan.book.status='available'; await loan.book.save();
  res.json({ ok:true });
}

export async function myHistory(req,res){
  const loans = await Borrow.find({ user:req.user.id }).sort({ createdAt:-1 }).populate('book').lean();
  res.json(loans);
}
