import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
    interface Session {
        user: {
            id?: string;
            number?: string;
            name?: string | null;
            email?: string | null;
            image?: string | null;
        };
    }
    interface User {
        number?: string;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        number?: string;
    }
}
