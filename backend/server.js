require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Company = require('./models/Company');
const HR = require('./models/HR');
const Visit = require('./models/Visit');

const authRoutes = require('./routes/authRoutes');
const companyRoutes = require('./routes/companyRoutes');
const hrRoutes = require('./routes/hrRoutes');
const visitRoutes = require('./routes/visitRoutes');
const statsRoutes = require('./routes/statsRoutes');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ success: true, message: 'RTU API Running' }));
app.use('/api/auth', authRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/hr', hrRoutes);
app.use('/api/visits', visitRoutes);
app.use('/api/stats', statsRoutes);

async function seedInitialData() {
  const adminEmail = 'admin@rtu.ac.in';
  const adminExists = await User.findOne({ email: adminEmail });
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await User.create({
      name: 'RTU Placement Admin',
      email: adminEmail,
      password: hashedPassword,
      branch: 'CSE',
      passingYear: 2026,
      role: 'admin',
    });
    console.log('Seeded Admin -> Email: admin@rtu.ac.in | Pass: admin123');
  }

  const companyCount = await Company.countDocuments();
  if (companyCount === 0) {
    const tcs = await Company.create({
      name: 'Tata Consultancy Services (TCS)',
      industry: 'IT / Software',
      website: 'https://www.tcs.com',
      location: 'Jaipur / Pan India',
      description: 'Leading global IT services, consulting and business solutions organization.',
      packageLPA: 7.0,
      minCGPA: 6.5,
      backlogAllowed: false,
      eligibleBranches: ['CSE', 'IT', 'ECE', 'EE', 'ME', 'CE'],
      roles: ['Ninja Developer', 'Digital Software Engineer'],
      selectionRounds: ['Online Aptitude & Coding Test', 'Technical Interview', 'HR Interview'],
      lastVisitYear: 2025,
    });

    await HR.create({
      company: tcs._id,
      name: 'Priya Sharma',
      designation: 'Campus Recruitment Lead',
      email: 'priya.hr@example.com',
      phone: '+91-9876543210',
      linkedin: 'https://linkedin.com',
    });

    await Visit.create({
      company: tcs._id,
      year: 2025,
      studentsSelected: 42,
      highestPackageLPA: 7.0,
      notes: 'Conducted online test followed by virtual interviews.',
    });

    console.log('Seeded Sample Company: TCS');
  }
}

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB Connected Successfully');
    await seedInitialData();
    app.listen(PORT, () => console.log(`Backend Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB Connection Error:', err.message);
  });