import { useEffect, useState } from 'react';
import {
  fetchPublications,
  isLocalPreviewCatalog,
  onCatalogLoaded,
  type PublicationsResponse,
} from '../lib/publications';

interface Props {
  type?: 'all' | 'journal' | 'conference';
  suffix?: string;
  /** Text rendered instead of the raw number when connected to local reviewed seed samples. */
  localPreviewText?: string;
  /** Prefix prepended to the count when connected to local reviewed seed samples (e.g. "样本 "). */
  localPreviewPrefix?: string;
}

export default function PublicationCount({
  type = 'all',
  suffix = '',
  localPreviewText,
  localPreviewPrefix,
}: Props) {
  const [count, setCount] = useState<number | null>(null);
  const [localPreview, setLocalPreview] = useState(false);

  useEffect(() => {
    const update = (data: PublicationsResponse) => {
      setLocalPreview(isLocalPreviewCatalog(data));
      setCount(
        type === 'all'
          ? data.total
          : data.typeCounts?.[type] ?? data.papers.filter(paper => paper.type === type).length,
      );
    };
    const unsubscribe = onCatalogLoaded(update);
    let mounted = true;
    fetchPublications().then(data => { if (mounted) update(data); }).catch(() => {});
    return () => { mounted = false; unsubscribe(); };
  }, [type]);

  if (count === null) return <>—</>;
  if (localPreview) {
    if (localPreviewText !== undefined) {
      return (
        <span
          data-local-preview-count="true"
          title={`本地预览仅含随仓已审核样本（${count} 篇），非正式论文总数`}
        >
          {localPreviewText}
        </span>
      );
    }
    if (localPreviewPrefix !== undefined) {
      return (
        <span
          data-local-preview-count="true"
          title={`本地预览仅含随仓已审核样本（${count} 篇），完整生产论文库待接入`}
        >
          {`${localPreviewPrefix}${count}${suffix}`}
        </span>
      );
    }
  }
  return <>{`${count}${suffix}`}</>;
}
