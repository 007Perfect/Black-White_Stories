import { useState } from 'react';

const ImageWithFallback = ({ src, fallbackSrc, alt, className, collectionName, style, ...props }) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  const optimizedSrc = src;

  return (
    <>
      {!loaded && !error && (
        <div className={`animate-pulse bg-gray-800 ${className}`} style={style}></div>
      )}
      <img
        src={error ? fallbackSrc : optimizedSrc}
        alt={alt}
        className={`${className} ${loaded || error ? 'opacity-100' : 'opacity-0'} transition-opacity duration-500`}
        style={style}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => {
          console.error(`Failed to load ${collectionName || 'gallery'} image:\nURL: ${src}\nError type: Load failure`);
          setError(true);
        }}
        {...props}
      />
    </>
  );
};

export default ImageWithFallback;
