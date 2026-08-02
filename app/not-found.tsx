import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <p className="text-sm font-semibold text-teal-600">404</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
        Страница не найдена
      </h1>
      <p className="mt-3 max-w-md text-slate-500">
        Возможно, ссылка устарела или страница ещё не создана.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">На главную</Link>
      </Button>
    </div>
  );
}
