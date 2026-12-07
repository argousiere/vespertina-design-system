import type { Meta, StoryObj } from '@storybook/react-vite';
import tokens from '@core/tokens/tokens';
import AnimationDemo from './AnimationDemo';

const meta = {
  title: 'Design Tokens/Animation',
  parameters: {
    layout: 'centered',
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Durations = {
  render: () => {
    return (
      <AnimationDemo
        rows={Object.entries(tokens.durations).map(([variable, token]) => {
          return {
            name: `${variable} (${token.value}${token.unit})`,
            duration: `var(${variable})`,
            easing: 'var(--ves-easing-in-out)',
          };
        })}
      />
    );
  },
} satisfies Story;

export const Easings = {
  render: () => {
    return (
      <AnimationDemo
        rows={Object.entries(tokens.easings).map(([variable, token]) => {
          return {
            name: `${variable} (${token.value})`,
            duration: 'var(--ves-duration-4)',
            easing: `var(${variable})`,
          };
        })}
      />
    );
  },
} satisfies Story;
