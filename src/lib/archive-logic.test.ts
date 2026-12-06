import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeArabic } from './arabic-search';
import { isHoneypotTripped, validateContactPayload } from './contact';
import { searchHeroArchive } from './content';
import { searchFatwas } from './fatwas';
import { clamp01, scrollProgress } from './scroll-progress';
import { formatVideoDuration } from './videos';

test('normalizeArabic strips diacritics and unifies hamza/ta-marbuta/alef-maqsura', () => {
  assert.equal(normalizeArabic('الصَّلاةُ والتَّيَمُّمُ'), 'الصلاه والتيمم');
  assert.equal(normalizeArabic('أحكام إسلامية على الهدى'), 'احكام اسلاميه علي الهدي');
});

test('searchHeroArchive finds real fatwas and books with Arabic normalization', () => {
  const fatwaHits = searchHeroArchive('تيمم');
  assert.ok(fatwaHits.length > 0);
  assert.equal(fatwaHits[0].kind, 'fatwa');

  const bookHits = searchHeroArchive('صفوه التفاسير');
  assert.ok(bookHits.some((hit) => hit.kind === 'book' && hit.title.includes('صفوة التفاسير')));
});

test('searchFatwas matches natural Arabic questions across spelling variants', () => {
  const results = searchFatwas('متى افطر في رمضان للمريض');
  assert.ok(results.length >= 1);
  assert.equal(results[0].id, 'ramadan-fasting');
});

test('validateContactPayload validates required fields, email, phone, and category', () => {
  const invalid = validateContactPayload({
    name: 'أ',
    email: 'invalid-email',
    phone: '12',
    category: 'غير موجود',
    message: 'قصيرة',
  });
  assert.ok(invalid.name);
  assert.ok(invalid.email);
  assert.ok(invalid.phone);
  assert.ok(invalid.category);
  assert.ok(invalid.message);

  const valid = validateContactPayload({
    name: 'عبد الله الصابوني',
    email: 'reader@example.com',
    phone: '501234567',
    category: 'استفسار علمي',
    message: 'أرغب بالاستفسار عن طبعة كتاب صفوة التفاسير المعتمدة في الأرشيف.',
  });
  assert.deepEqual(valid, {});
});

test('isHoneypotTripped detects filled hidden bot field cleanly', () => {
  assert.equal(isHoneypotTripped(''), false);
  assert.equal(isHoneypotTripped('   '), false);
  assert.equal(isHoneypotTripped('https://spam.example'), true);
});

test('formatVideoDuration formats minutes and hours reliably', () => {
  assert.equal(formatVideoDuration(44 * 60 + 5), '44:05');
  assert.equal(formatVideoDuration(3665), '1:01:05');
  assert.equal(formatVideoDuration(0), '');
});

test('scrollProgress and clamp01 bound progress strictly to [0, 1]', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(1.8), 1);
  assert.equal(scrollProgress(0.5, 0, 1), 0.5);
  assert.equal(scrollProgress(2, 0.2, 0.8), 1);
});
