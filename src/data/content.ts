import PROJECTS from "./projects.json";
import PEOPLE from "./people.json";
import TAGS from "./tags.json";
import TOOLS from "./tools.json";
import ALBUMS from "./albums.json";
import PHOTOS from "./photos.json"
import { toThumbSrc } from "../utils/mediaSrc";

// Media types
export type ImageAsset = {
    type: "image";
    src: string;
    title?: string;
    thumbSrc?: string;
    alt?: string;
    id?: string;
};

export type VideoAsset = {
    type: "video";
    src: string;
    title?: string;
    thumbSrc?: string;
    alt?: string;
    id?: string;  
};

export type ModelAsset = {
    type: "model";
    src: string;
    title?: string;
    thumbSrc?: string;
    id?: string;
};

export type Media = ImageAsset | VideoAsset | ModelAsset;

// Media Slide types
export type SingleMediaSlide = {
    type: "single";
    title?: string;
    contain?: boolean;
    media: Media;
};

export type RowMediaSlide = {
    type: "row";
    title?: string;
    contain?: boolean;
    items: Media[];
};

export type ColumnMediaSlide = {
    type: "column";
    title?: string;
    contain?: boolean;
    items: Media[];
};

export type MediaSlide =
    | SingleMediaSlide
    | RowMediaSlide
    | ColumnMediaSlide;

// Person types
export type Person = {
    id: string;
    name: string;
    asciiName: number[];
    link?: string;
};

export type TeamMember = {
    id: string;
    roles?: string[];
};

// Work type
export type Project = {
    id: string;
    title: string;
    subtitle: string;
    tags: string[];
    year: string;
    thumbnailSrc: string;
    description: string[];
    link?: string;
    git?: string;
    tools: string[];
    team?: TeamMember[];
    media: MediaSlide[];
};

// Tag type
export type Tag = {
    id: string;
    name: string;
    color: string;
    textColor: string;
};

// Icon type
export type Tool = {
    id: string;
    src: string;
    title: string;
};

export type Album = {
    id:string;
    title: string;
    artist: string;
    year: string;
    coverSrc:string;
    track: string;
    appleMusicId: string;
}

export type Photo = {
    url: string;
    date: string;
}

export const projects = PROJECTS as Project[];
export const people = PEOPLE as Person[];
export const tags = TAGS as Tag[];
export const tools = TOOLS as Tool[];
export const albums = ALBUMS as Album[];
export const photos = PHOTOS as Photo[]

// Images to preload
export function firstThumbnailSrc(project: Project): string | null {
    const slide = project.media[0];
    if (!slide) return null;

    const media = slide.type === "single" ? slide.media : slide.items[0];
    if (!media || media.type === "model") return null;

    return media.thumbSrc ?? toThumbSrc(media.src);
}

const thumbnailUrls = projects.map((project) => project.thumbnailSrc);
const firstThumbnailUrls = projects.map(firstThumbnailSrc).filter((src): src is string => !!src);
const toolUrls = tools.map((tool) => tool.src);
const albumsUrl = albums.map((album)=>album.coverSrc) 
export const imagesToPreload = [...firstThumbnailUrls,...thumbnailUrls, ...toolUrls, ...albumsUrl];

// Song previews to preload
export const songsToPreload = albums.map((album) => album.appleMusicId).filter((id): id is string => !!id);

export function getProjectById(id: string): Project | null {
    const project = projects.find((work) => work.id === id);
    return project || null;
}

export function getPersonById(id: string): Person | null {
    const person = people.find((person) => person.id === id);
    return person || null;
}

export function getTagById(id: string): Tag | null {
    const tag = tags.find((tag) => tag.id === id);
    return tag || null;
}
export function getToolById(id: string): Tool | null {
    const tool = tools.find((tool) => tool.id === id);
    return tool || null;
}

export function getTagsById(tagIds: string[]): Tag[] {
    const output = [] as Tag[];

    for (let i = 0; i < tagIds.length; i++) {
        const tag = getTagById(tagIds[i]);
        if (tag !== null) output.push(tag);
    }

    return output;
}

export const projectExists = (id?: string) => !!id && projects.some((p) => p.id === id);
