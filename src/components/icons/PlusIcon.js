// src/components/icons/PlusIcon.js
import React from 'react';
import Svg, { Path } from 'react-native-svg';

const PlusIcon = ({
  size = 32,
  color = '#323232',
  strokeWidth = 2.8,
  opacity = 0.7,
  ...props
}) => {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      {...props}
    >
      <Path
        d="M16.0001 6.66663V25.3333M6.66675 16H25.3334"
        stroke={color}
        strokeOpacity={opacity}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default PlusIcon;