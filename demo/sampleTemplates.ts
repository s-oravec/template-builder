import type { Template } from '@template-builder/core/types'

export const sampleTemplate: Template = {
  id: 'person-template',
  name: 'Person Profile',
  root: {
    id: 'root',
    type: 'container',
    direction: 'vertical',
    children: [
      {
        id: 'header-row',
        type: 'container',
        direction: 'horizontal',
        children: [
          {
            id: 'header-main',
            type: 'container',
            direction: 'vertical',
            span: 8,
            children: [
              {
                id: 'w-name',
                type: 'widget',
                widgetType: 'text',
                binding: { mode: 'property', propertyPath: 'name' },
                config: { fontSize: 28, fontWeight: 'bold' },
              },
              {
                id: 'w-title',
                type: 'widget',
                widgetType: 'text',
                binding: { mode: 'property', propertyPath: 'title' },
                config: { fontSize: 16, color: '#666666' },
              },
            ],
          },
          {
            id: 'header-side',
            type: 'container',
            direction: 'vertical',
            span: 4,
            children: [
              {
                id: 'w-tags',
                type: 'widget',
                widgetType: 'pills',
                binding: { mode: 'property', propertyPath: 'tags' },
                config: { background: '#e3f2fd', color: '#1565c0' },
              },
            ],
          },
        ],
      },
      {
        id: 'body-row',
        type: 'container',
        direction: 'horizontal',
        children: [
          {
            id: 'body-main',
            type: 'container',
            direction: 'vertical',
            span: 8,
            children: [
              {
                id: 'w-bio',
                type: 'widget',
                widgetType: 'markdown',
                binding: { mode: 'property', propertyPath: 'bio' },
                config: {},
              },
            ],
          },
          {
            id: 'body-side',
            type: 'container',
            direction: 'vertical',
            span: 4,
            children: [
              {
                id: 'w-info-label',
                type: 'widget',
                widgetType: 'text',
                binding: { mode: 'static', staticValue: 'Details' },
                config: { fontSize: 14, fontWeight: 'bold', color: '#999' },
              },
              {
                id: 'w-location',
                type: 'widget',
                widgetType: 'text',
                binding: { mode: 'property', propertyPath: 'details.location' },
                config: {},
              },
            ],
          },
        ],
      },
      {
        id: 'contacts-row',
        type: 'container',
        direction: 'horizontal',
        children: [
          {
            id: 'contacts-col',
            type: 'container',
            direction: 'vertical',
            span: 12,
            children: [
              {
                id: 'w-contacts-label',
                type: 'widget',
                widgetType: 'text',
                binding: { mode: 'static', staticValue: 'Contacts' },
                config: { fontSize: 18, fontWeight: 'bold' },
              },
              {
                id: 'w-contacts',
                type: 'widget',
                widgetType: 'table',
                binding: { mode: 'property', propertyPath: 'contacts' },
                config: {
                  columns: [
                    { header: 'Name', propertyKey: 'name' },
                    { header: 'Role', propertyKey: 'role' },
                    { header: 'Email', propertyKey: 'email' },
                  ],
                },
              },
            ],
          },
        ],
      },
    ],
  },
}
