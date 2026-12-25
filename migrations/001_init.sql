create table products (
  id serial primary key,
  slug text not null unique,
  name text not null,
  description text not null,
  category text not null,
  color_name text not null,
  color_hex text not null,
  price_cents integer not null,
  kind text not null,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table product_stock (
  product_id integer not null references products(id),
  size integer not null,
  quantity integer not null default 0,
  primary key (product_id, size)
);

create table customers (
  id serial primary key,
  name text not null,
  phone text not null,
  email text,
  city text,
  address text,
  notes text,
  created_at timestamptz not null default now()
);

create unique index customers_phone_idx on customers (phone);

create table consultants (
  id serial primary key,
  name text not null,
  phone text,
  commission_bps integer not null default 1000,
  active boolean not null default true
);

create table orders (
  id serial primary key,
  code text not null unique,
  customer_id integer not null references customers(id),
  consultant_id integer references consultants(id),
  channel text not null,
  status text not null default 'pendente',
  payment_method text not null,
  notes text,
  total_cents integer not null,
  commission_cents integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table order_items (
  id serial primary key,
  order_id integer not null references orders(id),
  product_id integer not null references products(id),
  size integer not null,
  quantity integer not null,
  unit_price_cents integer not null
);

create table consultant_sessions (
  token_hash text primary key,
  consultant_id integer not null references consultants(id),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index orders_created_idx on orders (created_at desc);
create index orders_customer_idx on orders (customer_id);
create index orders_consultant_idx on orders (consultant_id);
create index order_items_order_idx on order_items (order_id);

insert into consultants (name, phone, commission_bps) values
  ('Equipe Claudia Lirio', '(11) 90000-0000', 1000);

insert into products (slug, name, description, category, color_name, color_hex, price_cents, kind, featured) values
  ('scarpin-lirio', 'Scarpin Lírio', 'Bico fino e salto médio para o dia a dia de trabalho e eventos. Palmilha macia e acabamento em verniz suave.', 'Scarpin', 'Vinho', '#6B2D3C', 28900, 'scarpin', true),
  ('sandalia-aurora', 'Sandália Aurora', 'Tiras finas e salto bloco estável. Ideal para festas e jantares, com fivela dourada no tornozelo.', 'Sandália', 'Nude', '#C9A48A', 24900, 'sandalia', true),
  ('mule-dalia', 'Mule Dália', 'Mule de bico quadrado, fácil de calçar, com salto baixo para quem passa o dia em movimento.', 'Mule', 'Preto', '#1F1A17', 21900, 'mule', true),
  ('bota-serena', 'Bota Serena', 'Cano curto em material fosco, solado confortável e zíper lateral. Combina com jeans e vestido midi.', 'Bota', 'Caramelo', '#A56B3C', 39900, 'bota', true),
  ('sapatilha-petala', 'Sapatilha Pétala', 'Sapatilha leve com laço discreto e bico redondo. Perfeita para escritório e viagens.', 'Sapatilha', 'Off-white', '#EFE6D8', 18900, 'sapatilha', false),
  ('sandalia-iris', 'Sandália Íris', 'Sandália de festa com tira única e brilho discreto. Salto fino para looks de noite.', 'Sandália', 'Dourado', '#C4A574', 32900, 'sandalia', true),
  ('tenis-brisa', 'Tênis Brisa', 'Tênis casual de sola clara, cabedal macio e cadarço largo. Conforto para o fim de semana.', 'Tênis', 'Branco', '#F4F0EA', 25900, 'tenis', false),
  ('scarpin-noite', 'Scarpin Noite', 'Clássico preto de salto alto, forro interno e sola antiderrapante. O modelo mais pedido para formaturas.', 'Scarpin', 'Preto', '#1F1A17', 30900, 'scarpin', false);

insert into product_stock (product_id, size, quantity)
select p.id, s.size, case
  when s.size in (35, 36, 37, 38) then 8
  when s.size in (34, 39) then 5
  else 3
end
from products p
cross join (values (34), (35), (36), (37), (38), (39), (40)) as s(size);

insert into customers (name, phone, email, city, address, notes) values
  ('Marina Souza', '11987654321', 'marina.souza@email.com', 'São Paulo', 'Rua das Flores, 120', 'Prefere numeração 37'),
  ('Helena Prado', '21999887766', 'helena.prado@email.com', 'Rio de Janeiro', 'Av. Atlântica, 450', 'Cliente de festa e formatura'),
  ('Camila Ribeiro', '31988776655', 'camila.ribeiro@email.com', 'Belo Horizonte', 'Rua da Bahia, 88', 'Gosta de mule e sapatilha');

insert into orders (code, customer_id, consultant_id, channel, status, payment_method, notes, total_cents, commission_cents)
values
  ('CL-AMOSTRA1', 1, 1, 'consultor', 'confirmado', 'pix', 'Encomenda de amostra para o painel', 53800, 5380),
  ('CL-AMOSTRA2', 2, null, 'site', 'pendente', 'pix', 'Pedido feito pelo site', 32900, 0);

insert into order_items (order_id, product_id, size, quantity, unit_price_cents)
select o.id, p.id, 37, 1, p.price_cents
from orders o
join products p on p.slug = 'scarpin-lirio'
where o.code = 'CL-AMOSTRA1';

insert into order_items (order_id, product_id, size, quantity, unit_price_cents)
select o.id, p.id, 36, 1, p.price_cents
from orders o
join products p on p.slug = 'sandalia-aurora'
where o.code = 'CL-AMOSTRA1';

insert into order_items (order_id, product_id, size, quantity, unit_price_cents)
select o.id, p.id, 38, 1, p.price_cents
from orders o
join products p on p.slug = 'sandalia-iris'
where o.code = 'CL-AMOSTRA2';

update product_stock set quantity = quantity - 1
where (product_id, size) in (
  select product_id, size from order_items
);
