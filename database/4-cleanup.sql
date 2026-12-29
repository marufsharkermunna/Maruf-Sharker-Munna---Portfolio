-- Reclassify the imported film-award article so it appears in News, not Books.
update public.posts
set category = 'news'
where id = '8a484b24-581a-452b-ae3c-b26df08f5ca1'
  and category = 'book'
  and title = 'ULAB student filmmaker Maruf Sharker Munna wins recognition at ICJ Film Award 2026 - Graduates'
returning id, title, category;
