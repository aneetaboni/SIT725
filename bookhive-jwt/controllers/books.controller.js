import mongoose from 'mongoose';
import Book from '../models/Book.js';

export async function list(req,res){
  const q = (req.query.q || '').trim();
  const available = req.query.available === '1';
  const minRating = Number(req.query.minRating || 0);
  const sort = (req.query.sort || 'created').toLowerCase();
  const filter = {};
  if(q) filter.$or = [{ title: new RegExp(q,'i') }, { author: new RegExp(q,'i') }];
  if(available) filter.copiesAvailable = { $gt: 0 };
  if(minRating>0) filter.avgRating = { $gte: minRating };
  const sortMap = { title:{title:1}, rating:{avgRating:-1}, created:{createdAt:-1} };
  const books = await Book.find(filter).sort(sortMap[sort]||sortMap.created).lean();
  res.json(books);
}

export async function getOne(req,res){
  const { id } = req.params;
  if(!mongoose.Types.ObjectId.isValid(id)) return res.status(404).json({ error:'Invalid id' });
  const b = await Book.findById(id).lean();
  if(!b) return res.status(404).json({ error:'Not found' });
  res.json(b);
}

export async function create(req,res){
  const { title, author, isbn, copiesTotal=1 } = req.body;
  const copies = Math.max(1, Number(copiesTotal));
  const b = await Book.create({ title, author, isbn, copiesTotal: copies, copiesAvailable: copies, status: copies>0?'available':'unavailable' });
  res.status(201).json(b);
}
export async function update(req,res){
  const { id } = req.params;
  const data = req.body;
  const b = await Book.findByIdAndUpdate(id, data, { new:true });
  if(!b) return res.status(404).json({ error:'Not found' });
  res.json(b);
}
export async function remove(req,res){
  const { id } = req.params;
  await Book.findByIdAndDelete(id);
  res.json({ ok:true });
}
