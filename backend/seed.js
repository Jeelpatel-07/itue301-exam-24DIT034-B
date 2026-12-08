import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Doctor from './models/Doctor.js';
import User from './models/User.js';

dotenv.config();

const SEED_DOCTORS = [
  {
    name: 'Dr. Rahul Shah',
    specialization: 'Cardiologist',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Patel',
    specialization: 'Dermatologist',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Amit Mehta',
    specialization: 'General Physician',
    consultationFee: 400,
    isAvailable: false,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    for (const doctorData of SEED_DOCTORS) {
      await Doctor.updateOne(
        { name: doctorData.name, specialization: doctorData.specialization },
        { $setOnInsert: doctorData },
        { upsert: true }
      );
    }

    const doctorEmail = 'doctor@medislot.com';
    const existingDoctorUser = await User.findOne({ email: doctorEmail });
    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash('Doctor@123', 10);
      await User.create({
        name: 'Dr. Rahul Shah',
        email: doctorEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Seeded doctor user account: doctor@medislot.com');
    } else {
      console.log('Doctor user account already exists: doctor@medislot.com');
    }

    const doctors = await Doctor.find(
      {},
      'name specialization consultationFee isAvailable'
    ).lean();
    console.log('Seeded doctors in MongoDB:', doctors);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
