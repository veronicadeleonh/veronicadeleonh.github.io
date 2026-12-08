/** Static export: the site stays deployable to GitHub Pages, like the Hugo version. */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};
export default nextConfig;
