"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import * as yup from "yup";

const loginSchema = yup.object({
  email: yup.string().trim().email("Informe um e-mail válido.").required("O e-mail é obrigatório."),
  password: yup
    .string()
    .min(8, "A senha deve ter no mínimo 8 caracteres.")
    .required("A senha é obrigatória."),
});

const registerSchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(2, "O nome deve ter pelo menos 2 caracteres.")
    .required("O nome é obrigatório."),
  email: yup.string().trim().email("Informe um e-mail válido.").required("O e-mail é obrigatório."),
  password: yup
    .string()
    .min(8, "A senha deve ter no mínimo 8 caracteres.")
    .required("A senha é obrigatória."),
});

type FieldErrors = Partial<Record<"name" | "email" | "password", string>>;

function mapYupErrors(err: unknown): FieldErrors {
  if (!(err instanceof yup.ValidationError)) {
    return {};
  }

  const errors: FieldErrors = {};
  for (const issue of err.inner) {
    if (!issue.path || errors[issue.path as keyof FieldErrors]) {
      continue;
    }
    errors[issue.path as keyof FieldErrors] = issue.message;
  }

  if (err.path && !errors[err.path as keyof FieldErrors]) {
    errors[err.path as keyof FieldErrors] = err.message;
  }

  return errors;
}

type AuthFormProps = {
  callbackUrl: string;
  onAuthenticated?: () => void;
  initialMode?: "login" | "register";
};

export function AuthForm({ callbackUrl, onAuthenticated, initialMode = "login" }: AuthFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function validateField(field: keyof FieldErrors, value: string) {
    const schema = mode === "login" ? loginSchema : registerSchema;

    try {
      await schema.validateAt(field, { [field]: value });
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    } catch (err) {
      if (err instanceof yup.ValidationError) {
        setFieldErrors((prev) => ({ ...prev, [field]: err.message }));
      }
    }
  }

  async function handleCredentials(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") || "").trim();
    const password = String(fd.get("password") || "");

    try {
      await loginSchema.validate({ email, password }, { abortEarly: false });
      setFieldErrors({});
    } catch (err) {
      setError("");
      setFieldErrors(mapYupErrors(err));
      return;
    }

    setLoading(true);
    setError("");
    const res = await signIn("credentials", {
      email,
      password,
      callbackUrl,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("Email ou senha inválidos.");
      return;
    }
    onAuthenticated?.();
    router.push(callbackUrl);
  }

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const password = String(fd.get("password") || "");

    try {
      await registerSchema.validate({ name, email, password }, { abortEarly: false });
      setFieldErrors({});
    } catch (err) {
      setError("");
      setSuccess("");
      setFieldErrors(mapYupErrors(err));
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    const registerRes = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    if (!registerRes.ok) {
      const data = (await registerRes.json().catch(() => null)) as { error?: string } | null;
      setLoading(false);
      setError(data?.error || "Não foi possível criar a conta.");
      return;
    }

    const signInRes = await signIn("credentials", {
      email,
      password,
      callbackUrl,
      redirect: false,
    });

    setLoading(false);
    if (signInRes?.error) {
      setSuccess("Conta criada com sucesso. Faça login para continuar.");
      setMode("login");
      return;
    }

    onAuthenticated?.();
    router.push(callbackUrl);
  }

  return (
    <>
      {mode === "login" ? (
        <form onSubmit={handleCredentials} noValidate className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">E-mail</label>
            <input
              name="email"
              type="email"
              onBlur={(event) => validateField("email", event.currentTarget.value)}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
            {fieldErrors.email && <p className="mt-1 text-xs text-red-500">{fieldErrors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Senha</label>
            <div className="mt-1 flex items-center gap-2">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                onBlur={(event) => validateField("password", event.currentTarget.value)}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
            </div>
            {fieldErrors.password && <p className="mt-1 text-xs text-red-500">{fieldErrors.password}</p>}
            <label className="mt-2 flex flex-wrap items-center justify-start gap-2 text-xs text-zinc-600 sm:justify-end">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) => setShowPassword(event.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-rose-600 focus:ring-rose-500"
              />
              <span className="leading-snug">Mostrar senha</span>
            </label>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          {success && <p className="text-sm text-emerald-600">{success}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-rose-500 text-white py-2 rounded-lg hover:bg-rose-600 disabled:opacity-50"
          >
            {loading ? "A entrar..." : "Entrar"}
          </button>
          <p className="text-center text-sm text-gray-600">
            Primeiro acesso?{" "}
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
                setSuccess("");
                setFieldErrors({});
                setShowPassword(false);
              }}
              className="font-semibold text-rose-600 hover:underline"
            >
              Criar uma conta!
            </button>
          </p>
        </form>
      ) : (
        <form onSubmit={handleRegister} noValidate className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nome</label>
            <input
              name="name"
              type="text"
              onBlur={(event) => validateField("name", event.currentTarget.value)}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
            {fieldErrors.name && <p className="mt-1 text-xs text-red-500">{fieldErrors.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">E-mail</label>
            <input
              name="email"
              type="email"
              onBlur={(event) => validateField("email", event.currentTarget.value)}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
            {fieldErrors.email && <p className="mt-1 text-xs text-red-500">{fieldErrors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Senha</label>
            <div className="mt-1 flex items-center gap-2">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                onBlur={(event) => validateField("password", event.currentTarget.value)}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
            </div>
            {fieldErrors.password && <p className="mt-1 text-xs text-red-500">{fieldErrors.password}</p>}
            <label className="mt-2 flex flex-wrap items-center justify-start gap-2 text-xs text-zinc-600 sm:justify-end">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) => setShowPassword(event.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-rose-600 focus:ring-rose-500"
              />
              <span className="leading-snug">Mostrar senha</span>
            </label>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-rose-500 text-white py-2 rounded-lg hover:bg-rose-600 disabled:opacity-50"
          >
            {loading ? "A criar..." : "Criar conta"}
          </button>
          <p className="text-center text-sm text-gray-600">
            Já tem conta?{" "}
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
                setSuccess("");
                setFieldErrors({});
                setShowPassword(false);
              }}
              className="font-semibold text-rose-600 hover:underline"
            >
              Entrar
            </button>
          </p>
        </form>
      )}

    </>
  );
}
