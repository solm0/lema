import { Link } from "react-router-dom";

type LandingFooterProps = {
  chromePrivacyHref: string;
  androidPrivacyHref: string;
  accountDeletionHref: string;
};

const linkClassName =
  "w-fit text-neutral-500 transition-colors hover:text-neutral-900";

function LandingFooter({
  chromePrivacyHref,
  androidPrivacyHref,
  accountDeletionHref,
}: LandingFooterProps) {
  return (
    <footer className="relative bg-[var(--app-page-bg)] px-6 py-12 text-[var(--app-text)] md:px-10">
      <div className="mx-auto grid w-full max-w-3xl gap-6 text-sm leading-6 sm:grid-cols-[1fr_auto]">
        <div className="flex min-w-0 flex-col gap-2 [overflow-wrap:anywhere]">
          <a href="mailto:solmii.jeong@gmail.com" className={`${linkClassName} text-[var(--app-neutral-500)] hover:text-[var(--app-text-strong)]`}>
            solmii.jeong@gmail.com
          </a>
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <Link to={androidPrivacyHref} className={linkClassName}>
            Android 개인정보처리방침
          </Link>
          <Link to={chromePrivacyHref} className={linkClassName}>
            Chrome 개인정보처리방침
          </Link>
          <Link to={accountDeletionHref} className={linkClassName}>
            계정 삭제
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default LandingFooter;
