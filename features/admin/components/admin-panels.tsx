"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  adminSaveArticleAction,
  adminSaveCategoryAction,
  adminSaveLessonAction,
  adminSetSubscriptionAction,
} from "@/features/admin/actions/admin.actions";

function fieldClass() {
  return "min-h-28 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900";
}

function selectClass() {
  return "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900";
}

export function AdminUsersPanel({
  users,
}: {
  users: {
    id: string;
    name: string;
    email: string;
    role: string;
    subscription: "FREE" | "PREMIUM";
    xp: number;
    level: number;
    streak: number;
    createdAt: string;
  }[];
}) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function toggle(userId: string, current: "FREE" | "PREMIUM") {
    setPendingId(userId);
    setError(null);
    const next = current === "PREMIUM" ? "FREE" : "PREMIUM";
    const res = await adminSetSubscriptionAction(userId, next);
    setPendingId(null);
    if (!res.ok) {
      setError(res.error ?? "Ошибка");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {error ? <p className="text-sm text-red-500">{error}</p> : null}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-950">
            <tr>
              <th className="px-3 py-2">Пользователь</th>
              <th className="px-3 py-2">Роль</th>
              <th className="px-3 py-2">Подписка</th>
              <th className="px-3 py-2">XP</th>
              <th className="px-3 py-2">Серия</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr
                key={u.id}
                className="border-t border-slate-100 dark:border-slate-800"
              >
                <td className="px-3 py-3">
                  <p className="font-medium text-slate-900 dark:text-white">
                    {u.name}
                  </p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </td>
                <td className="px-3 py-3">{u.role}</td>
                <td className="px-3 py-3">
                  <span
                    className={
                      u.subscription === "PREMIUM"
                        ? "rounded-lg bg-teal-100 px-2 py-0.5 text-xs font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-200"
                        : "rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    }
                  >
                    {u.subscription}
                  </span>
                </td>
                <td className="px-3 py-3">
                  {u.xp} · L{u.level}
                </td>
                <td className="px-3 py-3">{u.streak} дн.</td>
                <td className="px-3 py-3 text-right">
                  <Button
                    type="button"
                    size="sm"
                    variant={u.subscription === "PREMIUM" ? "outline" : "default"}
                    disabled={pendingId === u.id || u.role === "ADMIN"}
                    onClick={() => void toggle(u.id, u.subscription)}
                  >
                    {pendingId === u.id
                      ? "…"
                      : u.subscription === "PREMIUM"
                        ? "Снять Premium"
                        : "Выдать Premium"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {users.length === 0 ? (
        <p className="text-sm text-slate-500">Пользователей пока нет.</p>
      ) : null}
    </div>
  );
}

export function AdminLessonForm({
  categories,
}: {
  categories: { id: string; title: string }[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  return (
    <form
      className="space-y-2"
      action={(fd) => {
        start(async () => {
          setMsg(null);
          setErr(null);
          const res = await adminSaveLessonAction(fd);
          if (!res.ok) {
            setErr(res.error ?? "Ошибка");
            return;
          }
          setMsg("Урок сохранён");
          router.refresh();
        });
      }}
    >
      <input
        name="title"
        required
        placeholder="Название урока"
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      <input
        name="slug"
        required
        placeholder="slug (present-simple-basics)"
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      <input
        name="description"
        required
        placeholder="Краткое описание"
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      <textarea
        name="content"
        required
        placeholder="Текст урока"
        className={fieldClass()}
      />
      <select
        name="categoryId"
        className={selectClass()}
        defaultValue={categories[0]?.id}
        required
      >
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.title}
          </option>
        ))}
      </select>
      <div className="grid grid-cols-3 gap-2">
        <select name="level" defaultValue="A1" className={selectClass()}>
          {["A1", "A2", "B1", "B2", "C1", "C2"].map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <input
          name="readingTime"
          type="number"
          defaultValue={10}
          min={1}
          className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
        <input
          name="xpReward"
          type="number"
          defaultValue={20}
          min={1}
          className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isPremium" /> Premium-контент
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isPopular" /> Популярный
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" defaultChecked /> Опубликован
      </label>
      {err ? <p className="text-sm text-red-500">{err}</p> : null}
      {msg ? <p className="text-sm text-teal-600">{msg}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Сохраняем…" : "Сохранить урок"}
      </Button>
    </form>
  );
}

export function AdminArticleForm() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  return (
    <form
      className="space-y-2"
      action={(fd) => {
        start(async () => {
          setMsg(null);
          setErr(null);
          const res = await adminSaveArticleAction(fd);
          if (!res.ok) {
            setErr(res.error ?? "Ошибка");
            return;
          }
          setMsg("Статья сохранена");
          router.refresh();
        });
      }}
    >
      <input
        name="title"
        required
        placeholder="Заголовок"
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      <input
        name="slug"
        required
        placeholder="slug"
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      <input
        name="description"
        required
        placeholder="Короткое описание"
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      <input
        name="author"
        required
        placeholder="Автор / учитель"
        defaultValue="Имя Фамилия"
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      <input
        name="category"
        required
        placeholder="Раздел (Методика, Советы…)"
        defaultValue="Методика"
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      <div className="grid grid-cols-2 gap-2">
        <select name="level" defaultValue="A2" className={selectClass()}>
          {["A1", "A2", "B1", "B2", "C1", "C2"].map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <input
          name="readingTime"
          type="number"
          defaultValue={7}
          min={1}
          className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
      </div>
      <textarea
        name="content"
        required
        placeholder="Текст статьи"
        className={fieldClass()}
      />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" defaultChecked /> Опубликована
      </label>
      {err ? <p className="text-sm text-red-500">{err}</p> : null}
      {msg ? <p className="text-sm text-teal-600">{msg}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Сохраняем…" : "Сохранить статью"}
      </Button>
    </form>
  );
}

export function AdminCategoryForm() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  return (
    <form
      className="space-y-2"
      action={(fd) => {
        start(async () => {
          setMsg(null);
          setErr(null);
          const res = await adminSaveCategoryAction(fd);
          if (!res.ok) {
            setErr(res.error ?? "Ошибка");
            return;
          }
          setMsg("Категория сохранена");
          router.refresh();
        });
      }}
    >
      <input
        name="title"
        required
        placeholder="Название (Грамматика)"
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      <input
        name="titleEn"
        required
        placeholder="English title"
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      <input
        name="slug"
        required
        placeholder="slug (grammar)"
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      <input
        name="description"
        required
        placeholder="Описание"
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      <input
        name="icon"
        required
        placeholder="Иконка Lucide (BookOpen)"
        defaultValue="BookOpen"
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      {err ? <p className="text-sm text-red-500">{err}</p> : null}
      {msg ? <p className="text-sm text-teal-600">{msg}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Сохраняем…" : "Сохранить категорию"}
      </Button>
    </form>
  );
}
