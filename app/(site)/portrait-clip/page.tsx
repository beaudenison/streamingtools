import type { Metadata } from "next";
import { ClipBackdrop } from "@/components/Bands";
import Faq from "@/components/Faq";
import Letters from "@/components/Letters";
import Steps from "@/components/Steps";
import VerticalCut from "@/components/VerticalCut";
import { breadcrumb, faqPage, jsonLd, pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { installerUrl, portraitClip, storeUrl } from "@/lib/tools";

export const metadata: Metadata = pageMeta({
  title: portraitClip.seoTitle,
  description: portraitClip.description,
  path: "/portrait-clip",
  keywords: portraitClip.keywords,
});

const appJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: portraitClip.name,
      description: portraitClip.description,
      applicationCategory: "MultimediaApplication",
      applicationSubCategory: "Video editing",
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(appJsonLd) }}
      />
      <section className="band band-clip band-first" data-scene="" data-p="">
        <ClipBackdrop />
        <div className="wrap band-tall">
          <div className="band-copy band-split">
            <h1 data-p="">
              <Letters text={portraitClip.name} />
            </h1>
            <div>
              <p>
                Turn your OBS and Streamlabs recordings into vertical clips for TikTok, YouTube Shorts,
                and Instagram Reels.
              </p>
              <div className="actions">
                <a className="btn" href={storeUrl} target="_blank" rel="noopener noreferrer">
                  Get it on Microsoft Store
                </a>
              </div>
              <p className="fine">
                Free for Windows 10 and 11. No account, no watermark. You can also{" "}
                <a href={installerUrl} target="_blank" rel="noopener noreferrer">
                  download the installer
                </a>
                .
              </p>
            </div>
          </div>
          <VerticalCut />
        </div>
      </section>

      <Steps title="From recording to clip" items={portraitClip.steps} />

      <section className="wrap block">
        <h2 data-p="">
          <Letters text="Inside the app" />
        </h2>
        <div className="reveal" data-p="">
          <img
            className="shot"
            src="/portrait-clip/editor.webp"
            alt="The Portrait Clip editor, with the recording on the left and the vertical clip on the right"
            width={1600}
            height={900}
            loading="lazy"
          />
        </div>
        <div className="shots">
          {shots.map((shot) => (
            <figure key={shot.src} data-p="">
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

      <section className="band band-clip band-end" data-scene="" data-p="">
        <ClipBackdrop />
        <div className="wrap closer">
          <h2 data-p="">
            <Letters text="Make your first clip" />
          </h2>
          <a className="btn" href={storeUrl} target="_blank" rel="noopener noreferrer">
            Get it on Microsoft Store
          </a>
        </div>
      </section>
    </main>
  );
}
