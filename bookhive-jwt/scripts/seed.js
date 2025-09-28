import mongoose from 'mongoose';
import Book from '../models/Book.js';
import 'dotenv/config';

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bookhivejwt';
async function run(){
  await mongoose.connect(uri);
  await Book.deleteMany({});
  await Book.insertMany([
    { title:'Clean Code', author:'Robert C. Martin', copiesTotal:5, copiesAvailable:5, avgRating:4.6 },
    { title:'The Pragmatic Programmer', author:'Andrew Hunt, David Thomas', copiesTotal:2, copiesAvailable:2, avgRating:4.7 }
  ]);
  console.log('✅ Seeded books');
  await mongoose.disconnect();
}
run().catch(e=>{ console.error(e); process.exit(1); });
