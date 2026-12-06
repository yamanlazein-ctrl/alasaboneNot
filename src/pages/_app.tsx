import type { AppProps } from 'next/app';
import '../styles/fonts.css';
import '../styles/globals.css';
import '../styles/about.css';
import '../styles/library.css';
import '../styles/fatwas.css';
import '../styles/audio.css';
import '../styles/video.css';
import '../styles/digital-index.css';
import '../styles/contact.css';
import '../styles/footer.css';

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}



