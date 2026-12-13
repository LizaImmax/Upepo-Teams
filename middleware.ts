import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// Browsing teams, projects and mentors is public; creating, editing and
// personal pages require sign-in. /admin additionally requires the ADMIN role.
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/teams/create",
    "/teams/:id/edit",
    "/teams/:id/members",
    "/projects/create",
    "/projects/:id/edit",
    "/portfolio/:path*",
    "/mentors/:id/request",
    "/mentors/:id/book",
    "/mentorship/:path*",
    "/admin/:path*",
    "/users/:path*",
    "/settings",
    "/settings/:path*",
    "/notifications",
    "/feedback",
  ],
};

export default withAuth(
  function middleware(req) {
    if (req.nextUrl.pathname.startsWith("/admin") && req.nextauth.token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return NextResponse.next();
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
