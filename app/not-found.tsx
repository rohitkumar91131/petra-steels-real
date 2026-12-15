import Link from "next/link";
import Image from "../components/loading-image";

export default function NotFound() {
  return (
    <main className="not-found">
      <div className="not-found__content">
        <Image
          className="not-found__illustration"
          src="/preloader%20and%20404%20page%20svg/petra-steel-door-404.svg"
          alt="404"
          width={460}
          height={220}
          unoptimized
        />
        <h1>Page not found</h1>
        <p>The page you’re looking for is unavailable or may have moved.</p>
        <Link className="not-found__home" href="/">Back to home</Link>
      </div>
    </main>
  );
}
