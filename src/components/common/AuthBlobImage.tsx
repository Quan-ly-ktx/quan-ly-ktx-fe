import { useEffect, useState } from "react";

export function useAuthenticatedBlobUrl(
  fetcher: (() => Promise<Blob>) | null,
  depsKey: string,
) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!fetcher) {
      setUrl(null);
      setLoading(false);
      setError(false);
      return;
    }

    let active = true;
    let objectUrl: string | null = null;
    setLoading(true);
    setError(false);
    setUrl(null);

    fetcher()
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => {
        if (!active) return;
        setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depsKey]);

  return { url, loading, error };
}

export function AuthBlobImage({
  fallbackSrc,
  fetcher,
  depsKey,
  alt,
  className = "",
  emptyLabel = "Chưa có ảnh",
  onClick,
}: {
  fallbackSrc?: string;
  fetcher: (() => Promise<Blob>) | null;
  depsKey: string;
  alt: string;
  className?: string;
  emptyLabel?: string;
  onClick?: (resolvedUrl: string) => void;
}) {
  const shouldFetch = !fallbackSrc && Boolean(fetcher);
  const { url, loading, error } = useAuthenticatedBlobUrl(
    shouldFetch ? fetcher : null,
    shouldFetch ? depsKey : "",
  );
  const resolvedSrc = fallbackSrc || url;

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
        Đang tải ảnh...
      </div>
    );
  }

  if (resolvedSrc) {
    if (onClick) {
      return (
        <button
          type="button"
          className="group relative block h-full w-full overflow-hidden"
          onClick={() => onClick(resolvedSrc)}
        >
          <img src={resolvedSrc} alt={alt} className={className} />
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/20 text-[10px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
            Xem ảnh
          </div>
        </button>
      );
    }
    return <img src={resolvedSrc} alt={alt} className={className} />;
  }

  return (
    <p className="text-xs text-slate-400">
      {error ? "Không thể tải ảnh" : emptyLabel}
    </p>
  );
}
