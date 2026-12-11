import sizes from '../../data/imageSizes.json';

/* <img> with its intrinsic width/height filled in from data/imageSizes.json
   (generated at build by scripts/build-image-sizes.mjs). The attributes give
   the browser the aspect ratio up front, so the box is reserved before the
   file loads; CSS classes still decide the rendered size. Explicit width or
   height props win. Unknown srcs (external URLs) render as a plain <img>. */
export function Img({ src, width, height, decoding = 'async', ...rest }) {
  const key = typeof src === 'string' ? src.split(/[?#]/)[0] : src;
  const dim = sizes[key];
  return (
    <img
      src={src}
      width={width ?? dim?.[0]}
      height={height ?? dim?.[1]}
      decoding={decoding}
      {...rest}
    />
  );
}
