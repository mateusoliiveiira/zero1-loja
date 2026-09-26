import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { verifyAdminPassword } from "@/lib/repositories/admin-users";

/**
 * Configuração do NextAuth (Auth.js) para o painel administrativo.
 * Sessão em JWT (sem tabela de sessões no banco — mais simples para uma
 * loja deste porte). A senha nunca é comparada em texto puro: ver
 * `verifyAdminPassword`, que usa bcrypt.
 */
export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/admin/login",
  },
  providers: [
    CredentialsProvider({
      name: "Administrador",
      credentials: {
        email: { label: "E-mail", type: "email" },
        senha: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.senha) return null;
        const admin = await verifyAdminPassword(credentials.email, credentials.senha);
        if (!admin) return null;
        return { id: admin.id, name: admin.nome, email: admin.email };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
      }
      return session;
    },
  },
};
