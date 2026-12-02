import { fireEvent, render as testingLibRender } from '@testing-library/react';
import { Tooltip } from 'antd';
import * as React from 'react';
import Icon, {
  CheckCircleTwoTone,
  ClockCircleOutlined,
  CloseCircleFilled,
  createFromIconfontCN,
  getTwoToneColor,
  HomeOutlined,
  IconProvider,
  LoadingOutlined,
  SettingFilled,
  setTwoToneColor,
  SmileOutlined,
  SyncOutlined,
} from '../src';
import { getSecondaryColor } from '../src/utils';
import AntdIcon from '../src/components/AntdIcon';
import AntdIconLight from '../src/components/AntdIconLight';

const simulate = (node: Element, event: string) => {
  switch (event) {
    case 'click':
      fireEvent.click(node);
      break;
    case 'mouseenter':
      fireEvent.mouseEnter(node);
      break;
    case 'mouseleave':
      fireEvent.mouseLeave(node);
      break;
    case 'keyup':
      fireEvent.keyUp(node);
      break;
    default:
      fireEvent(node, new Event(event));
  }
};

function render(node: React.ReactElement) {
  const { container } = testingLibRender(node);
  return container.firstElementChild ?? container;
}

function snapshotOf(value: any) {
  if (value && typeof value.render === 'function') {
    return value.render();
  }
  return value;
}

function mount(node: React.ReactElement, options?: { attachTo?: HTMLElement }) {
  const container = options?.attachTo;
  const view = testingLibRender(node, container ? { container } : undefined);

  return {
    ...view,
    setProps: (nextProps: any) => {
      view.rerender(React.cloneElement(node, nextProps));
    },
    find: (selector: string) => {
      const nodes = Array.from(view.container.querySelectorAll(selector));
      return {
        length: nodes.length,
        at: (index: number) => ({
          simulate: (event: string) => simulate(nodes[index], event),
        }),
      };
    },
    render: () => view.container.firstElementChild ?? view.container,
  };
}

function mountTest(Component) {
  describe('mount and unmount', () => {
    // https://github.com/ant-design/ant-design/pull/18441
    it('component could be updated and unmounted without errors', () => {
      const wrapper = mount(<Component />);
      expect(() => {
        wrapper.setProps({});
        wrapper.unmount();
      }).not.toThrow();
    });
  });
}

