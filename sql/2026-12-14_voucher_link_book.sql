-- 2026-12-14: point the saved voucher links at the voucher page's new home (/book/).
-- Run only after /book/gift_voucher_request.html is live. The old /test/ link keeps working either way (it forwards).
update public.site_faqs
   set link_url = '/book/gift_voucher_request.html'
 where link_url = '/test/gift_voucher_request.html';

update public.email_blocks
   set body = replace(body, '/test/gift_voucher_request.html', '/book/gift_voucher_request.html')
 where body like '%/test/gift_voucher_request.html%';
