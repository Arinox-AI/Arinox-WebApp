import sizes from '../../data/imageSizes.json';

/* <img> with its intrinsic width/height filled in from data/imageSizes.json
   (generated at build by scripts/build-image-sizes.mjs). The attributes give
   the browser the aspect ratio up front, so the box is reserved before the
   file loads; CSS classes still decide the rendered size. Explicit width or
   height props win. Unknown srcs (external URLs) render as a plain <img>.

   Retina: when a sibling "<name>@2x.<ext>" exists (logos, brand marks), the
   file at `src` is the 1x size and the @2x file is offered via srcset, so a
   standard screen never downloads the larger one. */
const retina = (path) => path.replace(/(\.[a-z0-9]+)$/i, '@2x$1');

export function Img({ src, srcSet, width, height, decoding = 'async', ...rest }) {
  const key = typeof src === 'string' ? src.split(/[?#]/)[0] : src;
  const dim = sizes[key];
  const hi = dim && !srcSet ? retina(key) : null;
  return (
    <img
      src={src}
      srcSet={srcSet ?? (hi && sizes[hi] ? `${src} 1x, ${hi} 2x` : undefined)}
      width={width ?? dim?.[0]}
      height={height ?? dim?.[1]}
      decoding={decoding}
      {...rest}
    />
  );
}
