import source from './tokens.json' with { type: 'json' };

type StringValue = { value: string };
type NumberValue = { value: number; unit?: 'rem' | 'px' | 'ms' | 's' | 'em' };
type FluidNumberValue = NumberValue & { min?: number };

type BaseToken<T extends string, V extends StringValue | NumberValue> = {
  name?: string;
  type: T;
} & V;

export type ColorToken = BaseToken<'color', StringValue>;
export type FontFamilyToken = BaseToken<'font-family', StringValue>;
export type FontSizeToken = BaseToken<'font-size', FluidNumberValue>;
export type FontWeightToken = BaseToken<'font-weight', NumberValue>;
export type SpacingToken = BaseToken<'spacing', FluidNumberValue>;
export type GridSizeToken = BaseToken<'grid-size', NumberValue>;
export type DimensionToken = BaseToken<'dimension', NumberValue>;
export type LineHeightToken = BaseToken<'line-height', NumberValue>;
export type BorderWidthToken = BaseToken<'border-width', NumberValue>;
export type BorderRadiusToken = BaseToken<'border-radius', NumberValue>;
export type DurationToken = BaseToken<'duration', NumberValue>;
export type EasingToken = BaseToken<'easing', StringValue>;
export type LetterSpacingToken = BaseToken<'letter-spacing', NumberValue>;

export type Token =
  | ColorToken
  | FontFamilyToken
  | FontSizeToken
  | FontWeightToken
  | SpacingToken
  | GridSizeToken
  | DimensionToken
  | LineHeightToken
  | BorderWidthToken
  | BorderRadiusToken
  | DurationToken
  | EasingToken
  | LetterSpacingToken;

const EXTENSION = 'com.github.argousiere.vespertina';

type DimensionValue = { value: number; unit: 'px' | 'rem' };
type ColorValue = {
  colorSpace: 'oklch';
  components: number[];
  alpha?: number;
};
type DurationValue = { value: number; unit: 'ms' | 's' };

type SourceToken<V> = {
  $value: V;
  $extensions?: {
    [EXTENSION]?: { min?: DimensionValue; unit?: 'em' };
  };
};

type SourceGroup<V> = {
  [key: string]: SourceToken<V> | string;
};

interface Source {
  ves: {
    'font-size-base': SourceToken<DimensionValue>;
    global: { color: SourceGroup<ColorValue> };
    grid: SourceGroup<DimensionValue>;
    'font-family': SourceGroup<string[]>;
    'font-size': SourceGroup<DimensionValue>;
    'font-weight': SourceGroup<number>;
    'line-height': SourceGroup<number>;
    'letter-spacing': SourceGroup<number>;
    spacing: SourceGroup<DimensionValue>;
    'border-width': SourceGroup<DimensionValue>;
    'border-radius': SourceGroup<DimensionValue>;
    duration: SourceGroup<DurationValue>;
    easing: SourceGroup<number[]>;
  };
}

const { ves } = source as Source;

const genericFontFamilies = new Set([
  'serif',
  'sans-serif',
  'monospace',
  'cursive',
  'fantasy',
  'system-ui',
]);

const groupTokens = <V, T extends Token>(
  group: SourceGroup<V>,
  prefix: string,
  toToken: (key: string, token: SourceToken<V>) => T
) => {
  return Object.fromEntries(
    Object.entries(group)
      .filter((entry): entry is [string, SourceToken<V>] => {
        return !entry[0].startsWith('$');
      })
      .map(([key, token]) => {
        return [`${prefix}-${key}`, toToken(key, token)];
      })
  );
};

const dimension = <V extends DimensionValue>(token: SourceToken<V>) => {
  const min = token.$extensions?.[EXTENSION]?.min;

  return {
    value: token.$value.value,
    unit: token.$value.unit,
    ...(min && { min: min.value }),
  };
};

const titleCase = (key: string) => {
  return key
    .split('-')
    .map((word) => {
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
};

const color = ({ components, alpha }: ColorValue) => {
  return `oklch(${components.join(' ')}${alpha === undefined ? '' : ` / ${alpha}`})`;
};

const fontFamily = (families: string[]) => {
  return families
    .map((family) => {
      return genericFontFamilies.has(family) ? family : `'${family}'`;
    })
    .join(', ');
};

const tokens = {
  base: {
    '--ves-font-size-base': {
      type: 'font-size',
      name: 'base',
      ...dimension(ves['font-size-base']),
    },
  } satisfies Record<string, FontSizeToken>,

  colors: groupTokens(ves.global.color, '--ves-global-color', (key, token) => {
    return {
      type: 'color',
      name: titleCase(key),
      value: color(token.$value),
    } satisfies ColorToken;
  }),

  grid: groupTokens(ves.grid, '--ves-grid', (key, token) => {
    return {
      type: key === 'size' ? 'grid-size' : 'dimension',
      name: key,
      ...dimension(token),
    } satisfies GridSizeToken | DimensionToken;
  }),

  'font-families': groupTokens(
    ves['font-family'],
    '--ves-font-family',
    (key, token) => {
      return {
        type: 'font-family',
        name: key,
        value: fontFamily(token.$value),
      } satisfies FontFamilyToken;
    }
  ),

  'font-sizes': groupTokens(
    ves['font-size'],
    '--ves-font-size',
    (key, token) => {
      return {
        type: 'font-size',
        name: key,
        ...dimension(token),
      } satisfies FontSizeToken;
    }
  ),

  'font-weights': groupTokens(
    ves['font-weight'],
    '--ves-font-weight',
    (key, token) => {
      return {
        type: 'font-weight',
        name: key,
        value: token.$value,
      } satisfies FontWeightToken;
    }
  ),

  'line-heights': groupTokens(
    ves['line-height'],
    '--ves-line-height',
    (key, token) => {
      return {
        type: 'line-height',
        name: key,
        value: token.$value,
      } satisfies LineHeightToken;
    }
  ),

  'letter-spacings': groupTokens(
    ves['letter-spacing'],
    '--ves-letter-spacing',
    (key, token) => {
      return {
        type: 'letter-spacing',
        name: key,
        value: token.$value,
        unit: token.$extensions?.[EXTENSION]?.unit,
      } satisfies LetterSpacingToken;
    }
  ),

  spacing: groupTokens(ves.spacing, '--ves-spacing', (key, token) => {
    return {
      type: 'spacing',
      name: key,
      ...dimension(token),
    } satisfies SpacingToken;
  }),

  'border-widths': groupTokens(
    ves['border-width'],
    '--ves-border-width',
    (key, token) => {
      return {
        type: 'border-width',
        name: key,
        ...dimension(token),
      } satisfies BorderWidthToken;
    }
  ),

  'border-radii': groupTokens(
    ves['border-radius'],
    '--ves-border-radius',
    (key, token) => {
      return {
        type: 'border-radius',
        name: key,
        ...dimension(token),
      } satisfies BorderRadiusToken;
    }
  ),

  durations: groupTokens(ves.duration, '--ves-duration', (key, token) => {
    return {
      type: 'duration',
      name: key,
      value: token.$value.value,
      unit: token.$value.unit,
    } satisfies DurationToken;
  }),

  easings: groupTokens(ves.easing, '--ves-easing', (key, token) => {
    return {
      type: 'easing',
      name: key,
      value: `cubic-bezier(${token.$value.join(', ')})`,
    } satisfies EasingToken;
  }),
};

export default tokens;
