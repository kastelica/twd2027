insert into app_settings (key, value)
values (
  'admin_password_hash',
  'scrypt$f5aada38211ff1ffddc497a7b98e5759$8732ddbead4c2cfc6f130236caac6424aca72fd150c3ede88809c9810277c8c4'
)
on conflict (key) do nothing;
