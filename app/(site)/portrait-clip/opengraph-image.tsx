import { shareImage, shareSize } from "@/lib/share-image";

export const alt = "Portrait Clip: vertical clips from OBS and Streamlabs recordings.";
export const size = shareSize;
export const contentType = "image/png";

export default function Image() {
  return shareImage(
    "Portrait Clip",
    "Vertical clips from OBS and Streamlabs recordings.",
    "icons/portrait-clip.png",
  );
}
