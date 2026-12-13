/** Static export: every marketing page is pre-rendered HTML (good for SEO) and the
 *  app runs in the browser, so the whole site can be hosted on any static host. */
const nextConfig = { output: "export", trailingSlash: true, images: { unoptimized: true } };
export default nextConfig;
