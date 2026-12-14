require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const { connectDB, getConnectionMode } = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const User = require('./models/User');
const seedDatabase = require('./seed/seedData');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const listingRoutes = require('./routes/listingRoutes');
const collectionRoutes = require('./routes/collectionRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const communityRoutes = require('./routes/communityRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const fs = require('fs');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'EcoCycle API',
    dbMode: getConnectionMode(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/notifications', notificationRoutes);

const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
if (
  (process.env.NODE_ENV === 'production' ||
    process.env.SERVE_FRONTEND === 'true') &&
  fs.existsSync(frontendDist)
) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    const autoSeed = process.env.AUTO_SEED !== 'false';
    if (autoSeed) {
      const userCount = await User.countDocuments();
      if (userCount === 0) {
        console.log('Empty database detected. Seeding EcoCycle demonstration data...');
        await seedDatabase({ clearExisting: false });
      }
    }

    app.listen(PORT, () => {
      console.log(`EcoCycle backend listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start EcoCycle backend:', err);
    process.exit(1);
  }
}

startServer();
