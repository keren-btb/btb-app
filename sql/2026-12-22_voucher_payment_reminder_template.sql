-- 22 Dec 2026: "Gift voucher payment reminder" email template for the Clients page Email box.
-- NOT APPLIED YET: waits for Keren's yes and her pick of wording (Option A below; Option B in the thread).
-- The {{voucher_...}} fill-ins come from btb_email_blocks.js v1.1.0 (the client's voucher picked in
-- 'Voucher details from'); the send is refused while any of them is unfilled.
insert into enquiry_templates (name, subject, body, from_email, from_name, sort_order, active)
select 'Gift voucher payment reminder',
       'A friendly reminder about your gift voucher {{voucher_code}}',
$$Hi {{voucher_buyer}},

Thanks so much for choosing a Beyond the Box gift voucher! Just a gentle reminder that the {{voucher_what}}{{voucher_for}} you asked for on {{voucher_date}} hasn't been paid yet, in case it slipped through in the busy Christmas rush.

Here are the details to pay by internet banking:

Amount: {{voucher_amount}}
Account name: Keane and Matthews Partnership
Account number: 38-9022-0859175-00
Reference: {{voucher_code}}

As soon as it comes through, we'll mark your voucher as paid and it's ready to use. If you've already paid, thank you so much, and please ignore this email. If you have any questions, or you've changed your mind, just reply and let me know.

Warm regards,
{{my_name}}
Beyond the Box
105 Market Street North, Hastings$$,
       'enquiries@mail.btbescaperooms.co.nz', 'Beyond the Box', 4, true
where not exists (select 1 from enquiry_templates where name = 'Gift voucher payment reminder');
