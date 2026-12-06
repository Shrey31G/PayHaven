import bcrypt from 'bcrypt';
import CredentialsProvider from 'next-auth/providers/credentials';
import type { NextAuthOptions } from 'next-auth';
import db from "@repo/db/client";
import { resetDemoData } from "@repo/db/demo";

// In production NextAuth refuses to run without a secret, which is what we want.
// The fallback exists only so local development works without extra setup.
export const authSecret =
    process.env.JWT_SECRET ?? (process.env.NODE_ENV === "production" ? undefined : "payhaven-local-dev-secret");

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: 'Credentials',
            credentials: {
                phone: { label: "Phone number", type: "text", placeholder: "123456789" },
                password: { label: "Password", type: "password" },
                demo: { label: "Demo", type: "hidden" }
            },
            async authorize(credentials) {
                // "Try the demo": rebuild the demo account's data, then sign in as it.
                if (credentials?.demo === "true") {
                    const demo = await resetDemoData(db);
                    return {
                        id: demo.id.toString(),
                        name: demo.name,
                        email: demo.email,
                        number: demo.number
                    };
                }

                if (!credentials?.phone || !credentials?.password) {
                    return null;
                }

                // Only check for existing user - don't create new ones
                const existingUser = await db.user.findFirst({
                    where: {
                        number: credentials.phone
                    }
                });

                if (!existingUser) {
                    return null; // User doesn't exist - they should sign up first
                }

                const passwordValidation = await bcrypt.compare(credentials.password, existingUser.password);
                if (!passwordValidation) {
                    return null; // Wrong password
                }

                return {
                    id: existingUser.id.toString(),
                    name: existingUser.name,
                    email: existingUser.email,
                    number: existingUser.number
                };
            }
        })
    ],
    pages: {
        signIn: '/auth/signin',
    },
    secret: authSecret,
    callbacks: {
        async session({ token, session }) {
            session.user.id = token.sub;
            session.user.number = token.number;
            return session;
        },
        async jwt({ token, user }) {
            if (user) {
                token.number = user.number;
            }
            return token;
        }
    }
};