describe('Icon', () => {
  mountTest(HomeOutlined);
  mountTest(CheckCircleTwoTone);

  it.each([
    ['undefined single-tone', AntdIconLight, undefined],
    ['null single-tone', AntdIconLight, null],
    ['symbol single-tone', AntdIconLight, Symbol('icon')],
    ['undefined two-tone', AntdIcon, undefined],
    ['null two-tone', AntdIcon, null],
    ['symbol two-tone', AntdIcon, Symbol('icon')],
  ])('should render null for an invalid %s icon definition', (_, IconComponent, icon) => {
    const { container } = testingLibRender(<IconComponent icon={icon as any} />);

    expect(container.innerHTML).toBe('');
  });

  it('should render to a <span class="xxx"><svg>...</svg></span>', () => {
    const wrapper = render(<HomeOutlined className="my-icon-classname" />);
    expect(snapshotOf(wrapper)).toMatchSnapshot();
  });

  it('should support basic usage', () => {
    const wrapper = render(
      <div>
        <HomeOutlined />
        <SettingFilled />
        <SmileOutlined />
        <SyncOutlined spin />
        <LoadingOutlined />
      </div>,
    );
    expect(snapshotOf(wrapper)).toMatchSnapshot();
  });

  it('should support event listeners', () => {
    const onClickHandler = jest.fn();
    const onKeyUpHandler = jest.fn();
    const onMouseEnterHandler = jest.fn();
    const wrapper = mount(
      <div>
        <HomeOutlined onClick={onClickHandler} />
        <SettingFilled />
        <SmileOutlined onMouseEnter={onMouseEnterHandler} />
        <SyncOutlined spin onKeyUp={onKeyUpHandler} />
      </div>,
    );
    expect(snapshotOf(wrapper)).toMatchSnapshot();

    const icon1 = wrapper.find('span').at(0);
    icon1.simulate('click');
    expect(onClickHandler).toBeCalledTimes(1);

    const icon2 = wrapper.find('span').at(2);
    icon2.simulate('mouseenter');
    expect(onMouseEnterHandler).toBeCalledTimes(1);

    const icon3 = wrapper.find('span').at(3);
    icon3.simulate('keyup');
    expect(onKeyUpHandler).toBeCalledTimes(1);
  });

  it('should support two-tone icon', () => {
    let wrapper = render(<CheckCircleTwoTone twoToneColor="#f5222d" />);
    expect(snapshotOf(wrapper)).toMatchSnapshot();

    wrapper = render(<CheckCircleTwoTone twoToneColor={['#f5222d', '#eb2f96']} />);
    expect(snapshotOf(wrapper)).toMatchSnapshot();
  });

  it('should support config global two-tone primary color', () => {
    expect(typeof getTwoToneColor()).toBe('string');

    setTwoToneColor('#1890ff');
    expect(getTwoToneColor()).toBe('#1890ff');
    let wrapper = render(<CheckCircleTwoTone />);
    expect(snapshotOf(wrapper)).toMatchSnapshot();

    setTwoToneColor(['#1890ff', '#eb2f96']);
    expect(getTwoToneColor()).toEqual(['#1890ff', '#eb2f96']);

    wrapper = render(<CheckCircleTwoTone />);
    expect(snapshotOf(wrapper)).toMatchSnapshot();

    setTwoToneColor(['#1890ff', getSecondaryColor('#1890ff')]);
    expect(getTwoToneColor()).toEqual(['#1890ff', getSecondaryColor('#1890ff')]);

    wrapper = render(<CheckCircleTwoTone />);
    expect(snapshotOf(wrapper)).toMatchSnapshot();
  });

  it('should support pass svg paths as children', () => {
    const wrapper = render(
      <Icon viewBox="0 0 24 24">
        <title>Cool Home</title>
        <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
      </Icon>,
    );
    expect(snapshotOf(wrapper)).toMatchSnapshot();
  });

  it('should support event listeners when passing svg paths as children', () => {
    const onClickHandler = jest.fn();
    const onKeyUpHandler = jest.fn();
    const onMouseEnterHandler = jest.fn();

    const wrapper = mount(
      <Icon
        viewBox="0 0 24 24"
        onClick={onClickHandler}
        onKeyUp={onKeyUpHandler}
        onMouseEnter={onMouseEnterHandler}
      >
        <title>Cool Home</title>
        <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
      </Icon>,
    );
    expect(snapshotOf(wrapper)).toMatchSnapshot();
    const icon = wrapper.find('span').at(0);
    icon.simulate('click');
    expect(onClickHandler).toBeCalledTimes(1);
    icon.simulate('mouseenter');
    expect(onMouseEnterHandler).toBeCalledTimes(1);
    icon.simulate('keyup');
    expect(onKeyUpHandler).toBeCalledTimes(1);
  });

  it('should give warning and render <i>{null}</i>', () => {
    const wrapper = render(<Icon viewBox="0 0 24 24" />);
    expect(snapshotOf(wrapper)).toMatchSnapshot();
  });

  it('should support wrapped by Tooltip', () => {
    const onVisibleChange = jest.fn();
    const wrapper = mount(
      <Tooltip
        title="xxxxx"
        mouseEnterDelay={0}
        mouseLeaveDelay={0}
        onVisibleChange={onVisibleChange}
      >
        <HomeOutlined />
      </Tooltip>,
    );
    expect(wrapper.find('span')).toHaveLength(1);
    const icon = wrapper.find('span').at(0);
    icon.simulate('mouseenter');
    expect(onVisibleChange).toHaveBeenCalledWith(true);
    icon.simulate('mouseleave');
    expect(onVisibleChange).toHaveBeenCalledWith(false);
  });

  it('should support custom usage of children', () => {
    expect(() => {
      render(<Icon>&E648</Icon>);
    }).not.toThrow();
  });

  it('support render svg as component', () => {
    const renderSvg = () => (
      <svg viewBox="0 0 1024 1024" width="1em" height="1em" fill="currentColor" />
    );
    const SvgIcon = (props) => <Icon component={renderSvg} {...props} />;

    expect(mount(<SvgIcon />).render()).toMatchSnapshot();
  });

  describe('warning on conflicting theme', () => {
    let errorSpy;
    beforeEach(() => {
      errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      errorSpy.mockRestore();
    });

    it('does not warn', () => {
      mount(<ClockCircleOutlined />);
      expect(errorSpy).not.toHaveBeenCalled();
    });
  });

  describe('`component` prop', () => {
    it('can access to svg defs if has children', () => {
      const wrapper = render(
        <Icon
          className="my-home-icon"
          component={(svgProps) => (
            <svg {...svgProps}>
              <defs>
                <linearGradient id="gradient">
                  <stop offset="20%" stopColor="#39F" />
                  <stop offset="90%" stopColor="#F3F" />
                </linearGradient>
              </defs>
              {React.Children.map(svgProps.children, (child: any) =>
                React.cloneElement(
                  child,
                  child.type === 'path' ? { fill: 'scriptUrl(#gradient)' } : {},
                ),
              )}
            </svg>
          )}
        >
          <title>Cool Home</title>
          <path d="'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z'" />
        </Icon>,
      );
      expect(snapshotOf(wrapper)).toMatchSnapshot();
    });
  });

  it('should support svg react component', () => {
    // children props would make no sense
    const SvgComponent = (props) => (
      <svg viewBox="0 0 24 24" {...props}>
        <title>Custom Svg</title>
        <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
      </svg>
    );

    const wrapper = render(
      <Icon className="my-home-icon" component={SvgComponent}>
        <title>Cool Home</title>
        <path d="'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z'" />
      </Icon>,
    );
    expect(snapshotOf(wrapper)).toMatchSnapshot();
  });

  it('should support event listeners', () => {
    const onClickHandler = jest.fn();
    const onKeyUpHandler = jest.fn();
    const onMouseEnterHandler = jest.fn();
    // children props would make no sense
    const SvgComponent = (props) => (
      <svg viewBox="0 0 24 24" {...props}>
        <title>Custom Svg</title>
        <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
      </svg>
    );

    const wrapper = mount(
      <Icon
        className="my-home-icon"
        component={SvgComponent}
        onClick={onClickHandler}
        onKeyUp={onKeyUpHandler}
        onMouseEnter={onMouseEnterHandler}
      >
        <title>Cool Home</title>
        <path d="'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z'" />
      </Icon>,
    );
    expect(snapshotOf(wrapper)).toMatchSnapshot();

    const icon = wrapper.find('span').at(0);
    icon.simulate('click');
    expect(onClickHandler).toBeCalledTimes(1);
    icon.simulate('mouseenter');
    expect(onMouseEnterHandler).toBeCalledTimes(1);
    icon.simulate('keyup');
    expect(onKeyUpHandler).toBeCalledTimes(1);
  });
});

