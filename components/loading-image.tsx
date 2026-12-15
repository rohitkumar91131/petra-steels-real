"use client";

import NextImage, { type ImageProps } from "next/image";
import { useState } from "react";

export default function LoadingImage({ src, className, onLoad, onError, ...props }: ImageProps) {
  const source = typeof src === "string" ? src : "src" in src ? src.src : src.default.src;
  const [finishedSource, setFinishedSource] = useState<string | null>(null);
  const pending = finishedSource !== source;

  return <NextImage {...props} src={src}
    className={[className, pending ? "loading-image--pending" : ""].filter(Boolean).join(" ")}
    onLoad={(event) => { setFinishedSource(source); onLoad?.(event); }}
    onError={(event) => { setFinishedSource(source); onError?.(event); }} />;
}
