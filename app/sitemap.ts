import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://' + 'ai-resume-tailor-alpha.vercel.app',
      lastModified: new Date(),
    },
  ]
}
