import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/features/auth/server/auth";
import { loginAction } from "@/features/auth/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Вход",
  path: "/login",
  noIndex: true,
});

export default async function LoginPage() {
  const session = await auth();
  // Same condition as protected pages (must have id) — prevents redirect loops
  if (session?.user?.id) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Вход</h1>
      <p className="mt-2 text-sm text-slate-500">
        Демо: demo@english-hub.test / password123
      </p>
      <form action={loginAction} className="mt-6 space-y-3">
        <Input name="email" type="email" placeholder="Email" required />
        <Input name="password" type="password" placeholder="Пароль" required />
        <Button type="submit" className="w-full">
          Войти
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        Нет аккаунта?{" "}
        <Link href="/register" className="font-medium text-teal-700 underline">
          Регистрация
        </Link>
      </p>
    </div>
  );
}
