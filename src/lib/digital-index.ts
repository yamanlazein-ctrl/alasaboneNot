import { getYoutubeThumbUrl } from './video-config';

export type DigitalIndexGroup = 'معرفة ومكتوب' | 'وسائط' | 'تواصل';

export type DigitalIndexRow = {
  id: string;
  number: string;
  title: string;
  shortLabel: string;
  group: DigitalIndexGroup;
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  href: string;
  objectPosition?: string;
};

export const digitalIndexRows: readonly DigitalIndexRow[] = [
  {
    id: 'about',
    number: '٠١',
    title: 'عن الشيخ',
    shortLabel: 'السيرة والمسيرة العلمية',
    group: 'معرفة ومكتوب',
    image: '/images/about-archive.webp',
    imageAlt: 'الشيخ محمد علي الصابوني في مكتبته العلمية',
    imageWidth: 1600,
    imageHeight: 900,
    href: '#about',
    objectPosition: '50% 38%',
  },
  {
    id: 'library',
    number: '٠٢',
    title: 'الكتب',
    shortLabel: 'المكتبة العلمية والمؤلفات',
    group: 'معرفة ومكتوب',
    image: '/images/library.webp',
    imageAlt: 'رفوف المكتبة العلمية ومؤلفات الشيخ',
    imageWidth: 1600,
    imageHeight: 1067,
    href: '#library',
    objectPosition: '50% 46%',
  },
  {
    id: 'fatwas',
    number: '٠٣',
    title: 'الفتاوى',
    shortLabel: 'الأجوبة الشرعية الموثّقة',
    group: 'معرفة ومكتوب',
    image: '/images/about-archive.webp',
    imageAlt: 'أجواء أرشيفية لقسم الفتاوى والأجوبة الشرعية',
    imageWidth: 1600,
    imageHeight: 900,
    href: '#fatwas',
    objectPosition: '50% 40%',
  },
  {
    id: 'audio',
    number: '٠٤',
    title: 'الصوتيات',
    shortLabel: 'الكتب الصوتية والمجالس',
    group: 'وسائط',
    image: '/images/portrait-760.webp',
    imageAlt: 'صورة الشيخ محمد علي الصابوني لقسم الصوتيات',
    imageWidth: 1165,
    imageHeight: 1350,
    href: '#audio',
    objectPosition: '50% 18%',
  },
  {
    id: 'video',
    number: '٠٥',
    title: 'المرئيات',
    shortLabel: 'الدروس والخطب المصوّرة',
    group: 'وسائط',
    image: getYoutubeThumbUrl('5SzCwNGEYvk'),
    imageAlt: 'لقطة من دروس الشيخ محمد علي الصابوني في المكتبة المرئية',
    imageWidth: 480,
    imageHeight: 360,
    href: '#video',
    objectPosition: '50% 42%',
  },
  {
    id: 'contact',
    number: '٠٦',
    title: 'تواصل',
    shortLabel: 'راسل الأرشيف مباشرة',
    group: 'تواصل',
    image: '/images/kaaba.jpg',
    imageAlt: 'صورة الكعبة المشرّفة لقسم التواصل',
    imageWidth: 1600,
    imageHeight: 1067,
    href: '#contact',
    objectPosition: '50% 34%',
  },
];
