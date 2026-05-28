import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: "admin" | "member";
      forcePasswordChange: boolean;
    };
    sessionVersion?: number;
  }

  interface User {
    role: "admin" | "member";
    sessionVersion: number;
    forcePasswordChange: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: "admin" | "member";
    sessionVersion?: number;
    forcePasswordChange?: boolean;
  }
}
