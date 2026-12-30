import React from "react";
import Svg from "react-native-svg";
import RoofLine from "./RoofLine";

// The logo's roof line, traced from assets/images/icon.png (1024px canvas).
const PARTS = [
  { d: "M145 485 L313 376 L483 485", length: 402, start: 1350 },
  { d: "M357 393 L386 377 L546 483", length: 226, start: 1500 },
  { d: "M203 440 L203 398 L233 398 L233 421", length: 95, start: 1600 },
];
export const ROOF_ASPECT = 421 / 129;

/** The roof over "Hostel", drawn on as the services arrive. */
export default function LogoRoof({ t, width }) {
  return (
    <Svg width={width} height={width / ROOF_ASPECT} viewBox="135 366 421 129">
      {PARTS.map((p) => (
        <RoofLine key={p.d} t={t} {...p} />
      ))}
    </Svg>
  );
}
