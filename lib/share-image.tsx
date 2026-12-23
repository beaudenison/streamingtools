import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

const beams = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs>${[
  ["a", "#9a7bff"],
  ["b", "#2fe0c4"],
  ["c", "#ffc933"],
]
  .map(
    ([id, color]) =>
      `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".6"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient>`,
  )
  .join("")}</defs><path d="M130 0h50L560 630H60Z" fill="url(#a)"/><path d="M575 0h50l250 630H325Z" fill="url(#b)"/><path d="M1020 0h50l70 630H640Z" fill="url(#c)"/></svg>`;

export const shareSize = { width: 1200, height: 630 };

/** The picture shown when a page is shared: a title under the three stage lights. */
export async function shareImage(title: string, text: string, icon?: string) {
  const [font, picture] = await Promise.all([
    readFile(join(process.cwd(), "app/fonts/unbounded-700.woff")),
    icon ? readFile(join(process.cwd(), "public", icon)) : null,
  ]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#130f1f",
          color: "#faf8ff",
          fontFamily: "Unbounded",
          textAlign: "center",
        }}
      >
        <img
          src={`data:image/svg+xml;base64,${Buffer.from(beams).toString("base64")}`}
          width={1200}
          height={630}
          alt=""
          style={{ position: "absolute", top: 0, left: 0 }}
        />
        {picture ? (
          <img
            src={`data:image/png;base64,${picture.toString("base64")}`}
            width={150}
            height={150}
            alt=""
            style={{ borderRadius: 36, marginBottom: 36 }}
          />
        ) : null}
        <div style={{ fontSize: 76, letterSpacing: -3, lineHeight: 1.1, maxWidth: 860 }}>{title}</div>
        <div style={{ marginTop: 28, fontSize: 28, letterSpacing: -0.5, lineHeight: 1.45, maxWidth: 760 }}>
          {text}
        </div>
      </div>
    ),
    { ...shareSize, fonts: [{ name: "Unbounded", data: font, weight: 700 }] },
  );
}
