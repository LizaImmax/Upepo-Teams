import { withAuth } from "next-auth/middleware";
import { NextRequest } from "next/server";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/teams/:path*",
    "/projects/create",
    "/portfolio/:path*",
    "/admin/:path*",
    "/users/:path*",
  ],
};

export default withAuth(
  function middleware(req: NextRequest) {
    // This function runs if the JWT token is valid
    return;
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/auth/signin",
    },
  }
);
