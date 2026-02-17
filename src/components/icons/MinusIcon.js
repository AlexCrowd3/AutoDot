// src/components/icons/MinusIcon.js
import React from 'react';
import Svg, { Path } from 'react-native-svg';

const MinusIcon = ({
  size = 32,
  color = '#323232',
  strokeWidth = 2.66667,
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
        d="M6.66675 16H25.3334"
        stroke={color}
        strokeOpacity={opacity}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default MinusIcon;