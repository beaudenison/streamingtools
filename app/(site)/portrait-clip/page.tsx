import type { Metadata } from "next";
import Faq from "@/components/Faq";
import MoreTools from "@/components/MoreTools";
import Steps from "@/components/Steps";
import ToolLabel from "@/components/ToolLabel";
import VerticalCut from "@/components/VerticalCut";
import { breadcrumb, faqPage, jsonLd, pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { installerUrl, portraitClip, storeUrl } from "@/lib/tools";

export const metadata: Metadata = pageMeta({
  title: portraitClip.seoTitle,
  description: portraitClip.description,
  path: "/portrait-clip",
});

const appJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: portraitClip.name,
      description: portraitClip.description,
      applicationCategory: "MultimediaApplication",
      applicationSubCategory: "Vertical clip maker",
      operatingSystem: "Windows 10, Windows 11",
      url: `${site.url}/portrait-clip`,
      image: `${site.url}/icons/portrait-clip.png`,
      screenshot: `${site.url}/portrait-clip/editor.webp`,
      installUrl: storeUrl,
      downloadUrl: storeUrl,
      isAccessibleForFree: true,
      featureList: [
        "Imports MP4, MOV, MKV, WEBM, and AVI from OBS or Streamlabs",
        "Facecam on top of a vertical frame, gameplay underneath",
        "Split and trim on a timeline",
        "Local export at 720p or 1080p, 30 or 60 fps",
        "Join clips into a montage",
        "No account and no watermark",
      ],
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      author: { "@id": `${site.url}/#beau` },
    },
    breadcrumb([
      { name: "Streaming Tools", path: "/" },
      { name: portraitClip.name, path: "/portrait-clip" },
    ]),
    faqPage(portraitClip.faqs),
  ],
};

const shots = [
  {
    src: "/portrait-clip/zoom.webp",
    title: "Zoom in on what matters",
    text: "Resize the camera or gameplay box and the picture zooms to fit. It never stretches.",
    alt: "Portrait Clip with the camera zoomed in on the face",
  },
  {
    src: "/portrait-clip/timeline.webp",
    title: "Cut it down to the moment",
    text: "Split anywhere on the timeline, trim each piece, and delete the rest.",
    alt: "Portrait Clip with a recording split into pieces on the timeline",
  },
  {
    src: "/portrait-clip/compile.webp",
    title: "Export on your own PC",
    text: "Pick the quality and frame rate. Nothing gets uploaded, and there’s no watermark.",
    alt: "Portrait Clip’s export window with quality and frame rate choices",
  },
];

export default function PortraitClipPage() {
  return (
    <main id="content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(appJsonLd) }} />
      <section className="wrap opener">
        <div className="split">
          <div>
            <ToolLabel tool={portraitClip} />
            <h1>Turn stream recordings into vertical clips</h1>
          </div>
          <div className="copy">
            <p>
              Drop in an OBS or Streamlabs recording, put your camera on top and the gameplay underneath, and
              export a clip for TikTok, YouTube Shorts, or Instagram Reels.
            </p>
            <div className="actions">
              <a className="btn" href={storeUrl} target="_blank" rel="noopener noreferrer">
                Get it on Microsoft Store
              </a>
              <a className="btn btn-quiet" href={installerUrl} target="_blank" rel="noopener noreferrer">
                Download the installer
              </a>
            </div>
            <p className="fine">Free for Windows 10 and 11. No account, no watermark.</p>
          </div>
        </div>
        <VerticalCut />
      </section>

      <Steps title="From recording to clip" items={portraitClip.steps} />

      <section className="wrap block">
        <h2>Inside the app</h2>
        <img
          className="shot"
          src="/portrait-clip/editor.webp"
          alt="The Portrait Clip editor, with the recording on the left and the vertical clip on the right"
          width={1600}
          height={900}
          loading="lazy"
        />
        <div className="shots">
          {shots.map((shot) => (
            <figure key={shot.src}>
              <img className="shot" src={shot.src} alt={shot.alt} width={960} height={600} loading="lazy" />
              <figcaption>
                <h3>{shot.title}</h3>
                <p>{shot.text}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <Faq items={portraitClip.faqs} />
      <MoreTools except={portraitClip} />
    </main>
  );
}
