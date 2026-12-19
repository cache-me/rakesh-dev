import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Projects } from './collections/Projects'
import { Inquiries } from './collections/Inquiries'
import { Blogs } from './collections/Blogs'
import { Experiences } from './collections/Experiences'
import { Education } from './collections/Education'
import { SiteProfile } from './globals/SiteProfile'
import { AboutPage } from './globals/AboutPage'
import { PlaygroundPage } from './globals/PlaygroundPage'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const minioEndpoint = process.env.MINIO_ENDPOINT || 'http://localhost:9100'
const minioBucket = process.env.MINIO_BUCKET || 'portfolio-media'
const minioPublicUrl = process.env.MINIO_PUBLIC_URL || minioEndpoint

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' | Portfolio CMS',
    },
  },
  collections: [Users, Media, Projects, Inquiries, Blogs, Experiences, Education],
  globals: [SiteProfile, AboutPage, PlaygroundPage],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'dev-portfolio-payload-secret-key',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    push: false,
    pool: {
      connectionString:
        process.env.DATABASE_URI ||
        'postgresql://portfolio:portfolio_secret@localhost:5440/portfolio',
    },
  }),
  sharp,
  plugins: [
    s3Storage({
      collections: {
        media: {
          prefix: 'uploads',
          generateFileURL: ({ filename: file, prefix }) => {
            const key = prefix ? `${prefix}/${file}` : file
            return `${minioPublicUrl.replace(/\/$/, '')}/${minioBucket}/${key}`
          },
        },
      },
      bucket: minioBucket,
      config: {
        credentials: {
          accessKeyId: process.env.MINIO_ACCESS_KEY || 'minioadmin',
          secretAccessKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
        },
        region: process.env.MINIO_REGION || 'us-east-1',
        endpoint: minioEndpoint,
        forcePathStyle: true,
      },
    }),
  ],
})
