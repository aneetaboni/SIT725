import express from 'express';
import path from 'path';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { connectDB } from './db/connect.js';
import { errorHandler } from './middleware/error.js';

import apiAuth from './routes/api.auth.js';
import apiBooks from './routes/api.books.js';
import apiBorrows from './routes/api.borrows.js';
import apiReviews from './routes/api.reviews.js';

import './services/scheduler.js';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

dotenv.config();
const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Security & parsing
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// CORS
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || '*', credentials: false }));

// Views & static
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// Pages
app.get('/', (_req,res)=>res.render('index',{ hideNavLinks: true }));
app.get('/auth/login', (_req,res)=>res.render('login'));
app.get('/auth/signup', (_req,res)=>res.render('signup'));
app.get('/dashboard', (_req,res)=>res.render('dashboard'));
app.get('/books', (_req,res)=>res.render('books'));
app.get('/books/add', (_req,res)=>res.render('book-add'));
app.get('/books/:id', (_req,res)=>res.render('book-detail'));
app.get('/admin', (_req,res)=>res.render('admin'));
app.get('/loans', (_req,res)=>res.render('loans'));

// API
app.use('/api/auth', apiAuth);
app.use('/api/books', apiBooks);
app.use('/api/borrows', apiBorrows);
app.use('/api/reviews', apiReviews);

// Errors
app.use(errorHandler);

const port = process.env.PORT || 8000;
const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bookhivejwt';

connectDB(uri).then(async () => {
  // Seed fixed admin if not exists
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@bookhive.local';
  const pwd = process.env.SEED_ADMIN_PASSWORD || 'admin123';
  let u = await User.findOne({ email });
  if(!u){
    const passwordHash = await bcrypt.hash(pwd, 10);
    u = await User.create({ name:'Admin', email, passwordHash, role:'admin' });
    console.log(`✅ Admin created: ${email} / ${pwd}`);
  }
  app.listen(port, () => console.log(`🚀 Server running at http://localhost:${port}`));
});
