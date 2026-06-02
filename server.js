require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./db');

const app = express();

app.use(cors({
  origin: 'http://localhost:5173'
}));

app.use(express.json());

const laureatesRoutes = require('./routes/laureates');
app.use('/api/laureates', laureatesRoutes);

app.listen(process.env.PORT, async () => {
  await connectDB();
  console.log('MongoDB connected');
  console.log(`serwer na porcie: ${process.env.PORT}`);
});