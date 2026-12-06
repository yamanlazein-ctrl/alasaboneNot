import Head from 'next/head';
import Link from 'next/link';
import { Icon } from '../components/icon';
import { siteName } from '../lib/content';

export default function NotFoundPage() {
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        minHeight: '100svh',
        display: 'grid',
        placeItems: 'center',
        padding: '32px 20px',
        background: 'radial-gradient(ellipse 64% 52% at 50% 34%, rgb(210 194 107 / .06), transparent 72%), #11100e',
        color: '#f5f3ed',
        textAlign: 'center',
      }}
    >
      <Head>
        <title>{`الصفحة غير موجودة | ${siteName}`}</title>
        <meta name="robots" content="noindex" />
      </Head>

      <main style={{ maxWidth: '520px', display: 'grid', justifyItems: 'center', gap: '16px' }}>
        <Link href="/" aria-label={`${siteName}، الصفحة الرئيسية`}>
          <img src="/images/logo.webp" alt="" width={500} height={322} style={{ width: '92px', height: 'auto' }} />
        </Link>

        <p style={{ color: '#d2c26b', fontSize: '15px', fontWeight: 600 }}>٤٠٤ · الصفحة غير متوفرة</p>
        <h1 style={{ font: '600 clamp(38px, 5vw, 58px)/1.2 var(--font-display)', color: '#faf8f2' }}>
          تعذّر العثور على هذه الصفحة
        </h1>
        <p style={{ color: 'rgb(245 243 237 / .72)', fontSize: '16px', lineHeight: 1.8 }}>
          ربما تغيّر رابط الصفحة أو لم تعد متاحة. يمكنك العودة إلى الصفحة الرئيسية للأرشيف الرقمي أو تصفّح المكتبة المرئية.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px', marginTop: '8px' }}>
          <Link href="/" className="video-browse-all">
            <Icon name="right" />
            <span>العودة إلى الرئيسية</span>
          </Link>
          <Link href="/videos" className="video-youtube-btn">
            <span>المكتبة المرئية</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
