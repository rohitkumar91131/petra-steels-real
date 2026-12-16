import Image from "../../components/loading-image";
import Link from "next/link";
import type { Blog } from "../lib/blogs";
import { getBlogImage, getBlogImageSize, getReadingTime } from "../lib/blogs";

export default function BlogCard({ blog }: { blog: Blog }) {
  const imageSize = getBlogImageSize(blog);
  return (
    <Link className="blog-card" href={`/blog/${blog.slug}`} aria-label={`Read ${blog.title}`}>
      <span className="blog-card__image-wrap">
        <Image src={getBlogImage(blog)} alt="" width={imageSize.width} height={imageSize.height} sizes="(max-width: 700px) 100vw, (max-width: 1050px) 50vw, 33vw" className="blog-card__image" />
      </span>
      <span className="blog-card__body">
        <span className="blog-card__meta">
          <span>{blog.published_date || "Petra Steel Door"}</span>
          <span>{getReadingTime(blog)} min read</span>
        </span>
        <span className="blog-card__title">{blog.title}</span>
        <span className="blog-card__description">{blog.description}</span>
      </span>
    </Link>
  );
}
