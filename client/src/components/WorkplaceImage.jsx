import { useState } from 'react';

export default function WorkplaceImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'Modern Studio Workspace',
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#EDE9FE] via-[#FCE7F3] to-[#E0F2FE] text-xs font-semibold text-[#645A72] ${className}`}
      >
        <span>{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
