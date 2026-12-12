PRAGMA foreign_keys = ON;

CREATE TABLE categories (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE          
);

CREATE TABLE products (
  id          INTEGER PRIMARY KEY,
  sku         TEXT UNIQUE,           
  name        TEXT NOT NULL,
  category_id INTEGER REFERENCES categories(id),
  price       REAL CHECK (price >= 0),
  quantity    INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE stock_movements (
  id         INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id),
  change     INTEGER NOT NULL,
  reason     TEXT,
  moved_at   TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER trg_products_auto_sku
AFTER INSERT ON products
WHEN NEW.sku IS NULL
BEGIN
  UPDATE products
  SET sku = COALESCE((SELECT code FROM categories WHERE id = NEW.category_id), 'GEN')
            || '-' || printf('%04d', NEW.id)
  WHERE id = NEW.id;
END;

INSERT INTO categories (id, name, code) VALUES
  (1, 'Tools',       'TOOL'),
  (2, 'Electronics', 'ELEC'),
  (3, 'Packaging',   'PACK');

INSERT INTO products (name, category_id, price, quantity) VALUES
  ('Hammer',        1, 12.50,   40),
  ('Screwdriver',   1,  6.99,  120),
  ('USB Cable',     2,  3.49,  300),
  ('Power Bank',    2, 24.00,   15),
  ('Cardboard Box', 3,  0.80, 1000),
  ('Tape Roll',     3,  1.90,    8);

INSERT INTO stock_movements (product_id, change, reason) VALUES
  (1, 50, 'delivery'), (1, -10, 'order'),
  (4, 20, 'delivery'), (4, -5, 'order'),
  (6, 30, 'delivery'), (6, -22, 'order');