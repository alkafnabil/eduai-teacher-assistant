"use client";

import { useActionState } from "react";
import { ArrowRight, LockKeyhole, Mail } from "lucide-react";
import { loginAction } from "./actions";

const initialState = {
  error: undefined,
};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700" htmlFor="email">
          Email
        </label>
        <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 shadow-sm">
          <Mail className="h-4 w-4 text-slate-400" />
          <input
            id="email"
            name="email"
            type="email"
            defaultValue="guru@example.com"
            className="w-full bg-transparent text-sm outline-none"
            autoComplete="email"
            suppressHydrationWarning
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700" htmlFor="password">
          Password
        </label>
        <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 shadow-sm">
          <LockKeyhole className="h-4 w-4 text-slate-400" />
          <input
            id="password"
            name="password"
            type="password"
            defaultValue="password123"
            className="w-full bg-transparent text-sm outline-none"
            autoComplete="current-password"
            suppressHydrationWarning
          />
        </div>
      </div>

      {state.error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
        suppressHydrationWarning
      >
        {pending ? "Memproses..." : "Masuk Dashboard"}
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
