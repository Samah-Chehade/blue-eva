-- ============================================================
-- Blue Eva database (MySQL)  -  run this file once in phpMyAdmin
-- (SQL tab) or:  mysql -u root < schema.sql
-- ============================================================

-- Read this file as UTF-8 so letters like è and é are saved correctly
SET NAMES utf8mb4;

-- 1. Create the database
CREATE DATABASE IF NOT EXISTS blue_eva
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;
USE blue_eva;

-- 2. users: people who sign up. role decides what they can do (RBAC).
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,          -- bcrypt hash, never plain text
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. products: the perfumes (this replaces the old products.jsx array)
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category ENUM('For Her', 'For Him', 'Unisex') NOT NULL,
  price50 INT NOT NULL,
  price100 INT NOT NULL,
  image VARCHAR(100) NOT NULL,             -- file name inside frontend/src/assets
  top_notes VARCHAR(150),
  heart_notes VARCHAR(150),
  base_notes VARCHAR(150),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. messages: contact form messages.
--    user_id is a FOREIGN KEY to users.id (1 user : many messages).
--    It can be NULL when a visitor who is not logged in writes a message.
CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_message_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 5. Seed data: one admin account + the 8 perfumes
--    Admin login:  admin@blueeva.com  /  Admin123   (change it after the first login)
INSERT INTO users (name, email, password, role) VALUES
('Admin', 'admin@blueeva.com', '$2b$10$zhdJxMD6/X1k8QUyw61ph./BNG7jhIloTA7KDCOlSHT6z4v3wmGU.', 'admin');

INSERT INTO products
  (name, category, price50, price100, image, top_notes, heart_notes, base_notes, description)
VALUES
('Mer Claire', 'Unisex', 30, 50, 'mer-claire.jpg', 'Sea salt, bergamot', 'White iris, jasmine', 'Driftwood, musk', 'A clean, salty opening that settles into soft iris. Made for warm Mediterranean evenings and long walks by the water.'),
('Nuit Indigo', 'For Him', 35, 55, 'nuit-indigo.jpg', 'Black pepper, cardamom', 'Lavender, cedar', 'Vetiver, amber', 'Deep and calm. Spiced lavender over dry woods, with an amber finish that lasts through the night.'),
('Fleur de Ciel', 'For Her', 50, 80, 'fleur-de-ciel.jpg', 'Pear, pink pepper', 'Peony, lily of the valley', 'Cashmere wood, vanilla', 'Light florals with a soft, powdery base. Fresh enough for the morning, warm enough for dinner.'),
('Oud Saphir', 'Unisex', 30, 55, 'oud-saphir.jpg', 'Saffron, rose', 'Oud, geranium', 'Leather, patchouli', 'A rich oud blended with rose and saffron. Intense, long lasting and sold in small batches.'),
('Brume Blanche', 'For Her', 60, 120, 'brume-blanche.jpg', 'Mandarin, neroli', 'Orange blossom, tea', 'White musk, sandalwood', 'Soft like morning fog. Citrus and white tea resting on a clean musk.'),
('Cèdre Bleu', 'For Him', 50, 80, 'cedre-bleu.jpg', 'Grapefruit, juniper', 'Blue cedar, sage', 'Oakmoss, tonka', 'Crisp juniper and cedar with a green, mossy base. A daily scent that stays out of the way.'),
('Azur Doré', 'Unisex', 40, 75, 'azur-dore.jpg', 'Pineapple, lemon', 'Ylang-ylang, ambergris', 'Benzoin, cedar', 'Bright fruit and sea air over a golden resin base. Summer in a bottle.'),
('Minuit Poudré', 'For Her', 50, 80, 'minuit-poudre.jpg', 'Blackcurrant, violet', 'Heliotrope, iris', 'Tonka, vanilla', 'Dark berries and powdery violet over warm vanilla. Made for the evening.');

-- 6. Verify
SELECT id, name, category, price50, price100 FROM products;
