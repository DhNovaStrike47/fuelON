import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import orgRoutes from './routes/organizations.js';
import teamRoutes from './routes/team.js';
import orderRoutes from './routes/orders.js';
import invoiceRoutes from './routes/invoices.js';
import paymentRoutes from './routes/payments.js';
import reportRoutes from './routes/reports.js';
import logRoutes from './routes/logs.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'FuelON API is running' }));
app.use('/api/auth', authRoutes);
app.use('/api/organizations', orgRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/logs', logRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ message: 'Already exists' });
  if (['ValidationError', 'CastError'].includes(err.name)) {
    return res.status(400).json({ message: err.message });
  }
  console.error(err);
  res.status(err.status || 500).json({ message: err.status ? err.message : 'Server error' });
});

await connectDB();
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));