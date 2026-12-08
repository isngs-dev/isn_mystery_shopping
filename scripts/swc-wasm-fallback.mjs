// This machine's Windows Application Control policy blocks Next's native SWC binary.
// Next then falls back to WASM, but looks for it in node_modules/next/wasm and tries to
// download it there. Copy the installed @next/swc-wasm-nodejs into place instead.
import { cpSync, existsSync } from "node:fs";

const src = "node_modules/@next/swc-wasm-nodejs";
const dest = "node_modules/next/wasm/@next/swc-wasm-nodejs";
if (existsSync(src) && !existsSync(`${dest}/wasm.js`)) {
  cpSync(src, dest, { recursive: true });
  console.log("swc-wasm-fallback: copied WASM compiler for Next.js");
}
