import type { Meta, StoryObj } from '@storybook/react';
import { AnimatedHeroSection } from './AnimatedHeroSection';

const meta: Meta<typeof AnimatedHeroSection> = {
  title: 'Components/AnimatedHeroSection',
  component: AnimatedHeroSection,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Ultra-professional animated hero section with GSAP animations and scroll-driven effects.',
      },
    },
  },
  argTypes: {
    onGetStarted: { action: 'get-started-clicked' },
    onWatchDemo: { action: 'watch-demo-clicked' },
    className: {
      control: 'text',
      description: 'Additional CSS classes',
    },
  },
  decorators: [
    (Story) => (
      <div className="min-h-screen">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof AnimatedHeroSection>;

export const Default: Story = {
  args: {},
};

export const WithCustomActions: Story = {
  args: {
    onGetStarted: () => console.log('Custom get started action'),
    onWatchDemo: () => console.log('Custom watch demo action'),
  },
};

export const WithCustomClassName: Story = {
  args: {
    className: 'custom-hero-section',
  },
};

export const Interactive: Story = {
  args: {
    onGetStarted: () => {
      alert('Get Started clicked!');
    },
    onWatchDemo: () => {
      alert('Watch Demo clicked!');
    },
  },
  parameters: {
    docs: {
      description: {
        story: 'Interactive version with alert actions for testing.',
      },
    },
  },
};
