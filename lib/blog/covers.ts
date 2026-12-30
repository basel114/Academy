import type { Course } from "@/lib/catalog";
import type { Post } from "./types";

const fallback = "/covers/ai-essentials.jpg";

/** The post's own cover, else its course's cover, else a default academy image. */
export const coverFor = (post: Post, courses: Course[]) =>
  post.cover ?? courses.find(course => course.slug === post.course)?.cover_image ?? fallback;
