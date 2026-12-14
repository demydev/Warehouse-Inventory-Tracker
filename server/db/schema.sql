CREATE TABLE IF NOT EXISTS categories (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS locations (
  id        INTEGER PRIMARY KEY,
  code      TEXT NOT NULL UNIQUE,          
  zone_type TEXT NOT NULL DEFAULT 'general'
            CHECK (zone_type IN ('general', 'hazmat'))
);

CREATE TABLE IF NOT EXISTS products (
  id            INTEGER PRIMARY KEY,
  sku           TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  category_id   INTEGER REFERENCES categories(id),
  price         REAL CHECK (price >= 0),
  weight        REAL CHECK (weight >= 0),  
  hazard_class  TEXT NOT NULL DEFAULT 'none'
                CHECK (hazard_class IN ('none', 'explosives', 'gases', 'flammable', 'toxic', 'sharp')),
  reorder_level INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stock (
  product_id  INTEGER NOT NULL REFERENCES products(id),
  location_id INTEGER NOT NULL REFERENCES locations(id),
  quantity    INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  PRIMARY KEY (product_id, location_id)
);

CREATE TABLE IF NOT EXISTS stock_movements (
  id          INTEGER PRIMARY KEY,
  product_id  INTEGER NOT NULL REFERENCES products(id),
  location_id INTEGER NOT NULL REFERENCES locations(id),
  change      INTEGER NOT NULL,            
  reason      TEXT,
  moved_at    TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_movements_product ON stock_movements(product_id);