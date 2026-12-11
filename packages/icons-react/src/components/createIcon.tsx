import * as React from 'react';
import type { IconDefinition } from '@ant-design/icons-svg/lib/types';
import type AntdIconLight from './AntdIconLight';
import type { AntdIconProps } from './AntdIconLight';

export default function createIcon(AntdIcon: typeof AntdIconLight, icon: IconDefinition) {
  return React.forwardRef<HTMLSpanElement, AntdIconProps>((props, ref) => (
    <AntdIcon {...props} ref={ref} icon={icon} />
  ));
}
