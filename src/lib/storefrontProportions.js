/**
 * Real storefront geometry, shared by the onboarding previews and the crop
 * frames so a crop always matches what the builder actually sees.
 *
 * The storefront on BuilderProfile sits in a max-w-5xl container (~976px of
 * usable width). Its banner height comes from the layout in StorefrontHeader:
 * "classic" is a shorter text-forward banner, "showcase" is the taller one.
 */
export const BANNER_WIDTH = 976;

export const BANNER_HEIGHT = {
  classic: 288,
  showcase: 440,
};

export function bannerAspect(layout) {
  const height = BANNER_HEIGHT[layout] || BANNER_HEIGHT.showcase;
  return BANNER_WIDTH / height;
}

// A banner photo always puts the storefront into the showcase layout, so that
// is the shape the banner crop frame uses.
export const BANNER_CROP_ASPECT = bannerAspect("showcase");
export const BANNER_EXPORT_WIDTH = 1600;
export const BANNER_EXPORT_HEIGHT = Math.round(BANNER_EXPORT_WIDTH / BANNER_CROP_ASPECT);

// On phones the banner is much narrower and reads close to square.
export const MOBILE_BANNER_ASPECT = 1;

// The Meet Our Builders card photo is 4:3.
export const CARD_ASPECT = 4 / 3;
export const CARD_EXPORT_WIDTH = 1200;
export const CARD_EXPORT_HEIGHT = 900;