describe('Icon.createFromIconfontCN()', () => {
  const IconFont = createFromIconfontCN({
    scriptUrl: '//at.alicdn.com/t/font_8d5l8fzk5b87iudi.js',
    extraCommonProps: {
      className: 'abc',
    },
  });

  mountTest(() => <IconFont type="icon-facebook" />);

  it('should support iconfont.cn', () => {
    const wrapper = render(
      <div className="icons-list">
        <IconFont type="icon-tuichu" />
        <IconFont type="icon-facebook" />
        <IconFont type="icon-twitter" />
      </div>,
    );
    expect(snapshotOf(wrapper)).toMatchSnapshot();
  });

  it('should apply color prop to svg', () => {
    const { container } = testingLibRender(<IconFont type="icon-twitter" color="blue" />);

    expect(container.querySelector('svg')?.getAttribute('color')).toBe('blue');
  });

  it('should support event listeners', () => {
    const onClickHandler = jest.fn();
    const onKeyUpHandler = jest.fn();
    const onMouseEnterHandler = jest.fn();
    const wrapper = mount(
      <div>
        <IconFont type="icon-tuichu" onClick={onClickHandler} />
        <IconFont type="icon-suofang" />
        <IconFont type="icon-facebook" onMouseEnter={onMouseEnterHandler} />
        <IconFont type="icon-twitter" spin onKeyUp={onKeyUpHandler} />
      </div>,
    );
    expect(snapshotOf(wrapper)).toMatchSnapshot();

    const icon1 = wrapper.find('span').at(0);
    icon1.simulate('click');
    expect(onClickHandler).toBeCalledTimes(1);

    const icon2 = wrapper.find('span').at(2);
    icon2.simulate('mouseenter');
    expect(onMouseEnterHandler).toBeCalledTimes(1);

    const icon3 = wrapper.find('span').at(3);
    icon3.simulate('keyup');
    expect(onKeyUpHandler).toBeCalledTimes(1);
  });

  it('extraCommonProps should works fine and can be overwritten', () => {
    const wrapper = render(
      <div className="icons-list">
        <IconFont type="icon-tuichu" className="bcd" />
        <IconFont type="icon-facebook" />
        <IconFont type="icon-twitter" className="efg" />
      </div>,
    );
    expect(snapshotOf(wrapper)).toMatchSnapshot();
  });

  it('should support wrapped by Tooltip', () => {
    const onVisibleChange = jest.fn();
    const wrapper = mount(
      <Tooltip
        title="xxxxx"
        mouseEnterDelay={0}
        mouseLeaveDelay={0}
        onVisibleChange={onVisibleChange}
      >
        <IconFont type="icon-facebook" />
      </Tooltip>,
    );
    expect(wrapper.find('span')).toHaveLength(1);
    const icon = wrapper.find('span').at(0);
    icon.simulate('mouseenter');
    expect(onVisibleChange).toHaveBeenCalledWith(true);

    icon.simulate('mouseleave');
    expect(onVisibleChange).toHaveBeenCalledWith(false);
  });
});

