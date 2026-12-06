import { authOptions } from "../../../lib/auth";
import NextAuth from "next-auth";

// The demo sign-in resets the demo data first; give it room on a cold start.
export const maxDuration = 30;

const handler = NextAuth(authOptions);

export {handler as GET, handler as POST}
