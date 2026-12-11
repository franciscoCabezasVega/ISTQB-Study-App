export interface Config {
  port: number;
  nodeEnv: string;
  corsOrigins: string[];
  jwtSecret: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  adminEmails: string[];
}

export const config: Config = {
  port: parseInt(process.env.PORT || process.env.API_PORT || '3001'),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-key',
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
  adminEmails: (process.env.ADMIN_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean),
};
