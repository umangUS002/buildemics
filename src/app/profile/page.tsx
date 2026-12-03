import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getPrivateProfileByUserId } from "@/lib/directory-service";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProfileStudioClient } from "@/components/ProfileStudioClient";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const profile = await getPrivateProfileByUserId(user.userId);

  return (
    <div className="min-h-screen flex flex-col bg-chalk dark:bg-[#0e1017] transition-colors">
      <Navbar user={user} />
      <main className="flex-1">
        <ProfileStudioClient user={user} initialProfile={profile} />
      </main>
      <Footer />
    </div>
  );
}
