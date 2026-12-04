// Test-only adapter for Next's aliases, extensionless TS imports and server-only marker.
import { register } from "node:module";
register("./test-loader.mjs", import.meta.url);
