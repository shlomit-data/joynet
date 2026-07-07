import Link from "next/link";
import {
  ExternalLink,
  FileAudio,
  FileText,
  Heart,
  Image as ImageIcon
} from "lucide-react";
import type { MemoryItem } from "@/lib/types";
import {
  formatHebrewDate,
  getAllItemTags,
  getPreviewLabel
} from "@/lib/memory-utils";

export function MemoryCard({ item }: { item: MemoryItem }) {
  const tags = getAllItemTags(item).slice(0, 4);

  return (
    <article className="memory-card">
      <Link href={`/items/${item.id}`}>
        <div className="memory-visual" data-type={item.type}>
          {item.image_url ? (
            <img src={item.image_url} alt="" />
          ) : (
            <span className="memory-visual-label">
              <PreviewIcon type={item.type} /> {getPreviewLabel(item.type)}
            </span>
          )}
        </div>
        <div className="memory-card-body">
          <div className="memory-meta">
            <span>{formatHebrewDate(item.uploaded_at)}</span>
            <span
              className="importance-dot"
              data-level={item.importance_level}
              aria-label={`חשיבות ${item.importance_level}`}
            />
          </div>
          <h3 className="memory-card-title">{item.title}</h3>
          <p className="memory-card-copy">{item.description || item.ai_summary}</p>
          {tags.length ? (
            <div className="tag-row">
              {tags.map((tag) => (
                <span className="tag-pill" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </Link>
    </article>
  );
}

function PreviewIcon({ type }: { type: MemoryItem["type"] }) {
  const props = { size: 16, "aria-hidden": true };

  if (type === "audio") {
    return <FileAudio {...props} />;
  }

  if (type === "note") {
    return <FileText {...props} />;
  }

  if (type === "link") {
    return <ExternalLink {...props} />;
  }

  if (type === "image" || type === "screenshot") {
    return <ImageIcon {...props} />;
  }

  return <Heart {...props} />;
}
