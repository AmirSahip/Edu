import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/features/auth/server/auth";
import { registerAction } from "@/features/auth/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Регистрация",
  path: "/register",
  noIndex: true,
});

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user?.id) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
        Регистрация
      </h1>
      <p className="mt-2 text-sm text-slate-500">Создайте бесплатный аккаунт</p>
      <form action={registerAction} className="mt-6 space-y-3">
        <Input name="name" placeholder="Имя" required />
        <Input name="email" type="email" placeholder="Email" required />
        <Input
          name="password"
          type="password"
          placeholder="Пароль (мин. 6)"
          required
          minLength={6}
        />
        <Button type="submit" className="w-full">
          Создать аккаунт
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        Уже есть аккаунт?{" "}
        <Link href="/login" className="font-medium text-teal-700 underline">
          Войти
        </Link>
      </p>
    </div>
  );
}
