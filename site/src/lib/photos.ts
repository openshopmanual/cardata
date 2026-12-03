/**
 * Where a step photo may be linked from instead of copied into the repository: hosts whose terms
 * allow other sites to show their images.
 * - Wikimedia Commons, through Special:FilePath, the form Commons recommends for this
 *   (https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia/technical).
 * - Flickr, which asks that each photo shown elsewhere link back to its page on Flickr
 *   (StepList links every linked photo to its image_source).
 * Everything else is copied (if openly licensed) or only linked to as a reference.
 */
export const LINKABLE_PHOTO = /^https:\/\/(commons\.wikimedia\.org\/wiki\/Special:FilePath\/|live\.staticflickr\.com\/)/;

/** A step photo is either an optimised local image or the URL of a linked one. */
export const isLinkedPhoto = (image: unknown): image is string => typeof image === "string";

/**
 * Smaller renditions of a linked photo for srcset, so phones don't download the full 1280 px.
 * Commons serves only its standard thumbnail widths (other widths are rounded up); Flickr names
 * its sizes by suffix (_n 320, _z 640, _b 1024).
 */
export function linkedSrcset(url: string, width?: number): string | undefined {
  const commons = /^(https:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\/[^?]+)/.exec(url)?.[1];
  if (commons) {
    const sizes = [330, 500, 960].filter((w) => !width || w < width).map((w) => `${commons}?width=${w} ${w}w`);
    return sizes.length ? [...sizes, ...(width ? [`${url} ${width}w`] : [])].join(", ") : undefined;
  }
  const flickr = /^(https:\/\/live\.staticflickr\.com\/.+)_b\.jpg$/.exec(url)?.[1];
  if (flickr) return `${flickr}_n.jpg 320w, ${flickr}_z.jpg 640w, ${url} ${width ?? 1024}w`;
  return undefined;
}

/**
 * The large version shown when a linked photo is enlarged. Commons: 1920 px when the original is
 * wider than the 1280 px shown on the page (Special:FilePath serves the original if it's smaller).
 * Flickr: the linked size itself, since larger sizes need a different secret in the URL.
 */
export function linkedZoom(url: string, width?: number): string {
  const commons = /^(https:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\/[^?]+)/.exec(url)?.[1];
  if (commons && width && width >= 1280) return `${commons}?width=1920`;
  return url;
}
