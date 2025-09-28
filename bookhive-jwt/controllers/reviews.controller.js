import Review from '../models/Review.js';
import Book from '../models/Book.js';
import mongoose from 'mongoose';

export async function listByBook(req,res){
  const { bookId } = req.params;
  const items = await Review.find({ book: bookId }).populate('user','name').lean();
  res.json(items);
}
export async function create(req,res){
  const { bookId, rating, comment } = req.body;
  const rv = await Review.create({ user:req.user.id, book:bookId, rating, comment });
  const agg = await Review.aggregate([{ $match:{ book: rv.book } }, { $group:{ _id:'$book', avg:{ $avg:'$rating' } } }]);
  const avg = Math.round((agg[0]?.avg || 0)*10)/10;
  await Book.findByIdAndUpdate(bookId, { avgRating: avg });
  res.status(201).json(rv);
}
export async function update(req,res){
  const { id } = req.params;
  const rv = await Review.findOneAndUpdate({ _id:id, user:req.user.id }, req.body, { new:true });
  if(!rv) return res.status(404).json({ error:'Not found' });
  res.json(rv);
}
export async function remove(req,res){
  const { id } = req.params;
  const rv = await Review.findOneAndDelete({ _id:id, user:req.user.id });
  if(!rv) return res.status(404).json({ error:'Not found' });
  res.json({ ok:true });
}
