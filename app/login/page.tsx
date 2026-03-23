"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Suspense } from "react";

const schema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

type FormData = z.infer<typeof schema>;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        toast.error("Invalid email or password. Please try again.");
        return;
      }

      toast.success("Welcome back!");

      // Fetch session to determine role-based redirect
      const sessionRes = await fetch("/api/auth/session");
      const session = await sessionRes.json();
      const role = session?.user?.role;

      if (callbackUrl) {
        router.push(callbackUrl);
      } else if (role === "CHEF") {
        router.push("/chef/dashboard");
      } else {
        router.push("/browse");
      }
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gg-bg flex flex-col">
      <div className="bg-white border-b border-gg-border px-6 py-4">
        <Link href="/" className="flex items-center gap-2 w-fit">
          <span className="text-2xl">🍛</span>
          <span className="font-bold text-gg-sky text-lg">Garma Gharam</span>
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gg-ink mb-2">Welcome back</h1>
            <p className="text-gg-muted text-sm">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="text-gg-sky font-medium hover:underline">
                Sign up free
              </Link>
            </p>
          </div>

          <div className="bg-white rounded-card border border-gg-border p-6 shadow-card">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="priya@example.com"
                error={errors.email?.message}
                autoComplete="email"
                {...register("email")}
              />
              <Input
                label="Password"
                type="password"
                placeholder="Your password"
                error={errors.password?.message}
                autoComplete="current-password"
                {...register("password")}
              />
              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                className="w-full"
              >
                Sign In
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-gg-border">
              <p className="text-xs text-gg-muted text-center mb-3 font-medium">Demo credentials</p>
              <div className="space-y-2 text-xs text-gg-muted">
                <div className="flex justify-between bg-gg-bg rounded px-3 py-2">
                  <span>👩‍🍳 Chef:</span>
                  <span className="font-mono">priya@example.com</span>
                </div>
                <div className="flex justify-between bg-gg-bg rounded px-3 py-2">
                  <span>🍽️ Customer:</span>
                  <span className="font-mono">rahul@example.com</span>
                </div>
                <div className="flex justify-between bg-gg-bg rounded px-3 py-2">
                  <span>🔑 Password:</span>
                  <span className="font-mono">password123</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
