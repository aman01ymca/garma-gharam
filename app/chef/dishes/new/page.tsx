"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { Navbar } from "@/components/ui/Navbar";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { CUISINE_OPTIONS } from "@/lib/utils";
import { useSession } from "next-auth/react";

const schema = z.object({
  title: z.string().min(2, "Dish name is required"),
  description: z.string().min(10, "Description must be at least 10 characters").max(300, "Max 300 characters"),
  cuisine: z.string().min(1, "Please select a cuisine"),
  dietType: z.enum(["VEG", "NON_VEG", "EGG"]),
  price: z.number().positive("Price must be positive"),
  quantityAvailable: z.number().int().min(1).max(50),
  availableFrom: z.string().optional(),
  availableTill: z.string().optional(),
  isAvailableToday: z.boolean(),
});

type FormData = z.infer<typeof schema>;

export default function NewDishPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { dietType: "VEG", isAvailableToday: true, quantityAvailable: 10 },
  });

  const isAvailableToday = watch("isAvailableToday");
  const dietType = watch("dietType");

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { toast.error("Max 5MB"); return; }
    setPhotoFile(f);
    setPhotoPreview(URL.createObjectURL(f));
  };

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    try {
      let photo: string | undefined;
      if (photoFile) {
        const fd = new FormData();
        fd.append("file", photoFile);
        fd.append("bucket", "dish-photos");
        const up = await fetch("/api/upload", { method: "POST", body: fd });
        const upJson = await up.json();
        if (upJson.success) photo = upJson.data.url;
      }

      const res = await fetch("/api/dishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, ...(photo ? { photo } : {}) }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      toast.success("Dish listed successfully! 🎉");
      router.push("/chef/dishes");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create dish");
    } finally {
      setSaving(false);
    }
  };

  const dietOptions = [
    { value: "VEG", label: "🟢 Veg", color: dietType === "VEG" ? "bg-gg-green text-white border-gg-green" : "bg-white text-gg-muted border-gg-border hover:border-gg-green" },
    { value: "NON_VEG", label: "🔴 Non-Veg", color: dietType === "NON_VEG" ? "bg-red-600 text-white border-red-600" : "bg-white text-gg-muted border-gg-border hover:border-red-400" },
    { value: "EGG", label: "🟡 Egg", color: dietType === "EGG" ? "bg-yellow-500 text-white border-yellow-500" : "bg-white text-gg-muted border-gg-border hover:border-yellow-400" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gg-bg">
      <Navbar user={session?.user ? { name: session.user.name!, email: session.user.email!, role: "CHEF", image: session.user.image } : null} />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-8 w-full">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/chef/dishes" className="text-gg-muted hover:text-gg-ink">←</Link>
          <div>
            <h1 className="text-2xl font-bold text-gg-ink">List a New Dish</h1>
            <p className="text-gg-muted text-sm">Share your recipe with the Garma Gharam community</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Photo Upload */}
          <div className="bg-white rounded-card border border-gg-border p-5 shadow-card">
            <p className="text-sm font-semibold text-gg-ink mb-3">Dish Photo</p>
            <div
              onClick={() => fileRef.current?.click()}
              className="relative h-52 rounded-btn border-2 border-dashed border-gg-border bg-gg-bg flex flex-col items-center justify-center cursor-pointer hover:border-gg-sky hover:bg-gg-sky-tint transition-colors overflow-hidden"
            >
              {photoPreview ? (
                <Image src={photoPreview} alt="Preview" fill className="object-cover" />
              ) : (
                <>
                  <span className="text-4xl mb-2">📷</span>
                  <p className="text-sm font-medium text-gg-ink">Click to upload dish photo</p>
                  <p className="text-xs text-gg-muted mt-1">JPG or PNG, max 5MB</p>
                </>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
            {photoPreview && (
              <button type="button" onClick={() => { setPhotoPreview(null); setPhotoFile(null); }} className="text-xs text-red-500 mt-2 hover:underline">
                Remove photo
              </button>
            )}
          </div>

          {/* Basic Info */}
          <div className="bg-white rounded-card border border-gg-border p-5 shadow-card space-y-4">
            <Input label="Dish Name *" placeholder="e.g. Grandma's Dal Makhani" error={errors.title?.message} {...register("title")} />
            <Textarea
              label="Description *"
              placeholder="Describe the ingredients, spice level, and what makes this dish special…"
              rows={3}
              error={errors.description?.message}
              hint="Max 300 characters"
              {...register("description")}
            />
            <Select
              label="Cuisine *"
              placeholder="Select cuisine type"
              options={CUISINE_OPTIONS.map((c) => ({ value: c, label: c }))}
              error={errors.cuisine?.message}
              {...register("cuisine")}
            />
          </div>

          {/* Diet Type */}
          <div className="bg-white rounded-card border border-gg-border p-5 shadow-card">
            <p className="text-sm font-semibold text-gg-ink mb-3">Diet Type *</p>
            <div className="flex gap-2">
              {dietOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setValue("dietType", opt.value as "VEG" | "NON_VEG" | "EGG")}
                  className={`flex-1 py-2.5 rounded-btn text-sm font-medium border transition-all ${opt.color}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Pricing & Quantity */}
          <div className="bg-white rounded-card border border-gg-border p-5 shadow-card">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gg-ink block mb-1.5">Price per serving (₹) *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gg-muted font-medium">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0"
                    className="w-full h-10 pl-7 pr-3 rounded-btn border border-gg-border bg-white text-gg-ink text-sm focus:outline-none focus:ring-2 focus:ring-gg-sky focus:border-gg-sky"
                    {...register("price", { valueAsNumber: true })}
                  />
                </div>
                {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price.message}</p>}
              </div>
              <Input
                label="Servings available *"
                type="number"
                min={1}
                max={50}
                placeholder="10"
                error={errors.quantityAvailable?.message}
                {...register("quantityAvailable", { valueAsNumber: true })}
              />
            </div>
          </div>

          {/* Availability */}
          <div className="bg-white rounded-card border border-gg-border p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gg-ink">Available Today</p>
                <p className="text-xs text-gg-muted">Toggle to make this dish orderable right now</p>
              </div>
              <button
                type="button"
                onClick={() => setValue("isAvailableToday", !isAvailableToday)}
                className={`relative w-11 h-6 rounded-full transition-colors ${isAvailableToday ? "bg-gg-sky" : "bg-gg-border"}`}
              >
                <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isAvailableToday ? "translate-x-5" : "translate-x-0.5"}`} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Available from" type="time" {...register("availableFrom")} />
              <Input label="Available till" type="time" {...register("availableTill")} />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" variant="secondary" size="lg" loading={saving} className="flex-1">
              🍽️ List Dish Now
            </Button>
            <Link href="/chef/dishes">
              <Button type="button" variant="outline" size="lg">Cancel</Button>
            </Link>
          </div>
        </form>
      </main>
    </div>
  );
}
