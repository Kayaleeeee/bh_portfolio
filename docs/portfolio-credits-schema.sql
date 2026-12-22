-- Applied to the existing portfolio project. Expands the key constraint without modifying stored portfolio data.
alter table public.portfolio_content drop constraint portfolio_content_key_check, add constraint portfolio_content_key_check check (key = 'home' or key ~ '^(commercial|film):[0-9]+$' or key ~ '^credits:(commercial|film):[0-9]+$');
