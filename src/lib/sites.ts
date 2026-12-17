import {
  Facebook01Icon,
  InstagramIcon,
  Link01Icon,
  NewTwitterIcon,
  PinterestIcon,
  RedditIcon,
  SoundcloudIcon,
  TiktokIcon,
  TwitchIcon,
  VimeoIcon,
  YoutubeIcon,
} from "@hugeicons/core-free-icons";

type Icon = typeof YoutubeIcon;

export interface Site {
  id: string;
  name: string;
  icon: Icon;
  /** Badge background; the icon is drawn white on it. */
  color: string;
}

const SITES: (Site & { hosts: string[] })[] = [
  {
    id: "youtube",
    name: "YouTube",
    icon: YoutubeIcon,
    color: "#ff0033",
    hosts: ["youtube.com", "youtu.be", "youtube-nocookie.com"],
  },
  { id: "x", name: "X", icon: NewTwitterIcon, color: "#000000", hosts: ["x.com", "twitter.com"] },
  {
    id: "instagram",
    name: "Instagram",
    icon: InstagramIcon,
    color: "#e1306c",
    hosts: ["instagram.com"],
  },
  { id: "tiktok", name: "TikTok", icon: TiktokIcon, color: "#111111", hosts: ["tiktok.com"] },
  {
    id: "facebook",
    name: "Facebook",
    icon: Facebook01Icon,
    color: "#1877f2",
    hosts: ["facebook.com", "fb.watch", "fb.com"],
  },
  { id: "vimeo", name: "Vimeo", icon: VimeoIcon, color: "#1ab7ea", hosts: ["vimeo.com"] },
  {
    id: "reddit",
    name: "Reddit",
    icon: RedditIcon,
    color: "#ff4500",
    hosts: ["reddit.com", "redd.it"],
  },
  {
    id: "soundcloud",
    name: "SoundCloud",
    icon: SoundcloudIcon,
    color: "#ff5500",
    hosts: ["soundcloud.com"],
  },
  { id: "twitch", name: "Twitch", icon: TwitchIcon, color: "#9146ff", hosts: ["twitch.tv"] },
  {
    id: "pinterest",
    name: "Pinterest",
    icon: PinterestIcon,
    color: "#e60023",
    hosts: ["pinterest.com", "pin.it"],
  },
];

export const GENERIC_SITE: Site = { id: "web", name: "Web", icon: Link01Icon, color: "#5d626a" };

/** The well-known sites, for "works with" rows. */
export const KNOWN_SITES: Site[] = SITES.slice(0, 8);

/** The site a link points to, or null when it is not one we know. */
export function siteFor(url: string): Site | null {
  let host: string;
  try {
    host = new URL(url.trim()).hostname.toLowerCase();
  } catch {
    return null;
  }
  const match = SITES.find((site) => site.hosts.some((h) => host === h || host.endsWith(`.${h}`)));
  return match ?? null;
}
