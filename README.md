# Basel Academy

Basel Academy is a bilingual course catalog and demo booking site. It uses Next.js App Router, TypeScript, Tailwind CSS, and Supabase Auth and PostgreSQL.

## Set up the project

1. Install Node.js 22 or newer and run `npm install`.
2. Copy `.env.example` to `.env.local`. Set `NEXT_PUBLIC_SUPABASE_URL` to the project URL and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the Supabase publishable or legacy anon key.
3. In the Supabase SQL editor, run [the migration](supabase/migrations/202611190001_academy.sql) once, then [the seed](supabase/seed.sql). The seed can be rerun. It adds six categories and twelve bilingual courses.
4. In Supabase **Authentication → URL Configuration**, set **Site URL** to `http://localhost:3000` for local development. Add `http://localhost:3000/auth/confirm**` to **Redirect URLs** so both the confirmation and recovery callback query strings are accepted. Use the corresponding HTTPS URLs for deployed environments.
5. Enable the email/password provider. If email confirmation is enabled, the default Supabase emails work with the browser that requested the email. To support opening emails in another browser, use the optional templates below. Configure SMTP in Supabase if your recipients or volume exceed the project's built-in email sender limits.
6. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

The bundled catalog works without Supabase credentials. Account creation and bookings require a configured project. Course prices are illustrative and bookings do not collect payment. Cancelling removes the booking and permits a new booking later.

## Optional email templates for cross-browser links

Under **Authentication → Emails**, replace the link in the **Confirm signup** template with:

```html
<a href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=email">Confirm your email</a>
```

Replace the link in **Reset password** with:

```html
<a href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=recovery">Reset your password</a>
```

Both URLs supplied by the app contain an initial query parameter. Configure the redirect allowlist before sending emails so Supabase accepts those URLs.

## Verify

- Run `npm run lint`, `npm run typecheck`, and `npm run build`.
- Run [the rollback-only isolation test](supabase/tests/enrollment_rls.sql) in the SQL editor as the database owner after applying the migration and seed. It verifies own-row access, duplicate rejection, profile creation, cross-account read/write isolation, and cancellation.
- Create an account, confirm the email if required, log in, browse and book a course, check My Courses, cancel the booking, then log out. Open a course while logged out and select **Book this course** to check the return path after login.

## Online payments (Kashier)

Paid courses are unlocked only after Kashier confirms the payment. Students can still book free courses (price 0) themselves.

1. Run [the payments migration](supabase/migrations/202612230001_payments.sql) once in the Supabase SQL editor. It adds `courses.price_egp`, a `payments` table, an admin role on `profiles`, and stops students from enrolling in paid courses without paying.
2. Set each paid course's price in Egyptian pounds, for example `update public.courses set price_egp = 750 where slug = 'ai-essentials';`. A course without `price_egp` shows "enrollment opens soon".
3. In the hosting settings add `SUPABASE_SERVICE_ROLE_KEY`, `KASHIER_MERCHANT_ID`, `KASHIER_API_KEY`, `KASHIER_SECRET_KEY` and `KASHIER_MODE` (`test` first), then rebuild.
4. Kashier calls `https://<site>/api/payments/kashier` after each payment. The app checks the `x-kashier-signature` HMAC with the Payment API key and that the order, amount and currency match before it enrolls the student.
5. Test with Kashier's test card `5123450000000008`, expiry `06/25`, CVV `100`, or test wallet `01010101010` (Vodafone Cash). Switch `KASHIER_MODE` to `live` with live keys only after Kashier activates the account. In test mode only admins see the pay button, because the test card is public and would unlock a paid course for free.
6. Create the Kashier secret key with the **Payment sessions: Write** permission and add the hosting server's outbound IPv4 address to its allow-list.

InstaPay and wallets appear in the hosted checkout only when they are enabled on the Kashier account.

## Manual InstaPay and mobile wallet payments

Without Kashier, students can pay by InstaPay or a mobile wallet and upload a photo of the transfer. The course unlocks only after an admin confirms the transfer in `/admin`.

1. Run [the manual payments migration](supabase/migrations/202612280001_manual_payments.sql) once in the Supabase SQL editor. It lets `payments` hold InstaPay and wallet payments with a receipt and adds the private `payment-receipts` storage bucket.
2. In the hosting settings add `PAY_INSTAPAY_ADDRESS` (and optionally `PAY_INSTAPAY_LINK`, an `https://ipn.eg/...` link), `PAY_WALLET_NUMBER` and `PAY_ACCOUNT_NAME`, then rebuild. Each method shows on paid course pages only when its detail is set, and only with `SUPABASE_SERVICE_ROLE_KEY`.
3. The student picks a method, transfers the exact amount with the `BA-…` code in the transfer note, and uploads the receipt at `/payments/manual/<id>`. `/admin` lists receipts waiting for review with a 30-minute link to each one. **Confirm and unlock** enrolls the student; **Reject** sends them a note and lets them upload again.

Receipts can show names and phone numbers, so the bucket has no public access and no storage policies: only the server reads and writes it.

## Admin

There is no admin sign-up. An admin is a normal account whose profile has `role = 'admin'`. Create and confirm the account on the site, then run once in the SQL editor:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

Signed in as that account, open `/admin` to see students (and confirm an email by hand if the confirmation email didn't arrive), payments and enrollments. The page needs `SUPABASE_SERVICE_ROLE_KEY` on the server.

## Email

Supabase Auth sends the sign-up confirmation and password reset emails. Its built-in sender only delivers to the Supabase organization's team members and a few emails per hour, so set **Authentication → Emails → SMTP Settings** to the domain mailbox: host `smtp.hostinger.com`, port `465`, the mailbox address as username and sender, and its password. Then raise **Authentication → Rate Limits → emails per hour**.
