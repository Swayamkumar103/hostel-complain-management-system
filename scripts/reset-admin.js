// Run this script anytime with: node scripts/reset-admin.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Read .env.local manually
function loadEnv() {
  const envPath = path.resolve(__dirname, '../.env.local');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    content.split('\n').forEach(line => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let val = match[2] || '';
        if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
        if (val.startsWith("'") && val.endsWith("'")) val = val.slice(1, -1);
        process.env[key] = val.trim();
      }
    });
  }
}

loadEnv();

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI || MONGODB_URI.includes('your_username')) {
  console.error('\n❌ ERROR: Please configure a real MONGODB_URI in .env.local first!\n');
  process.exit(1);
}

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true, lowercase: true },
    password: String,
    role: String,
    approvalStatus: String,
    isActive: Boolean,
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function resetAdmin() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected!');

    const hashedPassword = await bcrypt.hash('admin123', 12);

    const admin = await User.findOneAndUpdate(
      { email: 'admin@hostelfix.com' },
      {
        name: 'Super Admin',
        email: 'admin@hostelfix.com',
        password: hashedPassword,
        role: 'admin',
        approvalStatus: 'approved',
        isActive: true,
      },
      { upsert: true, new: true }
    );

    console.log('\n=============================================');
    console.log('✅ Admin Account is READY!');
    console.log('---------------------------------------------');
    console.log('Email:    admin@hostelfix.com');
    console.log('Password: admin123');
    console.log('Role:     admin');
    console.log('Status:   approved & active');
    console.log('=============================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Error resetting admin:', err.message);
    process.exit(1);
  }
}

resetAdmin();
