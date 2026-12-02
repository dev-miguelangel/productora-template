import { SOCIAL_NETWORKS, type SocialLinks as Links, type SocialNetwork } from "@/types";

export const SOCIAL_NAMES: Record<SocialNetwork, string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  vimeo: "Vimeo",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
  whatsapp: "WhatsApp",
};

export function activeSocials(socials: Links) {
  return SOCIAL_NETWORKS.filter((net) => socials[net]).map((net) => ({
    net,
    name: SOCIAL_NAMES[net],
    url: socials[net],
  }));
}

export function SocialLinks({ socials, className = "" }: { socials: Links; className?: string }) {
  const items = activeSocials(socials);
  if (items.length === 0) return null;
  return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-2 ${className}`}>
      {items.map(({ net, name, url }) => (
        <li key={net}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-line decoration-1 underline-offset-4 hover:text-accent-ink hover:decoration-accent"
          >
            {name}
          </a>
        </li>
      ))}
    </ul>
  );
}
