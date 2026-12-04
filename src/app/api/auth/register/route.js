import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Hostel from '@/models/Hostel';
import { signToken } from '@/lib/auth';
import { createNotification } from '@/lib/notifications';

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();
    const { name, email, password, phone, role, hostelId, roomNumber, specialization } = body;

    // Basic validation
    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { error: 'Name, email, password and role are required' },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 400 }
      );
    }

    // Only allow these roles to register through public form
    const allowedRoles = ['student', 'technician', 'warden'];
    if (!allowedRoles.includes(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 12);

    // Students are auto-approved, others need admin approval
    const approvalStatus = role === 'student' ? 'approved' : 'pending';

    // Build the user object
    const newUser = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      phone: phone || '',
      role,
      approvalStatus,
      hostel: hostelId || null,
      roomNumber: roomNumber || '',
      specialization: specialization || '',
    });

    await newUser.save(); // save data in Data base use save function form Mongoose module

    // If student, log them in automatically
    if (role === 'student') {
      const tokenPayload = {
        userId: newUser._id.toString(),
        email: newUser.email,
        role: newUser.role,
        name: newUser.name,
      };
      const token = signToken(tokenPayload);

      const response = NextResponse.json({
        message: 'Account created successfully',
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      });

      response.cookies.set('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60,
        path: '/',
      });

      return response;
    }

    // For technicians and wardens, tell them to wait for approval
    return NextResponse.json({
      message: 'Registration successful. Please wait for admin approval before logging in.',
    });
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
