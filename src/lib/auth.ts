import { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { generateToken } from '@/utils/jwt';

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google') {
        try {
          await connectDB();

          const { email, name } = user;

          if (!email) {
            return false;
          }

          // Check if user exists, if not create one
          let dbUser = await User.findOne({ email });

          if (!dbUser) {
            // Create new user with Google credentials
            // Generate a random password (not used for Google auth)
            const randomPassword = Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-12);
            
            dbUser = await User.create({
              name: name || email.split('@')[0],
              email,
              password: randomPassword, // Not used for Google auth, but required by schema
            });
          }

          return true;
        } catch (error) {
          console.error('Error in signIn callback:', error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (account?.provider === 'google' && user?.email) {
        try {
          await connectDB();
          const dbUser = await User.findOne({ email: user.email });

          if (dbUser) {
            const jwtToken = generateToken({
              userId: dbUser._id.toString(),
              email: dbUser.email,
            });
            token.accessToken = jwtToken;
            token.userId = dbUser._id.toString();
          }
        } catch (error) {
          console.error('Error in JWT callback:', error);
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token?.accessToken) {
        session.accessToken = token.accessToken as string;
        session.userId = token.userId as string;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // After Google sign-in, redirect to our custom handler
      if (url.includes('/api/auth')) {
        return `${baseUrl}/api/auth/google`;
      }
      return url.startsWith(baseUrl) ? url : baseUrl;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET,
};

