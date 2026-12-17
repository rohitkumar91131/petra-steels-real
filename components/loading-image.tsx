"use client";

import NextImage, { type ImageProps } from "next/image";
import { useState } from "react";

type LoadingImageProps = ImageProps & { showLoader?: boolean };

export default function LoadingImage({ src, className, onLoad, onError, showLoader = true, ...props }: LoadingImageProps) {
  const source = typeof src === "string" ? src : "src" in src ? src.src : src.default.src;
  const [finishedSource, setFinishedSource] = useState<string | null>(null);
  const pending = showLoader && finishedSource !== source;

  return <NextImage {...props} src={src}
    className={[className, pending ? "loading-image--pending" : ""].filter(Boolean).join(" ")}
    onLoad={(event) => { setFinishedSource(source); onLoad?.(event); }}
    onError={(event) => { setFinishedSource(source); onError?.(event); }} />;
}
