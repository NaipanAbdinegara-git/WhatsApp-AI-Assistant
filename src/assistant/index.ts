import { gateway } from "../ai/index.js";
import { Assistant } from "./assistant.js";

export * from "./types.js";
export { Assistant } from "./assistant.js";

export const assistant = new Assistant(gateway);
