import { render } from '@testing-library/react';
import { TwitterOutlined } from '@ant-design/icons-svg';
import * as React from 'react';
import { vi } from 'vitest';
import { SmileOutlined } from '../src';
import Icon from '../src/components/IconBase';
import IconContext from '../src/components/Context';
import { updateCSS } from '../src/cssUtils';

const IconProvider = IconContext.Provider;

describe('Render with styles', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
  });

  it('icon style will inset top of head', () => {
    const head = document.querySelector('head')!;
    const meta = document.createElement('meta');
    head.appendChild(meta);
    render(<Icon icon={TwitterOutlined} />);
    expect(head.firstElementChild!.tagName).toBe('STYLE');
  });

  it('shadow root support', () => {
    const shadowRoot = document.createElement('div');
    document.body.appendChild(shadowRoot);

    const shadow = shadowRoot.attachShadow({ mode: 'open' });
    const reactRoot = document.createElement('div');
    shadow.appendChild(reactRoot);

    render(<SmileOutlined />, { container: reactRoot });

    expect(document.querySelector('style')).toBeFalsy();
    expect(shadow.querySelector('style')).toBeTruthy();
  });

  it('layered styles do not reuse a prepended unlayered style node', () => {
    const head = document.querySelector('head')!;
    const layerOrder = document.createElement('style');
    layerOrder.innerHTML = '@layer reset, antd;';
    head.appendChild(layerOrder);

    // An icon without layer context mounts first and prepends unlayered styles
    render(<Icon icon={TwitterOutlined} />);
    // A layered icon mounts later
    render(
      <IconProvider value={{ layer: 'antd' }}>
        <Icon icon={TwitterOutlined} />
      </IconProvider>,
    );

    const styles = Array.from(head.querySelectorAll('style'));
    const layered = styles.filter((style) => style.innerHTML.includes('@layer antd {'));

    expect(head.firstElementChild!.innerHTML).not.toContain('@layer');
    expect(layered).toHaveLength(1);
    expect(styles.indexOf(layered[0])).toBeGreaterThan(styles.indexOf(layerOrder));
  });

  it('updateCSS should do nothing without DOM', () => {
    vi.stubGlobal('window', undefined);

    expect(updateCSS('.anticon {}', 'ssr-test')).toBeNull();
  });
});

describe('zeroRuntime', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
  });

  it('should not inject styles when zeroRuntime is true', () => {
    render(
      <IconProvider value={{ zeroRuntime: true }}>
        <Icon icon={TwitterOutlined} />
      </IconProvider>,
    );

    expect(document.head.querySelector('style')).toBeFalsy();
  });

  it('should still inject styles when zeroRuntime is false', () => {
    render(
      <IconProvider value={{ zeroRuntime: false }}>
        <Icon icon={TwitterOutlined} />
      </IconProvider>,
    );

    expect(document.head.querySelector('style')).toBeTruthy();
  });

  it('should still inject styles when zeroRuntime is not set', () => {
    render(<Icon icon={TwitterOutlined} />);

    expect(document.head.querySelector('style')).toBeTruthy();
  });

  it('should not inject styles into shadow root when zeroRuntime is true', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    const shadow = container.attachShadow({ mode: 'open' });
    const reactRoot = document.createElement('div');
    shadow.appendChild(reactRoot);

    render(
      <IconProvider value={{ zeroRuntime: true }}>
        <SmileOutlined />
      </IconProvider>,
      { container: reactRoot },
    );

    expect(document.head.querySelector('style')).toBeFalsy();
    expect(shadow.querySelector('style')).toBeFalsy();
  });
});
