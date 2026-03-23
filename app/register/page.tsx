"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().optional(),
  city: z.string().min(1, "City is required"),
  pincode: z.string().length(6, "Pincode must be 6 digits"),
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<"CHEF" | "CUSTOMER" | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    if (!role) return;
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, role }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error);
        return;
      }

      toast.success("Account created! Signing you in…");
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.ok) {
        router.push(role === "CHEF" ? "/chef/onboarding" : "/browse");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gg-bg flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gg-border px-6 py-4 flex items-center gap-2">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">🍛</span>
          <span className="font-bold text-gg-sky text-lg">Garma Gharam</span>
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gg-ink mb-2">Create your account</h1>
            <p className="text-gg-muted text-sm">
              Already have an account?{" "}
              <Link href="/login" className="text-gg-sky font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </div>

          {/* Role Picker */}
          {!role ? (
            <div className="space-y-4">
              <p className="text-center text-sm font-medium text-gg-ink mb-6">
                How do you want to use Garma Gharam?
              </p>
              <button
                onClick={() => setRole("CUSTOMER")}
                className="w-full flex items-start gap-4 p-5 bg-white border-2 border-gg-border rounded-card hover:border-gg-sky hover:bg-gg-sky-tint transition-all text-left group"
              >
                <span className="text-3xl mt-0.5">🍽️</span>
                <div>
                  <div className="font-semibold text-gg-ink group-hover:text-gg-sky">
                    I want to order home food
                  </div>
                  <div className="text-sm text-gg-muted mt-0.5">
                    Browse dishes from local home chefs and get them delivered
                  </div>
                </div>
              </button>
              <button
                onClick={() => setRole("CHEF")}
                className="w-full flex items-start gap-4 p-5 bg-white border-2 border-gg-border rounded-card hover:border-gg-green hover:bg-gg-green-tint transition-all text-left group"
              >
                <span className="text-3xl mt-0.5">👩‍🍳</span>
                <div>
                  <div className="font-semibold text-gg-ink group-hover:text-gg-green">
                    I want to cook &amp; earn
                  </div>
                  <div className="text-sm text-gg-muted mt-0.5">
                    List your dishes, take orders, and earn from your cooking
                  </div>
                </div>
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-card border border-gg-border p-6 shadow-card">
              {/* Role badge */}
              <div className="flex items-center justify-between mb-6">
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${role === "CHEF" ? "bg-gg-green-tint text-gg-green" : "bg-gg-sky-tint text-gg-sky"}`}>
                  {role === "CHEF" ? "👩‍🍳 Signing up as a Chef" : "🍽️ Signing up as a Customer"}
                </div>
                <button
                  onClick={() => setRole(null)}
                  className="text-xs text-gg-muted hover:text-gg-ink underline"
                >
                  Change
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Input
                  label="Full Name"
                  placeholder="Priya Sharma"
                  error={errors.name?.message}
                  {...register("name")}
                />
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="priya@example.com"
                  error={errors.email?.message}
                  {...register("email")}
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="Min. 6 characters"
                  error={errors.password?.message}
                  {...register("password")}
                />
                <Input
                  label="Phone Number"
                  type="tel"
                  placeholder="9876543210"
                  error={errors.phone?.message}
                  {...register("phone")}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="City"
                    placeholder="Delhi"
                    error={errors.city?.message}
                    {...register("city")}
                  />
                  <Input
                    label="Pincode"
                    placeholder="110001"
                    maxLength={6}
                    error={errors.pincode?.message}
                    {...register("pincode")}
                  />
                </div>

                <Button
                  type="submit"
                  variant={role === "CHEF" ? "secondary" : "primary"}
                  size="lg"
                  loading={loading}
                  className="w-full mt-2"
                >
                  Create Account
                </Button>

                <p className="text-xs text-gg-muted text-center">
                  By creating an account you agree to our{" "}
                  <span className="underline cursor-pointer">Terms of Service</span>
                </p>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
