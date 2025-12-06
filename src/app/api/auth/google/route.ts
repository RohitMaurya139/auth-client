import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { generateToken } from '@/utils/jwt';

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.redirect(new URL('/login?error=google_auth_failed', request.url));
    }

    await connectDB();
    
    const email = session.user.email;
    const name = session.user.name || email.split('@')[0];
    
    // Check if user exists, if not create one
    let user = await User.findOne({ email });

    if (!user) {
      // Create new user with Google credentials
      // Generate a random password (not used for Google auth)
      const randomPassword = Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-12);
      
      user = await User.create({
        name,
        email,
        password: randomPassword, // Not used for Google auth, but required by schema
      });
    }

    // Generate JWT token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
    });

    // Redirect to dashboard with token stored in localStorage
    const response = NextResponse.redirect(new URL('/dashboard?auth=google', request.url));
    
    // Store token in cookie as backup
    response.cookies.set('auth-token', token, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    // Also pass token via query param for client-side localStorage
    const redirectUrl = new URL('/dashboard', request.url);
    redirectUrl.searchParams.set('token', token);
    
    return NextResponse.redirect(redirectUrl);
  } catch (error: any) {
    console.error('Google auth error:', error);
    return NextResponse.redirect(new URL('/login?error=auth_error', request.url));
  }
}
