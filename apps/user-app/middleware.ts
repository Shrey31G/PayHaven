import { withAuth } from "next-auth/middleware";

// Uses the NextAuth session (a signed JWT cookie) instead of a hand-made cookie,
// so every way of signing in works and the cookie cannot be forged.
export default withAuth({
    pages: { signIn: "/auth/signin" },
    secret: process.env.JWT_SECRET ?? (process.env.NODE_ENV === "production" ? undefined : "payhaven-local-dev-secret"),
});

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/add-money/:path*",
        "/send/:path*",
        "/transactions/:path*",
    ],
};
