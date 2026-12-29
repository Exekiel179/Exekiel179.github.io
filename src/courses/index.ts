import type { Course } from "./types";
import { stroop } from "./stroop";
export const COURSES: Course[] = [stroop];
export const courseUrl = (c: Course) => `/courses/${c.id}/`;
