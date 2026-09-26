/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Permite imagens locais (public/images) e, no futuro, um provedor externo
    // (Cloudinary, S3, Vercel Blob) sem precisar mexer no restante do código —
    // basta adicionar o domínio real aqui quando a loja migrar as imagens.
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
};

module.exports = nextConfig;
