"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  adminDeleteUserAction,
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

function inputClass() {
  return "h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900";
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
  const [deleteFor, setDeleteFor] = useState<{
    id: string;
    name: string;
    email: string;
  } | null>(null);
  const [confirmText, setConfirmText] = useState("");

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

  async function confirmDelete() {
    if (!deleteFor) return;
    setPendingId(deleteFor.id);
    setError(null);
    const res = await adminDeleteUserAction(deleteFor.id, confirmText);
    setPendingId(null);
    if (!res.ok) {
      setError(res.error ?? "Ошибка");
      return;
    }
    setDeleteFor(null);
    setConfirmText("");
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {error ? <p className="text-sm text-red-500">{error}</p> : null}

      {deleteFor ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/40">
          <p className="text-sm font-semibold text-red-800 dark:text-red-200">
            Удалить пользователя?
          </p>
          <p className="mt-1 text-sm text-red-700 dark:text-red-300">
            {deleteFor.name} ({deleteFor.email}). Это нельзя отменить.
          </p>
          <p className="mt-3 text-xs text-red-600 dark:text-red-400">
            Введите <span className="font-mono font-bold">delete</span> для
            подтверждения
          </p>
          <input
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="delete"
            className="mt-2 h-11 w-full max-w-xs rounded-xl border border-red-200 bg-white px-4 font-mono text-sm dark:border-red-900 dark:bg-slate-900"
            autoComplete="off"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={pendingId === deleteFor.id}
              onClick={() => {
                setDeleteFor(null);
                setConfirmText("");
              }}
            >
              Отмена
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={
                pendingId === deleteFor.id || confirmText.trim() !== "delete"
              }
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={() => void confirmDelete()}
            >
              {pendingId === deleteFor.id ? "Удаляем…" : "Удалить навсегда"}
            </Button>
          </div>
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-[720px] text-left text-sm">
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
                <td className="px-3 py-3">
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant={
                        u.subscription === "PREMIUM" ? "outline" : "default"
                      }
                      disabled={pendingId === u.id || u.role === "ADMIN"}
                      onClick={() => void toggle(u.id, u.subscription)}
                    >
                      {pendingId === u.id
                        ? "…"
                        : u.subscription === "PREMIUM"
                          ? "Снять Premium"
                          : "Выдать Premium"}
                    </Button>
                    {u.role !== "ADMIN" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={pendingId === u.id}
                        className="border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400"
                        onClick={() => {
                          setError(null);
                          setConfirmText("");
                          setDeleteFor({
                            id: u.id,
                            name: u.name,
                            email: u.email,
                          });
                        }}
                      >
                        Удалить
                      </Button>
                    ) : null}
                  </div>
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
  const [withQuiz, setWithQuiz] = useState(false);
  const [quizCount, setQuizCount] = useState(3);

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
          setMsg(
            withQuiz ? "Урок и квиз сохранены" : "Урок сохранён"
          );
          router.refresh();
        });
      }}
    >
      <input name="title" required placeholder="Название урока" className={inputClass()} />
      <input
        name="slug"
        required
        placeholder="slug (present-simple-basics)"
        className={inputClass()}
      />
      <input
        name="description"
        required
        placeholder="Краткое описание"
        className={inputClass()}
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

      <div className="mt-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            name="withQuiz"
            checked={withQuiz}
            onChange={(e) => setWithQuiz(e.target.checked)}
          />
          Добавить квиз после урока
        </label>
        <p className="mt-1 text-xs text-slate-500">
          Как в демо: вопросы с вариантами и XP за прохождение
        </p>

        {withQuiz ? (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs text-slate-500">
                XP за квиз
                <input
                  name="quizXp"
                  type="number"
                  defaultValue={40}
                  min={10}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </label>
              <label className="text-xs text-slate-500">
                Число вопросов (1–5)
                <input
                  name="quizCount"
                  type="number"
                  min={1}
                  max={5}
                  value={quizCount}
                  onChange={(e) =>
                    setQuizCount(
                      Math.min(5, Math.max(1, Number(e.target.value) || 1))
                    )
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </label>
            </div>

            {Array.from({ length: quizCount }).map((_, qi) => (
              <div
                key={qi}
                className="space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Вопрос {qi + 1}
                </p>
                <input
                  name={`q${qi}_prompt`}
                  required={withQuiz}
                  placeholder="Текст вопроса"
                  className={inputClass()}
                />
                {[0, 1, 2, 3].map((oi) => (
                  <input
                    key={oi}
                    name={`q${qi}_opt${oi}`}
                    required={withQuiz}
                    placeholder={`Вариант ${oi + 1}`}
                    className={inputClass()}
                  />
                ))}
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-xs text-slate-500">
                    Правильный ответ
                    <select
                      name={`q${qi}_correct`}
                      defaultValue={0}
                      className={`mt-1 ${selectClass()}`}
                    >
                      <option value={0}>Вариант 1</option>
                      <option value={1}>Вариант 2</option>
                      <option value={2}>Вариант 3</option>
                      <option value={3}>Вариант 4</option>
                    </select>
                  </label>
                  <label className="text-xs text-slate-500">
                    Слово для повтора (опц.)
                    <input
                      name={`q${qi}_word`}
                      placeholder="improve"
                      className={`mt-1 ${inputClass()}`}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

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
      <input name="title" required placeholder="Заголовок" className={inputClass()} />
      <input name="slug" required placeholder="slug" className={inputClass()} />
      <input
        name="description"
        required
        placeholder="Короткое описание"
        className={inputClass()}
      />
      <input
        name="author"
        required
        placeholder="Автор / учитель"
        defaultValue="Имя Фамилия"
        className={inputClass()}
      />
      <input
        name="category"
        required
        placeholder="Раздел (Методика, Советы…)"
        defaultValue="Методика"
        className={inputClass()}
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
        className={inputClass()}
      />
      <input
        name="titleEn"
        required
        placeholder="English title"
        className={inputClass()}
      />
      <input
        name="slug"
        required
        placeholder="slug (grammar)"
        className={inputClass()}
      />
      <input
        name="description"
        required
        placeholder="Описание"
        className={inputClass()}
      />
      <input
        name="icon"
        required
        placeholder="Иконка Lucide (BookOpen)"
        defaultValue="BookOpen"
        className={inputClass()}
      />
      {err ? <p className="text-sm text-red-500">{err}</p> : null}
      {msg ? <p className="text-sm text-teal-600">{msg}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Сохраняем…" : "Сохранить категорию"}
      </Button>
    </form>
  );
}
