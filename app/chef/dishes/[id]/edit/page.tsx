"use client";

import { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { Navbar } from "@/components/ui/Navbar";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { StarRatingDisplay } from "@/components/ui/StarRating";
import { formatPrice, CUISINE_OPTIONS } from "@/lib/utils";
import { useSession } from "next-auth/react";

const schema = z.object({
  title: z.string().min(2),
  description: z.string().min(10).max(300),
  cuisine: z.string().min(1),
  dietType: z.enum(["VEG", "NON_VEG", "EGG"]),
  price: z.number().positive(),
  quantityAvailable: z.number().int().min(1).max(50),
  availableFrom: z.string().optional(),
  availableTill: z.string().optional(),
  isAvailableToday: z.boolean(),
});

type FormData = z.infer<typeof schema>;

export default function EditDishPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const params = useParams();
  const dishId = params.id as string;
  const fileRef = useRef<HTMLInputElement>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [dish, setDish] = useState<{ avgRating: number | null; reviewCount: number; quantityOrdered: number } | null>(null);

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const isAvailableToday = watch("isAvailableToday");
  const dietType = watch("dietType");

  useEffect(() => {
    fetch(`/api/dishes/${dishId}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          const d = json.data;
          reset({
            title: d.title,
            description: d.description,
            cuisine: d.cuisine,
            dietType: d.dietType,
            price: d.price,
            quantityAvailable: d.quantityAvailable,
            availableFrom: d.availableFrom || "",
            availableTill: d.availableTill || "",
            isAvailableToday: d.isAvailableToday,
          });
          if (d.photo) setPhotoPreview(d.photo);
          setDish({ avgRating: d.avgRating, reviewCount: d.reviews?.length || 0, quantityOrdered: d.quantityOrdered });
        }
      });
  }, [dishId, reset]);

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

      const res = await fetch(`/api/dishes/${dishId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, ...(photo ? { photo } : {}) }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      toast.success("Dish updated!");
      router.push("/chef/dishes");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const dietOptions = [
    { value: "VEG", label: "🟢 Veg" },
    { value: "NON_VEG", label: "🔴 Non-Veg" },
    { value: "EGG", label: "🟡 Egg" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gg-bg">
      <Navbar user={session?.user ? { name: session.user.name!, email: session.user.email!, role: "CHEF", image: session.user.image } : null} />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-8 w-full">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/chef/dishes" className="text-gg-muted hover:text-gg-ink">←</Link>
          <h1 className="text-2xl font-bold text-gg-ink">Edit Dish</h1>
        </div>

        {/* Stats bar */}
        {dish && (
          <div className="mb-5 flex gap-4 p-4 bg-gg-sky-tint rounded-card border border-gg-sky/20 text-sm">
            <div className="flex items-center gap-2">
              <StarRatingDisplay rating={dish.avgRating || 0} count={dish.reviewCount} />
            </div>
            <div className="text-gg-muted">·</div>
            <div className="text-gg-muted">{dish.quantityOrdered} orders received</div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Photo */}
          <div className="bg-white rounded-card border border-gg-border p-5 shadow-card">
            <p className="text-sm font-semibold text-gg-ink mb-3">Dish Photo</p>
            <div
              onClick={() => fileRef.current?.click()}
              className="relative h-48 rounded-btn border-2 border-dashed border-gg-border bg-gg-bg flex items-center justify-center cursor-pointer hover:border-gg-sky overflow-hidden"
            >
              {photoPreview ? (
                <Image src={photoPreview} alt="Preview" fill className="object-cover" />
              ) : (
                <p className="text-sm text-gg-muted">Click to upload</p>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) { setPhotoFile(f); setPhotoPreview(URL.createObjectURL(f)); }
            }} />
          </div>

          <div className="bg-white rounded-card border border-gg-border p-5 shadow-card space-y-4">
            <Input label="Dish Name *" error={errors.title?.message} {...register("title")} />
            <Textarea label="Description *" rows={3} error={errors.description?.message} {...register("description")} />
            <Select label="Cuisine *" options={CUISINE_OPTIONS.map((c) => ({ value: c, label: c }))} error={errors.cuisine?.message} {...register("cuisine")} />
          </div>

          <div className="bg-white rounded-card border border-gg-border p-5 shadow-card">
            <p className="text-sm font-semibold text-gg-ink mb-3">Diet Type *</p>
            <div className="flex gap-2">
              {dietOptions.map((opt) => (
                <button key={opt.value} type="button" onClick={() => setValue("dietType", opt.value as "VEG" | "NON_VEG" | "EGG")}
                  className={`flex-1 py-2.5 rounded-btn text-sm font-medium border transition-all ${dietType === opt.value ? "bg-gg-sky text-white border-gg-sky" : "bg-white text-gg-muted border-gg-border"}`}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-card border border-gg-border p-5 shadow-card">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gg-ink block mb-1.5">Price (₹) *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gg-muted">₹</span>
                  <input type="number" step="0.01" className="w-full h-10 pl-7 pr-3 rounded-btn border border-gg-border text-sm focus:outline-none focus:ring-2 focus:ring-gg-sky" {...register("price", { valueAsNumber: true })} />
                </div>
              </div>
              <Input label="Servings *" type="number" {...register("quantityAvailable", { valueAsNumber: true })} />
            </div>
          </div>

          <div className="bg-white rounded-card border border-gg-border p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-gg-ink">Available Today</p>
              <button type="button" onClick={() => setValue("isAvailableToday", !isAvailableToday)}
                className={`relative w-11 h-6 rounded-full transition-colors ${isAvailableToday ? "bg-gg-sky" : "bg-gg-border"}`}>
                <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isAvailableToday ? "translate-x-5" : "translate-x-0.5"}`} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="From" type="time" {...register("availableFrom")} />
              <Input label="Till" type="time" {...register("availableTill")} />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" variant="primary" size="lg" loading={saving} className="flex-1">Save Changes</Button>
            <Link href="/chef/dishes"><Button type="button" variant="outline" size="lg">Cancel</Button></Link>
          </div>
        </form>
      </main>
    </div>
  );
}
