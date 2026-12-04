/** Site-wide settings. The name is a working title — change it here and it changes everywhere. */
export const SITE_NAME = "CarData";
export const SITE_TAGLINE = "The open shop manual";
export const SITE_DESCRIPTION =
  "A free, community-written repair manual: step-by-step procedures with pictures, specs, diagrams and trouble codes for your vehicle.";

/**
 * GitHub repository that holds the content, as "owner/name". The Pages workflow sets
 * PUBLIC_GITHUB_REPO from github.repository, so edit and contribution links point at the
 * real repo once it is pushed.
 */
export const GITHUB_REPO: string = import.meta.env.PUBLIC_GITHUB_REPO || "openshopmanual/cardata";
export const GITHUB_BRANCH: string = import.meta.env.PUBLIC_GITHUB_BRANCH || "main";

export const CONTENT_LICENSE = { name: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" };

/**
 * First model year content/catalog/ covers: every make, model and generation sold in the US from
 * then on, the start of OBD-II. The picker's year list starts here (or at an older manual).
 */
export const CATALOG_FIRST_YEAR = 1996;
