import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './sanity/schemaTypes';

/**
 * Sanity Studio config. Run with `pnpm studio` (needs SANITY_STUDIO_PROJECT_ID and SANITY_STUDIO_DATASET).
 * The studio is a separate app from the website: it is not part of the Next.js bundle.
 */
export default defineConfig({
  name: 'applyspace',
  title: 'Apply website',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'missing-project-id',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Website')
          .items([
            S.documentTypeListItem('resource').title('Guides'),
          ]),
    }),
  ],
  schema: { types: schemaTypes },
});
