import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LoginClient } from "@/components/LoginClient";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; error?: string }>;
}) {
  const [user, resolvedSearchParams] = await Promise.all([
    getSessionUser(),
    searchParams,
  ]);

  if (user) {
    redirect(user.role === "ADMIN" ? "/admin" : "/profile");
  }

  const initialMode =
    resolvedSearchParams.mode === "register" ? "register" : "login";

  return (
    <div className="min-h-screen flex flex-col bg-chalk dark:bg-[#0e1017] transition-colors">
      <Navbar user={null} />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <LoginClient
          initialMode={initialMode}
          initialError={resolvedSearchParams.error}
        />
      </main>
      <Footer />
    </div>
  );
}
