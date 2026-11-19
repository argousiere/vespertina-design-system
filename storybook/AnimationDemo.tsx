import { useState } from 'react';
import Button from '@components/Button';

export interface AnimationDemoRow {
  name: string;
  duration: string;
  easing: string;
}

type PlayState = 'stopped' | 'playing' | 'stopping';

const AnimationDemoItem = ({ name, duration, easing }: AnimationDemoRow) => {
  const [playState, setPlayState] = useState<PlayState>('stopped');
  const action = playState === 'playing' ? 'Stop' : 'Play';
  const isAnimating = playState !== 'stopped';

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--ves-spacing-3)',
      }}
    >
      <Button
        style={{
          justifyContent: 'center',
          width: 'calc(var(--ves-grid-size) * 2)',
        }}
        text={action}
        aria-label={`${action} ${name}`}
        onClick={() => {
          return setPlayState(playState === 'playing' ? 'stopping' : 'playing');
        }}
      />
      <code style={{ flex: 1 }}>{name}</code>
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          width: 'calc(var(--ves-grid-size) * 2)',
          aspectRatio: 1,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 'calc(var(--ves-grid-size) / 2)',
            aspectRatio: 1,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: '-100%',
              borderRadius: '50%',
              background: 'var(--ves-global-color-aurora)',
              opacity: 0,
              animation: isAnimating
                ? `storybook-animation-ring ${duration} ${easing} infinite`
                : 'none',
            }}
            onAnimationIteration={() => {
              if (playState === 'stopping') {
                setPlayState('stopped');
              }
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background: 'var(--ves-global-color-aurora-light-4)',
              boxShadow:
                '0 0 8px oklch(from var(--ves-global-color-black) l c h / 0.3)',
            }}
          />
        </div>
      </div>
    </div>
  );
};

const AnimationDemo = ({ rows }: { rows: AnimationDemoRow[] }) => {
  return (
    <div style={{ display: 'grid', gap: 'var(--ves-spacing-3)', width: 480 }}>
      <style>
        {`@keyframes storybook-animation-ring {
          0% { transform: scale(0.33); opacity: 1; }
          80%, 100% { opacity: 0; }
        }`}
      </style>

      {rows.map((row) => {
        return <AnimationDemoItem key={row.name} {...row} />;
      })}
    </div>
  );
};

export default AnimationDemo;
