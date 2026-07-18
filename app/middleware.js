import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = { 
  // This regex matches everything EXCEPT /login, /api, and static files
  matcher: ["/((?!login|api|_next/static|_next/image|favicon.ico|uploads).*)"]
};