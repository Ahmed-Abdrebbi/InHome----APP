const bcrypt = require('bcrypt');
const { pool } = require('../config/db');

const DEFAULT_PASSWORD = 'password123';
const CASABLANCA = { latitude: 33.5731, longitude: -7.5898 };

const SEED_CLIENT = {
  id: 'usr_client_1',
  fullName: 'Ahmed Abdrebbi',
  phone: '+212612345678',
  email: 'ahmed@inhome.ma',
  role: 'CLIENT',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
};

const SEED_WORKERS = [
  {
    id: 'p1',
    fullName: 'Youssef El Amrani',
    phone: '+212661234567',
    email: 'youssef@inhome.ma',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    category: 'plomberie',
    rating: 4.9,
    totalReviews: 48,
    isOnline: true,
    latitude: CASABLANCA.latitude + 0.004,
    longitude: CASABLANCA.longitude - 0.003,
    address: 'Maârif, Casablanca',
    bio: 'Plombier qualifié avec 12 ans d’expérience à Casablanca. Dépannage rapide 7j/7.',
  },
  {
    id: 'p2',
    fullName: 'Rachid Bennani',
    phone: '+212662345678',
    email: 'rachid@inhome.ma',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    category: 'electricite',
    rating: 4.8,
    totalReviews: 35,
    isOnline: true,
    latitude: CASABLANCA.latitude - 0.005,
    longitude: CASABLANCA.longitude + 0.004,
    address: 'Gauthier, Casablanca',
    bio: 'Électricien agréé. Tableaux électriques, pannes et installations neuves.',
  },
  {
    id: 'p3',
    fullName: 'Hassan Mansouri',
    phone: '+212663456789',
    email: 'hassan@inhome.ma',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    category: 'peinture',
    rating: 4.7,
    totalReviews: 29,
    isOnline: true,
    latitude: CASABLANCA.latitude + 0.008,
    longitude: CASABLANCA.longitude + 0.006,
    address: 'Bourgogne, Casablanca',
    bio: 'Artisan peintre soigné, finitions modernes et peinture décorative.',
  },
  {
    id: 'p4',
    fullName: 'Fatima Zahra Tazi',
    phone: '+212664567890',
    email: 'fatima@inhome.ma',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    category: 'menage',
    rating: 4.95,
    totalReviews: 62,
    isOnline: true,
    latitude: CASABLANCA.latitude - 0.003,
    longitude: CASABLANCA.longitude - 0.005,
    address: 'Racine, Casablanca',
    bio: 'Service de nettoyage et ménage professionnel à domicile.',
  },
  {
    id: 'p5',
    fullName: 'Amine Chraibi',
    phone: '+212665678901',
    email: 'amine@inhome.ma',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
    category: 'climatisation',
    rating: 4.85,
    totalReviews: 41,
    isOnline: true,
    latitude: CASABLANCA.latitude + 0.002,
    longitude: CASABLANCA.longitude + 0.007,
    address: 'Ain Diab, Casablanca',
    bio: 'Technicien frigoriste spécialisé climatisation et froid résidentiel.',
  },
  {
    id: 'p6',
    fullName: 'Karim Ouazzani',
    phone: '+212666789012',
    email: 'karim@inhome.ma',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150',
    category: 'menuiserie',
    rating: 4.75,
    totalReviews: 19,
    isOnline: true,
    latitude: CASABLANCA.latitude - 0.007,
    longitude: CASABLANCA.longitude - 0.002,
    address: 'Sidi Maarouf, Casablanca',
    bio: 'Menuisier poseur: portes, serrures blindées et agencement sur mesure.',
  },
];

async function seed() {
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  await pool.query(
    `INSERT INTO users (id, full_name, phone, email, password_hash, role, avatar)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (id) DO UPDATE SET
       full_name = EXCLUDED.full_name,
       phone = EXCLUDED.phone,
       email = EXCLUDED.email,
       avatar = EXCLUDED.avatar`,
    [
      SEED_CLIENT.id,
      SEED_CLIENT.fullName,
      SEED_CLIENT.phone,
      SEED_CLIENT.email,
      passwordHash,
      SEED_CLIENT.role,
      SEED_CLIENT.avatar,
    ]
  );

  for (const w of SEED_WORKERS) {
    await pool.query(
      `INSERT INTO users (
         id, full_name, phone, email, password_hash, role, avatar,
         category, categories, is_online, rating, total_reviews,
         latitude, longitude, address, bio, city, verification_status
       )
       VALUES ($1, $2, $3, $4, $5, 'WORKER', $6, $7, $8::text[], $9, $10, $11, $12, $13, $14, $15, 'Casablanca', 'APPROVED')
       ON CONFLICT (id) DO UPDATE SET
         full_name = EXCLUDED.full_name,
         phone = EXCLUDED.phone,
         category = EXCLUDED.category,
         categories = EXCLUDED.categories,
         is_online = EXCLUDED.is_online,
         latitude = EXCLUDED.latitude,
         longitude = EXCLUDED.longitude,
         address = EXCLUDED.address,
         bio = EXCLUDED.bio,
         city = EXCLUDED.city,
         verification_status = 'APPROVED'`,
      [
        w.id,
        w.fullName,
        w.phone,
        w.email,
        passwordHash,
        w.avatar,
        w.category,
        [w.category],
        w.isOnline,
        w.rating,
        w.totalReviews,
        w.latitude,
        w.longitude,
        w.address,
        w.bio,
      ]
    );
  }

  // Sample completed booking for worker earnings history
  await pool.query(
    `INSERT INTO bookings (
       id, client_id, assigned_worker_id, category_id, address,
       latitude, longitude, proposed_price, final_price, description,
       tier, status, completed_at
     )
     VALUES (
       'bk_seed_completed_1', 'usr_client_1', 'p1', 'plomberie',
       'Avenue Marrakech, Imm. 14, Quartier Racine, Casablanca',
       33.5881, -7.6324, 120, 120, 'Réparation fuite lavabo',
       'STANDARD', 'COMPLETED', NOW()
     )
     ON CONFLICT (id) DO NOTHING`
  );

  console.log('[seed] Seeded 1 client, 6 workers, and sample booking (idempotent).');
}

seed()
  .then(async () => {
    await pool.end();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('[seed] Failed:', err.message);
    await pool.end();
    process.exit(1);
  });
