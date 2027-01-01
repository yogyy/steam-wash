import { useEffect } from "react";

export const DEFAULT_PAGE_TITLE =
  "Cuci Steam Motor & Mobil di Pasar Kemis, Tangerang | Binar-Binar Steam";

interface PageMetaOptions {
  title: string;
  noIndex?: boolean;
}

export function usePageMeta({ title, noIndex = false }: PageMetaOptions) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;

    let robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"][data-managed="page-meta"]',
    );

    if (noIndex) {
      if (!robotsMeta) {
        robotsMeta = document.createElement("meta");
        robotsMeta.name = "robots";
        robotsMeta.dataset.managed = "page-meta";
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.content = "noindex, nofollow";
    } else if (robotsMeta) {
      robotsMeta.remove();
    }

    return () => {
      document.title = previousTitle;
      if (noIndex) {
        robotsMeta?.remove();
      }
    };
  }, [noIndex, title]);
}
