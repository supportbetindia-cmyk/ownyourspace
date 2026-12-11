"use client";

import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { MediaItem } from "@/lib/validations/property";

import { signUpload } from "./cloudinary";

// Cloudinary's single-request upload tops out at 100 MB on the free plan.
const MAX_BYTES = 100 * 1024 * 1024;

export function MediaUploader({ onUploaded }: { onUploaded: (item: MediaItem) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function uploadOne(file: File): Promise<MediaItem> {
    if (file.size > MAX_BYTES) {
      throw new Error(`${file.name} is over 100 MB — compress it or host it elsewhere.`);
    }
    const sig = await signUpload();
    const body = new FormData();
    body.append("file", file);
    body.append("api_key", sig.apiKey);
    body.append("timestamp", String(sig.timestamp));
    body.append("folder", sig.folder);
    body.append("signature", sig.signature);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`, {
      method: "POST",
      body,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Upload failed (${res.status}). ${detail}`.trim());
    }
    const json = (await res.json()) as {
      secure_url: string;
      public_id: string;
      resource_type: string;
    };
    return {
      url: json.secure_url,
      type: json.resource_type === "video" ? "video" : "image",
      key: json.public_id,
    };
  }

  async function onPick(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = ""; // allow re-picking the same file
    if (!files.length) return;

    setBusy(true);
    setError(null);
    try {
      // Sequential: keeps the signatures fresh and the error message specific.
      for (const file of files) {
        onUploaded(await uploadOne(file));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        hidden
        onChange={onPick}
      />
      <Button
        type="button"
        variant="outline"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        <UploadCloud size={16} /> {busy ? "Uploading…" : "Upload photos or video"}
      </Button>
      {error && <p className="text-destructive text-xs">{error}</p>}
    </div>
  );
}
