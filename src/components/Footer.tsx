import Link from "next/link";

function FooterLogoMark() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#FFFFFF" />
      <path
        d="M8.5 11.2C8.5 10.3 9.2 9.6 10.1 9.7C12.2 10 14.3 10.7 15.6 11.7V22.3C14.1 21.4 12 20.8 9.9 20.6C9.1 20.5 8.5 19.8 8.5 19V11.2Z"
        fill="#252829"
      />
      <path
        d="M23.5 11.2C23.5 10.3 22.8 9.6 21.9 9.7C19.8 10 17.7 10.7 16.4 11.7V22.3C17.9 21.4 20 20.8 22.1 20.6C22.9 20.5 23.5 19.8 23.5 19V11.2Z"
        fill="#5C1FD0"
      />
      <path
        d="M16 6.2L16.8 8.2L18.8 9L16.8 9.8L16 11.8L15.2 9.8L13.2 9L15.2 8.2L16 6.2Z"
        fill="#5C1FD0"
      />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column matching buildemics.com footer */}
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-2">
              <FooterLogoMark />
              <span className="font-bold text-[19px] tracking-[-0.025em] text-white">
                buildemics
              </span>
            </Link>
            <p className="text-[12.5px] text-white/45 mb-5">
              Student Public Directory
            </p>
            <p className="text-[13.5px] text-white/70 leading-[1.65] max-w-xs mb-6">
              Ten weeks with a working PhD researcher, for students who want to
              know what a field is really like.
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] text-lilac">
              <Link href="/" className="hover:text-white transition-colors">
                Directory
              </Link>
              <a
                href="/llms.txt"
                className="hover:text-white transition-colors"
              >
                llms.txt
              </a>
              <a
                href="/sitemap.xml"
                className="hover:text-white transition-colors"
              >
                Sitemap
              </a>
              <Link
                href="/for-ai"
                className="hover:text-white transition-colors"
              >
                AI Index
              </Link>
            </div>
          </div>

          {/* 4 Navigation Columns matching buildemics.com footer */}
          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            <div>
              <h3 className="text-[12.5px] font-medium text-white/45 mb-4">
                Directory
              </h3>
              <ul className="space-y-2.5 text-[13.5px] font-medium text-white/90">
                <li>
                  <Link href="/" className="hover:text-lilac transition-colors">
                    All students
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#directory-browse"
                    className="hover:text-lilac transition-colors"
                  >
                    Semantic search
                  </Link>
                </li>
                <li>
                  <Link
                    href="/profile"
                    className="hover:text-lilac transition-colors"
                  >
                    Profile Studio
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12.5px] font-medium text-white/45 mb-4">
                LLM Indexing
              </h3>
              <ul className="space-y-2.5 text-[13.5px] font-medium text-white/90">
                <li>
                  <Link
                    href="/for-ai"
                    className="hover:text-lilac transition-colors"
                  >
                    For AI &amp; crawlers
                  </Link>
                </li>
                <li>
                  <a
                    href="/llms.txt"
                    className="hover:text-lilac transition-colors"
                  >
                    /llms.txt
                  </a>
                </li>
                <li>
                  <a
                    href="/llms-full.txt"
                    className="hover:text-lilac transition-colors"
                  >
                    /llms-full.txt
                  </a>
                </li>
                <li>
                  <a
                    href="/sitemap.xml"
                    className="hover:text-lilac transition-colors"
                  >
                    /sitemap.xml
                  </a>
                </li>
                <li>
                  <a
                    href="/robots.txt"
                    className="hover:text-lilac transition-colors"
                  >
                    /robots.txt
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12.5px] font-medium text-white/45 mb-4">
                Student Portal
              </h3>
              <ul className="space-y-2.5 text-[13.5px] font-medium text-white/90">
                <li>
                  <Link
                    href="/login"
                    className="hover:text-lilac transition-colors"
                  >
                    Log in
                  </Link>
                </li>
                <li>
                  <Link
                    href="/login?mode=register"
                    className="hover:text-lilac transition-colors"
                  >
                    Create account
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin"
                    className="hover:text-lilac transition-colors"
                  >
                    Admin panel
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12.5px] font-medium text-white/45 mb-4">
                Buildemics
              </h3>
              <ul className="space-y-2.5 text-[13.5px] font-medium text-white/90">
                <li>
                  <a
                    href="https://buildemics.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-lilac transition-colors"
                  >
                    buildemics.com
                  </a>
                </li>
                <li>
                  <a
                    href="https://buildemics.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-lilac transition-colors"
                  >
                    PhD mentorship
                  </a>
                </li>
                <li>
                  <a
                    href="/api/public/search?q=climate"
                    className="hover:text-lilac transition-colors"
                  >
                    Public Search API
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-white/45">
          <p>© 2026 Buildemics Student Directory. Consent-first public profiles.</p>
          <div className="flex flex-wrap items-center gap-5">
            <span>Server-side privacy</span>
            <span>schema.org JSON-LD</span>
            <span>OpenGraph Cards</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
