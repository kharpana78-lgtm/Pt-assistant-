import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pdf-parse ships a pdf.worker.mjs that must be resolved from node_modules
  // at runtime; bundling it breaks the worker. Keep it external on the server.
  serverExternalPackages: ["pdf-parse", "@napi-rs/canvas", "@huggingface/transformers", "msedge-tts", "ffmpeg-static"],
};

export default nextConfig;
