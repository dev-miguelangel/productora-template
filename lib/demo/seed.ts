/**
 * Contenido de ejemplo del modo prototipo. Los videos son películas abiertas
 * de la Blender Foundation (licencia Creative Commons) y las fotos vienen de
 * Lorem Picsum (fotografías de Unsplash de uso libre), usadas solo como demo.
 */
import { youTubeThumbnail, youTubeWatchUrl } from "@/lib/youtube";
import type { Message, Project, SiteSettings } from "@/types";

const BASE_TIME = Date.UTC(2026, 0, 15);

function demoProject(
  index: number,
  youtubeId: string,
  data: Pick<Project, "title" | "client" | "category" | "year"> & { featured?: boolean },
): Project {
  return {
    id: `demo-${index + 1}`,
    type: "video",
    visible: true,
    images: [],
    youtubeId,
    youtubeUrl: youTubeWatchUrl(youtubeId),
    thumbnailUrl: youTubeThumbnail(youtubeId, "maxresdefault"),
    featured: data.featured ?? false,
    order: index,
    createdAt: BASE_TIME + index * 86_400_000,
    updatedAt: BASE_TIME + index * 86_400_000,
    title: data.title,
    client: data.client,
    category: data.category,
    year: data.year,
  };
}

function picsum(id: number, portrait = false): string {
  return portrait
    ? `https://picsum.photos/id/${id}/1067/1600`
    : `https://picsum.photos/id/${id}/1600/1067`;
}

function demoPhotoProject(
  index: number,
  images: string[],
  data: Pick<Project, "title" | "client" | "category" | "year">,
): Project {
  return {
    id: `demo-foto-${index + 1}`,
    type: "photo",
    visible: true,
    images,
    youtubeId: "",
    youtubeUrl: "",
    thumbnailUrl: images[0],
    featured: false,
    order: 0,
    createdAt: BASE_TIME + (20 + index) * 86_400_000,
    updatedAt: BASE_TIME + (20 + index) * 86_400_000,
    ...data,
  };
}

const seedPhotoProjects = [
  demoPhotoProject(0, [picsum(1015), picsum(1036), picsum(1043, true), picsum(1018), picsum(1039), picsum(1044, true)], {
    title: "Paisajes del sur",
    client: "Revista Altiplano",
    category: "Fotografía",
    year: 2025,
  }),
  demoPhotoProject(1, [picsum(1067), picsum(338, true), picsum(1047), picsum(342), picsum(177, true)], {
    title: "Ciudad de noche",
    client: "Campaña Urbana",
    category: "Fotografía",
    year: 2026,
  }),
];

const seedVideoProjects: Project[] = [
  demoProject(0, "R6MlUcmOul8", {
    title: "Tears of Steel",
    client: "Blender Foundation",
    category: "Comercial",
    year: 2012,
    featured: true,
  }),
  demoProject(1, "WhWc3b3KhnY", {
    title: "Spring",
    client: "Blender Studio",
    category: "Videoclip",
    year: 2019,
    featured: true,
  }),
  demoProject(2, "mN0zPOpADL4", {
    title: "Agent 327: Operation Barbershop",
    client: "Blender Studio",
    category: "Comercial",
    year: 2017,
  }),
  demoProject(3, "eRsGyueVLvQ", {
    title: "Sintel",
    client: "Blender Foundation",
    category: "Documental",
    year: 2010,
  }),
  demoProject(4, "Y-rmzh0PI3c", {
    title: "Cosmos Laundromat",
    client: "Blender Foundation",
    category: "Corporativo",
    year: 2015,
  }),
  demoProject(5, "aqz-KE-bpKQ", {
    title: "Big Buck Bunny",
    client: "Blender Foundation",
    category: "Videoclip",
    year: 2008,
  }),
  demoProject(6, "SkVqJ1SGeL0", {
    title: "Caminandes: Llamigos",
    client: "Blender Foundation",
    category: "Documental",
    year: 2016,
  }),
  demoProject(7, "TLkA0RELQ1g", {
    title: "Elephants Dream",
    client: "Blender Foundation",
    category: "Corporativo",
    year: 2006,
  }),
];

/** Videos y fotografía intercalados; `order` sigue la posición en la lista. */
export const seedProjects: Project[] = [
  ...seedVideoProjects.slice(0, 2),
  seedPhotoProjects[0],
  ...seedVideoProjects.slice(2, 5),
  seedPhotoProjects[1],
  ...seedVideoProjects.slice(5),
].map((project, order) => ({ ...project, order }));

export const seedSettings: SiteSettings = {
  siteName: "NN-producciones",
  tagline: "Historias que se ven, se sienten y se recuerdan.",
  logoUrl: "",
  accentColor: "#f0a23b",
  theme: "dark",
  about:
    "Somos una productora audiovisual dedicada a comerciales, videoclips, documentales y contenido corporativo. Acompañamos cada proyecto desde la idea hasta la entrega final.",
  email: "contacto@ejemplo.com",
  phone: "+56 9 1234 5678",
  location: "Santiago, Chile",
  categories: ["Comercial", "Videoclip", "Documental", "Corporativo", "Fotografía"],
  socials: {
    instagram: "https://instagram.com/",
    youtube: "https://youtube.com/",
    vimeo: "https://vimeo.com/",
    tiktok: "",
    linkedin: "",
    whatsapp: "",
  },
  showreelProjectId: "demo-1",
  layout: "cinema",
  updatedAt: BASE_TIME,
};

export const seedMessages: Message[] = [
  {
    id: "demo-msg-1",
    name: "Camila Rojas",
    email: "camila@ejemplo.com",
    projectType: "Videoclip",
    message: "Hola, queremos grabar el videoclip de nuestro próximo single. ¿Tienen disponibilidad en marzo?",
    read: false,
    createdAt: BASE_TIME + 10 * 86_400_000,
  },
  {
    id: "demo-msg-2",
    name: "Andrés Soto",
    email: "andres@ejemplo.com",
    projectType: "Corporativo",
    message: "Necesitamos un video institucional de 2 minutos para nuestra empresa.",
    read: true,
    createdAt: BASE_TIME + 5 * 86_400_000,
  },
];

export const seedViews: Record<string, number> = {
  "demo-1": 128,
  "demo-2": 94,
  "demo-3": 57,
  "demo-4": 33,
  "demo-5": 21,
  "demo-6": 18,
  "demo-7": 9,
  "demo-8": 4,
  "demo-foto-1": 41,
  "demo-foto-2": 26,
};
