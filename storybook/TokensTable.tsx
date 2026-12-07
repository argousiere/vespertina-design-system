import { useState } from 'react';
import type { Token } from '@core/tokens/tokens';
import semanticTokensCss from '@core/tokens/tokens.css?raw';

type TokenType = Token['type'] | 'border-color' | 'height';

const declaredValues = new Map(
  [...semanticTokensCss.matchAll(/(--ves-[\w-]+):\s*([^;]+);/g)]
    .reverse()
    .map(([, variable, value]) => {
      return [
        variable,
        value
          .replace(/\s+/g, ' ')
          .replace(/\( /g, '(')
          .replace(/ \)/g, ')')
          .trim(),
      ];
    })
);

const resolveSize = (variable: string) => {
  const probe = document.createElement('div');
  probe.style.position = 'absolute';
  probe.style.width = `var(${variable})`;
  document.body.append(probe);
  const width = getComputedStyle(probe).width;
  probe.remove();
  return width;
};

const displayValue = (variable: string, rootStyle: CSSStyleDeclaration) => {
  const declared = declaredValues.get(variable);

  if (declared === undefined) {
    return rootStyle.getPropertyValue(variable).trim();
  }

  if (declared.startsWith('calc(')) {
    return resolveSize(variable);
  }

  return declared.replace(/var\((--[\w-]+)\)/g, '$1');
};

const TokenPreview = ({
  variable,
  type,
}: {
  variable: string;
  type: TokenType;
}) => {
  const value = `var(${variable})`;

  switch (type) {
    case 'color':
      return (
        <div
          style={{
            width: 24,
            aspectRatio: 1,
            border: '1px solid var(--ves-border-color)',
            background: value,
          }}
        />
      );
    case 'border-width':
      return (
        <div style={{ width: 48, height: value, background: 'currentcolor' }} />
      );
    case 'height':
      return (
        <div
          style={{
            width: 8,
            height: value,
            background: 'var(--ves-global-color-kyanite)',
          }}
        />
      );
    case 'border-color':
      return (
        <div
          style={{
            width: 48,
            height: 'var(--ves-border-width-1)',
            background: value,
          }}
        />
      );
    case 'border-radius':
      return (
        <div
          style={{
            width: 24,
            aspectRatio: 1,
            border: '1px solid currentcolor',
            borderRadius: value,
          }}
        />
      );
    case 'dimension':
    case 'spacing':
    case 'grid-size':
      return (
        <div
          style={{
            width: value,
            height: 8,
            background: 'var(--ves-global-color-kyanite)',
          }}
        />
      );
    case 'font-family':
      return <span style={{ fontFamily: value }}>Vespertina</span>;
    case 'font-size':
      return (
        <span
          style={{
            fontFamily: 'var(--ves-font-family-primary)',
            fontSize: value,
          }}
        >
          Aa
        </span>
      );
    case 'font-weight':
      return (
        <span
          style={{
            fontFamily: 'var(--ves-font-family-primary)',
            fontWeight: value,
          }}
        >
          Vespertina
        </span>
      );
    case 'letter-spacing':
      return (
        <span
          style={{
            fontFamily: 'var(--ves-font-family-primary)',
            letterSpacing: value,
          }}
        >
          VESPERTINA
        </span>
      );
    case 'line-height':
      return (
        <p
          style={{
            margin: 0,
            fontFamily: 'var(--ves-font-family-primary)',
            lineHeight: value,
          }}
        >
          We are made of starstuff.
          <br />
          The cosmos is within us.
        </p>
      );
    case 'duration':
    case 'easing':
      return null;
  }
};

const TokensTable = ({
  tokens,
}: {
  tokens: Record<string, { type: TokenType }>;
}) => {
  const [values] = useState(() => {
    const rootStyle = getComputedStyle(document.documentElement);

    return Object.fromEntries(
      Object.keys(tokens).map((variable) => {
        return [variable, displayValue(variable, rootStyle)];
      })
    );
  });

  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Value</th>
          <th>Example</th>
        </tr>
      </thead>
      <tbody>
        {Object.entries(tokens).map(([variable, token]) => {
          return (
            <tr key={variable}>
              <td>
                <code>{variable}</code>
              </td>
              <td>
                <code>{values[variable]}</code>
              </td>
              <td>
                <TokenPreview variable={variable} type={token.type} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

export default TokensTable;
