import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User, { IUser } from '@/models/User';
import { generateToken } from '@/utils/jwt';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const { googleId, email, name, picture } = await request.json();

    if (!googleId || !email || !name) {
      return NextResponse.json(
        { error: 'Missing required Google user information' },
        { status: 400 }
      );
    }

    // Find or create user
    let user = await User.findOne({ email }).select('+password');

    if (user) {
      // User exists - update Google ID if not set
      if (!user.googleId) {
        user.googleId = googleId;
        user.provider = 'google';
        await user.save();
      }
    } else {
      // Create new user with Google OAuth
      user = await User.create({
        name,
        email: email.toLowerCase(),
        googleId,
        provider: 'google',
      });
    }

    // Generate JWT token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
    });

    return NextResponse.json(
      {
        message: 'Google authentication successful',
        token,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          provider: user.provider,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Google callback error:', error);
    
    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'Email already exists with different provider' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

