export const STORE_URLS = {
  ios: 'https://apps.apple.com/gb/app/manchester-storm-store/id6739134555',
  android: 'https://play.google.com/store/apps/details?id=com.tnl.shopmanchesterstorm',
};
export const SOCIAL_LINKS = [
  { name: 'Facebook', icon: 'facebook', url: 'https://www.facebook.com/McrStormOfficial' },
  { name: 'Instagram', icon: 'instagram', url: 'https://www.instagram.com/manchester_storm' },
  { name: 'X', icon: 'x', url: 'https://x.com/Mcr_Storm' },
  { name: 'TikTok', icon: 'tiktok', url: 'https://www.tiktok.com/@mcr_storm' },
  { name: 'YouTube', icon: 'youtube', url: 'https://www.youtube.com/@ManchesterStormTV' },
];
export const FEATURE_LINKS = [
  { label: 'AIR HOCKEY CHALLENGE', icon: 'puck' },
  { label: 'SHARE PHOTOS', icon: 'camera' },
  { label: 'VOTE FOR POTG', icon: 'trophy' },
];
export function detectStore(navigatorInfo) {
  const { userAgent, platform, maxTouchPoints } = navigatorInfo;
  if (/Android/i.test(userAgent)) return STORE_URLS.android;
  if (/iPad|iPhone|iPod/i.test(userAgent) || (platform === 'MacIntel' && maxTouchPoints > 1)) return STORE_URLS.ios;
  return null;
}
