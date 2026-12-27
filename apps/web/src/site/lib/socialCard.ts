/**
 * The picture shown when a link to the website is shared (Open Graph, 1200 x 630 at 2x, no domain on it).
 * Kept outside `/og`, which robots.txt disallows: some link-preview crawlers obey it and would show no picture.
 * Apps cache it by URL: give the file a new name when the picture changes.
 */
export const SOCIAL_CARD_PATH = '/social/apply-card.jpg';
export const SOCIAL_CARD_SIZE = { width: 2400, height: 1260 };
