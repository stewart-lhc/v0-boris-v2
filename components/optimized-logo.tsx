interface OptimizedLogoProps {
  size?: 'small' | 'medium' | 'large';
  className?: string;
  priority?: boolean; // Add priority prop for LCP optimization
}

export function OptimizedLogo({ size = 'medium', className = '', priority = false }: OptimizedLogoProps) {
  const dimensions = {
    small: { width: 24, height: 24 },
    medium: { width: 32, height: 32 },
    large: { width: 48, height: 48 },
  };

  const { width, height } = dimensions[size];

  return (
    <picture>
      <source
        type="image/avif"
        srcSet={size === 'large'
          ? '/logo-192.avif'
          : '/logo-32.avif 1x, /logo-192.avif 2x'}
      />
      <source
        type="image/webp"
        srcSet={size === 'large'
          ? '/logo-192.webp'
          : '/logo-32.webp 1x, /logo-192.webp 2x'}
      />
      <img
        src="/logo-32.png"
        srcSet="/logo-32.png 1x"
        alt="Volume Shader Logo"
        width={width}
        height={height}
        className={className}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
      />
    </picture>
  );
}