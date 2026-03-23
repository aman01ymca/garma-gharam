"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Navbar } from "@/components/ui/Navbar";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { useSession } from "next-auth/react";

const schema = z.object({
  name: z.string().min(2),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  pincode: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function ProfilePage() {
  const { data: session } = useSession();
  const fileRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [user, setUser] = useState<{ profilePhoto?: string | null; name: string } | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          const u = json.data;
          setUser(u);
          if (u.profilePhoto) setPhotoPreview(u.profilePhoto);
          reset({ name: u.name, phone: u.phone || "", address: u.address || "", city: u.city || "", pincode: u.pincode || "" });
        }
      });
  }, [reset]);

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    try {
      let profilePhoto: string | undefined;
      if (photoFile) {
        const fd = new FormData();
        fd.append("file", photoFile);
        fd.append("bucket", "profile-photos");
        const up = await fetch("/api/upload", { method: "POST", body: fd });
        const upJson = await up.json();
        if (upJson.success) profilePhoto = upJson.data.url;
      }

      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, ...(profilePhoto ? { profilePhoto } : {}) }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      toast.success("Profile updated!");
    } catch {
      toast.error("Update failed. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gg-bg">
      <Navbar user={session?.user ? { name: session.user.name!, email: session.user.email!, role: session.user.role || "CUSTOMER", image: session.user.image } : null} />

      <main className="max-w-lg mx-auto px-4 sm:px-6 py-8 pb-24 md:pb-8 w-full">
        <h1 className="text-2xl font-bold text-gg-ink mb-6">My Profile</h1>

        {/* Photo */}
        <div className="bg-white rounded-card border border-gg-border shadow-card p-5 mb-5">
          <div className="flex items-center gap-5">
            <div
              className="relative w-20 h-20 rounded-full overflow-hidden cursor-pointer"
              onClick={() => fileRef.current?.click()}
            >
              {photoPreview
                ? <Image src={photoPreview} alt="Profile" fill className="object-cover" />
                : <Avatar name={user?.name || "U"} size="xl" />
              }
            </div>
            <div>
              <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                Change Photo
              </Button>
              <p className="text-xs text-gg-muted mt-1.5">JPG or PNG, max 5MB</p>
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) { setPhotoFile(f); setPhotoPreview(URL.createObjectURL(f)); }
            }} />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-card border border-gg-border shadow-card p-5 space-y-4">
          <Input label="Full Name" error={errors.name?.message} {...register("name")} />
          <Input label="Email Address" type="email" value={session?.user?.email || ""} disabled className="opacity-60" />
          <Input label="Phone Number" type="tel" {...register("phone")} />
          <Input label="Delivery Address" placeholder="Your default delivery address" {...register("address")} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="City" {...register("city")} />
            <Input label="Pincode" maxLength={6} {...register("pincode")} />
          </div>
          <Button type="submit" variant="primary" size="lg" loading={saving} className="w-full">
            Save Changes
          </Button>
        </form>
      </main>
    </div>
  );
}
