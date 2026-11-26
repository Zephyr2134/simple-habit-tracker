"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth/client";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);

    try {
      const { error: signUpError } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (signUpError) {
        setError(signUpError.message || "Unable to create your account.");
        return;
      }

      router.replace("/questboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create your account.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div data-theme="dark" className="qb min-h-screen">
      <main className="mx-auto flex min-h-screen max-w-md items-center px-5 py-10">
        <section className="qb-card w-full space-y-6 p-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Create your account</h1>
            <p className="qb-muted mt-2">Save your quests and keep your progress.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-2 text-sm font-medium">
              Name
              <input
                autoComplete="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="qb-input w-full rounded-xl px-4 py-3"
              />
            </label>
            <label className="block space-y-2 text-sm font-medium">
              Email
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="qb-input w-full rounded-xl px-4 py-3"
              />
            </label>
            <label className="block space-y-2 text-sm font-medium">
              Password
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="qb-input w-full rounded-xl px-4 py-3"
              />
            </label>

            {error && <p role="alert" className="text-sm text-red-500">{error}</p>}

            <button
              type="submit"
              disabled={pending}
              className="qb-btn w-full rounded-xl px-4 py-3 font-medium disabled:opacity-60"
            >
              {pending ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="qb-muted text-sm">
            Already have an account? <Link href="/login" className="qb-gold hover:underline">Log in</Link>
          </p>
        </section>
      </main>
    </div>
  );
}
