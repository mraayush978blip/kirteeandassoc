'use client';

import { useState, useEffect } from 'react';

export interface SiteImageRecord {
  url: string;
  alt: string;
}

// In-memory cache for fast transitions between pages
let cachedSiteImages: Record<string, SiteImageRecord> | null = null;

// Several sections ask at the same moment: they all share this one request
let pendingRequest: Promise<Record<string, SiteImageRecord> | null> | null = null;

function loadSiteImages() {
  pendingRequest ??= fetch('/api/site-images')
    .then((res) => res.json())
    .then((data) => (data.success && data.images ? (data.images as Record<string, SiteImageRecord>) : null))
    .catch((err) => {
      console.warn('Failed to load dynamic site images, using defaults', err);
      return null;
    })
    .then((images) => {
      if (images) cachedSiteImages = images;
      else pendingRequest = null; // failed: the next page may try again
      return images;
    });
  return pendingRequest;
}

export function useSiteImages() {
  const [images, setImages] = useState<Record<string, SiteImageRecord>>(cachedSiteImages || {});
  const [isLoading, setIsLoading] = useState(!cachedSiteImages);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      if (cachedSiteImages && Object.keys(cachedSiteImages).length > 0) {
        if (isMounted) setIsLoading(false);
        return;
      }

      const loaded = await loadSiteImages();
      if (!isMounted) return;
      if (loaded) setImages(loaded);
      setIsLoading(false);
    }

    load();

    return () => {
      isMounted = false;
    };
  }, []);

  const getImage = (id: string, fallbackUrl: string, fallbackAlt: string = ''): SiteImageRecord => {
    if (images[id] && images[id].url) {
      return {
        url: images[id].url,
        alt: images[id].alt || fallbackAlt,
      };
    }
    return { url: fallbackUrl, alt: fallbackAlt };
  };

  return { images, getImage, isLoading };
}
