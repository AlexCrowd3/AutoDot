// components/icons/BackIcon.js
import React from "react";
import { Svg, Path } from "react-native-svg";

export default function BackIcon({ color = "#000000" }) {
    return (
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
            <Path
                d="M15 18L9 12L15 6"
                stroke={color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </Svg>
    );
}