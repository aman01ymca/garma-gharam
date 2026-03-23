"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Input } from "@/components/ui/Input";
import { CUISINE_OPTIONS } from "@/lib/utils";

const DELIVERY_RADII = [1, 2, 3, 5];

export default function ChefOnboardingPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [bio, setBio] = useState("");
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [fssai, setFssai] = useState("");
  const [deliveryRadius, setDeliveryRadius] = useState(3);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const toggleCuisine = (c: string) => {
    setSelectedCuisines((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCuisines.length === 0) {
      toast.error("Please select at least one cuisine");
      return;
    }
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
        body: JSON.stringify({
          bio,
          cuisines: JSON.stringify(selectedCuisines),
          fssaiNumber: fssai || undefined,
          deliveryRadius,
          ...(profilePhoto ? { profilePhoto } : {}),
        }),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      toast.success("Profile set up! Welcome to Garma Gharam 🍛");
      router.push("/chef/dashboard");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gg-bg">
      <div className="bg-white border-b border-gg-border px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🍛</span>
          <span className="font-bold text-gg-sky text-lg">Garma Gharam</span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="mb-8">
          <p className="text-gg-sky font-semibold text-sm uppercase tracking-wide mb-1">One last step</p>
          <h1 className="text-2xl font-bold text-gg-ink">Set up your chef profile</h1>
          <p className="text-gg-muted text-sm mt-1">
            This helps customers know who&apos;s cooking their food.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Photo upload */}
          <div className="bg-white rounded-card border border-gg-border p-5 shadow-card">
            <p className="text-sm font-semibold text-gg-ink mb-4">Profile Photo</p>
            <div className="flex items-center gap-5">
              <div
                className="w-20 h-20 rounded-full bg-gg-sky-tint flex items-center justify-center overflow-hidden cursor-pointer border-2 border-dashed border-gg-sky flex-shrink-0"
                onClick={() => fileInputRef.current?.click()}
              >
                {photoPreview ? (
                  <Image src={photoPreview} alt="Preview" width={80} height={80} className="object-cover w-full h-full" />
                ) : (
                  <span className="text-2xl">👤</span>
                )}
              </div>
              <div>
                <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                  Upload Photo
                </Button>
                <p className="text-xs text-gg-muted mt-1.5">JPG or PNG, max 5MB</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoChange}
              />
            </div>
          </div>

          {/* Bio */}
          <div className="bg-white rounded-card border border-gg-border p-5 shadow-card">
            <Textarea
              label="Your Bio"
              placeholder="Tell customers about your cooking style, specialities, and what makes your food special…"
              rows={3}
              maxLength={200}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              hint={`${bio.length}/200 characters`}
            />
          </div>

          {/* Cuisines */}
          <div className="bg-white rounded-card border border-gg-border p-5 shadow-card">
            <p className="text-sm font-semibold text-gg-ink mb-3">
              Cuisines you cook{" "}
              <span className="font-normal text-gg-muted">(select all that apply)</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {CUISINE_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCuisine(c)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                    selectedCuisines.includes(c)
                      ? "bg-gg-green text-white border-gg-green"
                      : "bg-white text-gg-muted border-gg-border hover:border-gg-green hover:text-gg-green"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* FSSAI + Delivery */}
          <div className="bg-white rounded-card border border-gg-border p-5 shadow-card space-y-4">
            <Input
              label="FSSAI Number (optional)"
              placeholder="e.g. 10019011000123"
              value={fssai}
              onChange={(e) => setFssai(e.target.value)}
              hint="Having an FSSAI number builds customer trust and earns a verified badge"
            />
            <div>
              <p className="text-sm font-medium text-gg-ink mb-2">Delivery radius</p>
              <div className="flex gap-2">
                {DELIVERY_RADII.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setDeliveryRadius(r)}
                    className={`flex-1 py-2 rounded-btn text-sm font-medium border transition-all ${
                      deliveryRadius === r
                        ? "bg-gg-sky text-white border-gg-sky"
                        : "bg-white text-gg-muted border-gg-border hover:border-gg-sky"
                    }`}
                  >
                    {r} km
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button type="submit" variant="secondary" size="lg" loading={saving} className="flex-1">
              Complete Setup →
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => router.push("/chef/dashboard")}
            >
              Skip for now
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
