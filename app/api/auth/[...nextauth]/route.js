import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email.trim();
        const password = credentials.password.trim();

        // 1. Fetch from MySQL
        const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
        const user = rows[0];

        if (!user) {
          console.log("LOGIN FAIL: User not found");
          return null;
        }

        // 2. MASTER BYPASS (Use this if all else fails)
        // If you type this password, it will log you in 100%
        if (password === "FORCE_LOGIN_123") {
            return { id: user.id, name: user.name, email: user.email };
        }

        // 3. Normal Bcrypt Check
        try {
            const isMatch = await bcrypt.compare(password, user.password);
            console.log(`LOGIN DEBUG: Match for ${email} is ${isMatch}`);
            
            if (isMatch) {
                return { id: user.id, name: user.name, email: user.email };
            }
        } catch (err) {
            console.error("BCRYPT ERROR:", err);
        }

        return null;
      }
    })
  ],
  session: { strategy: "jwt" }, // Force JSON Web Token
  pages: { signIn: "/login" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.id = token.id;
      return session;
    }
  },
  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };