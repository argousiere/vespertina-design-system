import type { Meta, StoryObj } from '@storybook/react-vite';

const height = 'calc(var(--ves-grid-size) * 6)';

const meta = {
  title: 'Base/Background',
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Dark = {
  render: () => {
    return <div style={{ height }} />;
  },
} satisfies Story;

export const Gradient = {
  render: () => {
    return (
      <div
        style={{
          height,
          background:
            'linear-gradient(to bottom, var(--ves-background-start-color), var(--ves-background-end-color))',
        }}
      />
    );
  },
} satisfies Story;

export const Vignette = {
  render: () => {
    return (
      <div
        style={{
          height,
          backgroundColor: 'var(--ves-global-color-light)',
          backgroundImage: `radial-gradient(var(--ves-vignette-glow-start) 29%, var(--ves-vignette-glow-end) 100%),
            radial-gradient(var(--ves-vignette-shadow-start) 71%, var(--ves-vignette-shadow-end) 100%)`,
        }}
      />
    );
  },
} satisfies Story;

export const Grid = {
  render: () => {
    return (
      <div
        className="vespertina-theme--dark"
        style={{ height, background: 'var(--ves-global-color-midnight)' }}
      />
    );
  },
} satisfies Story;

export const MainGlow = {
  render: () => {
    return <div className="ves-entry" style={{ height }} />;
  },
} satisfies Story;
