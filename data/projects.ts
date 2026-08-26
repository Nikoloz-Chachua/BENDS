export const projects = [
  { slug: 'zecar', number: '01', name: 'ZECAR', category: 'Automotive platform', year: '2026', headline: 'A quieter way to find the right car.', url: 'https://zecar-green.vercel.app/cars', image: '/images/zecar.webp', theme: 'light' },
  { slug: 'axis11', number: '02', name: 'AXIS11', category: 'Football commerce', year: '2026', headline: 'BUILT FOR THE FULL 90.', url: 'https://football-gear-store.vercel.app', model: '/models/axis11-psg-jordan-home-kit.glb', theme: 'dark' },
  { slug: 'formula', number: '03', name: 'PULSE 78', category: 'Performance nutrition', year: '2026', headline: 'WHAT’S YOUR FORMULA?', url: 'https://fitness-formula-concept.vercel.app/en', models: ['/models/fitness-formula-creatine-jar.glb', '/models/fitness-formula-phrino-creatine.glb'], theme: 'warm' },
  { slug: 'daymark', number: '04', name: 'DAYMARK', category: 'Everyday catalogue', year: '2026', headline: 'EVERYDAY OBJECTS.', url: 'https://daymark-showcase.vercel.app', images: ['/images/daymark-air-force.webp', '/images/daymark-hoodie.webp', '/images/daymark-574.webp'], theme: 'mint' },
] as const;
export const CONTACT_URL: string | null = null;
export const PROJECT_INQUIRY_EMAIL = 'bends.ge@gmail.com';
export const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/${PROJECT_INQUIRY_EMAIL}`;
