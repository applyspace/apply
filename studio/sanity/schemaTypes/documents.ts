import { defineArrayMember, defineField, defineType } from 'sanity';
import { languageField, seoFields, seoGroups } from './shared';

/**
 * Sanity holds only the guides (founder, 8 Dec 2026: store only what is useful). Navigation, pages, features and plans
 * live in the website's code (apps/web/src/site/content).
 */
export const resource = defineType({
  name: 'resource',
  title: 'Guide',
  type: 'document',
  groups: seoGroups,
  fields: [
    languageField,
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', type: 'slug', options: { source: 'title', maxLength: 80 }, validation: (r) => r.required() }),
    defineField({ name: 'excerpt', type: 'text', rows: 3, description: 'Shown in lists and as the default meta description.', validation: (r) => r.required().max(200) }),
    defineField({ name: 'category', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'author', type: 'string', initialValue: 'The Apply team' }),
    defineField({ name: 'publishedAt', type: 'date', validation: (r) => r.required() }),
    defineField({ name: 'updatedAt', type: 'date' }),
    defineField({ name: 'cover', type: 'image', options: { hotspot: true }, fields: [defineField({ name: 'alt', type: 'string', description: 'Required when a cover is set.', validation: (r) => r.custom((alt, ctx) => ((ctx.parent as { asset?: unknown } | undefined)?.asset && !alt ? 'Alt text is required' : true)) })] }),
    defineField({
      name: 'body',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{ title: 'Paragraph', value: 'normal' }, { title: 'H2', value: 'h2' }, { title: 'H3', value: 'h3' }, { title: 'Quote', value: 'blockquote' }],
          lists: [{ title: 'Bullet', value: 'bullet' }, { title: 'Numbered', value: 'number' }],
        }),
        defineArrayMember({ type: 'image', fields: [defineField({ name: 'alt', type: 'string', validation: (r) => r.required() })] }),
      ],
    }),
    ...seoFields,
  ],
  orderings: [{ title: 'Newest first', name: 'publishedDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: { select: { title: 'title', subtitle: 'category', media: 'cover' } },
});
