import type { StorybookConfig } from '@storybook/nextjs-vite';
export default {
  stories: ['../stories/**/*.stories.tsx'],
  framework: '@storybook/nextjs-vite',
  staticDirs: ['../public'],
  addons: ['@storybook/addon-docs'],
} satisfies StorybookConfig;
