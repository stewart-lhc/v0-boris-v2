interface OptimizedLogoProps {
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

export function OptimizedLogo({ size = 'medium', className = '' }: OptimizedLogoProps) {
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
        srcSet={size === 'large' ? '/logo-192.avif' : '/logo-32.avif'}
      />
      <source
        type="image/webp"
        srcSet={size === 'large' ? '/logo-192.webp' : '/logo-32.webp'}
      />
      <img
        src="/logo-32.png"
        alt="Volume Shader Logo"
        width={width}
        height={height}
        className={className}
        loading="eager"
      />
    </picture>
  );
}