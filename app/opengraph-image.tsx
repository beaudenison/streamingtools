import { shareImage, shareSize } from "@/lib/share-image";

export const alt = "Streaming Tools: vertical clips, Twitch and Kick chat, and a Discord live board.";
export const size = shareSize;
export const contentType = "image/png";

export default function Image() {
  return shareImage(
    "Free tools for your stream",
    "Make clips, keep up with chat, and tell your Discord who’s live.",
  );
}
