import Link from "next/link";
import { currentSession } from "@/lib/staff-session";
import { redirect } from "next/navigation";
import { SignIn } from "@/components/staff-auth";
export default async function Login() {
  if (await currentSession()) redirect("/dashboard");
  return (
    <div className="rounded-xl border border-(--border) bg-(--paper) p-6 shadow-xs sm:p-8">
      <h1>Staff sign in</h1>
      <p className="mt-2">Use the account issued by your administrator.</p>
      <SignIn />
      <Link href="/demo" className="text-link mt-5 w-full">
        Explore the sample dashboard
      </Link>
      <p className="mt-6 border-t border-(--line) pt-5">
        Waiting for a consultation? Ask reception for your token. Patients don’t
        need an account.
      </p>
    </div>
  );
}