describe('Icon.createFromIconfontCN({scriptUrl:[]})', () => {
  const IconFont = createFromIconfontCN({
    scriptUrl: ['//at.alicdn.com/t/font_8d5l8fzk5b87iudi.js'],
    extraCommonProps: {
      className: 'abc',
    },
  });

  beforeEach(() => {
    document.head.innerHTML = '';
  });

  mountTest(() => <IconFont type="icon-facebook" />);

  it('should support iconfont.cn', () => {
    const wrapper = render(
      <div className="icons-list">
        <IconFont type="icon-tuichu" />
        <IconFont type="icon-facebook" />
        <IconFont type="icon-twitter" />
      </div>,
    );
    expect(snapshotOf(wrapper)).toMatchSnapshot();
  });

  it('should support event listeners', () => {
    const onClickHandler = jest.fn();
    const onKeyUpHandler = jest.fn();
    const onMouseEnterHandler = jest.fn();
    const wrapper = mount(
      <div>
        <IconFont type="icon-tuichu" onClick={onClickHandler} />
        <IconFont type="icon-suofang" />
        <IconFont type="icon-facebook" onMouseEnter={onMouseEnterHandler} />
        <IconFont type="icon-twitter" spin onKeyUp={onKeyUpHandler} />
      </div>,
    );
    expect(snapshotOf(wrapper)).toMatchSnapshot();

    const icon1 = wrapper.find('span').at(0);
    icon1.simulate('click');
    expect(onClickHandler).toBeCalledTimes(1);

    const icon2 = wrapper.find('span').at(2);
    icon2.simulate('mouseenter');
    expect(onMouseEnterHandler).toBeCalledTimes(1);

    const icon3 = wrapper.find('span').at(3);
    icon3.simulate('keyup');
    expect(onKeyUpHandler).toBeCalledTimes(1);
  });

  it('extraCommonProps should works fine and can be overwritten', () => {
    const wrapper = render(
      <div className="icons-list">
        <IconFont type="icon-tuichu" className="bcd" />
        <IconFont type="icon-facebook" />
        <IconFont type="icon-twitter" className="efg" />
      </div>,
    );
    expect(snapshotOf(wrapper)).toMatchSnapshot();
  });

  it('should support wrapped by Tooltip', () => {
    const onVisibleChange = jest.fn();
    const wrapper = mount(
      <Tooltip
        title="xxxxx"
        mouseEnterDelay={0}
        mouseLeaveDelay={0}
        onVisibleChange={onVisibleChange}
      >
        <IconFont type="icon-facebook" />
      </Tooltip>,
    );
    expect(wrapper.find('span')).toHaveLength(1);
    const icon = wrapper.find('span').at(0);
    icon.simulate('mouseenter');
    expect(onVisibleChange).toHaveBeenCalledWith(true);
    icon.simulate('mouseleave');
    expect(onVisibleChange).toHaveBeenCalledWith(false);
  });

  const IconFont2 = createFromIconfontCN({
    scriptUrl: ['//at.alicdn.com/t/font_xxx.js', '//at.alicdn.com/t/font_8d5l8fzk5b87iudi.js'],
    extraCommonProps: {
      className: 'abc',
    },
  });

  it('should support ignore load error', () => {
    const wrapper = render(<IconFont2 type="icon-facebook" />);
    expect(snapshotOf(wrapper)).toMatchSnapshot();
  });

  it('should not mutate scriptUrl array or throw on frozen array', () => {
    const urls = ['//at.alicdn.com/t/font_no_mutate_1.js', '//at.alicdn.com/t/font_no_mutate_2.js'];
    createFromIconfontCN({ scriptUrl: urls });
    expect(urls).toEqual([
      '//at.alicdn.com/t/font_no_mutate_1.js',
      '//at.alicdn.com/t/font_no_mutate_2.js',
    ]);

    const firstScript = document.querySelector(
      'script[data-namespace="//at.alicdn.com/t/font_no_mutate_2.js"]',
    );
    expect(firstScript).not.toBeNull();

    const frozenUrls = Object.freeze([
      '//at.alicdn.com/t/font_frozen_1.js',
      '//at.alicdn.com/t/font_frozen_2.js',
    ]);
    expect(() => createFromIconfontCN({ scriptUrl: frozenUrls as string[] })).not.toThrow();
    expect(
      document.querySelector('script[data-namespace="//at.alicdn.com/t/font_frozen_2.js"]'),
    ).not.toBeNull();
  });

  it('should support provider', () => {
    const wrapper = render(
      <IconProvider value={{ prefixCls: 'bamboo' }}>
        <HomeOutlined className="light" />
      </IconProvider>,
    );
    expect(snapshotOf(wrapper)).toMatchSnapshot();
  });

  it('should support csp', () => {
    mount(
      <IconProvider value={{ csp: { nonce: 'test' } }}>
        <HomeOutlined />
      </IconProvider>,
      {
        attachTo: document.body,
      },
    );

    expect(document.querySelector('style')!.nonce).toEqual('test');
  });

  it('should support rootClassName', () => {
    const { container } = testingLibRender(
      <IconProvider value={{ rootClassName: 'hashCls' }}>
        <HomeOutlined />
        <IconFont type="icon-tuichu" />
      </IconProvider>,
    );

    container.querySelectorAll('.anticon').forEach((node) => {
      expect(node.className).toContain('hashCls');
    });
  });

  it('icon loading should working when use prefixCls', () => {
    testingLibRender(
      <IconProvider value={{ prefixCls: 'myicon' }}>
        <SyncOutlined spin />
      </IconProvider>,
    );

    const spin = document.querySelector('.myicon-spin');
    if (spin !== null) {
      expect(getComputedStyle(spin, null).getPropertyValue('animation')).toEqual(
        'loadingCircle 1s infinite linear',
      );
    }
  });

  it('fillRule should convert', () => {
    const wrapper = render(<CloseCircleFilled />);
    expect(snapshotOf(wrapper)).toMatchSnapshot();
  });

  it('should support layer', () => {
    const presetStyle = document.createElement('style');
    document.head.appendChild(presetStyle);

    testingLibRender(
      <IconProvider value={{ layer: 'test' }}>
        <HomeOutlined />
      </IconProvider>,
    );

    const styleList = Array.from(document.querySelectorAll('style'));
    expect(styleList[0]).toBe(presetStyle);
    expect(styleList[1].innerHTML).toContain('@layer test');
  });
});
