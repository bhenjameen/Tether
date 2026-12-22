export interface PublicProfile {
  id: string;
  name: string;
  age: number;
  location: string;
  gender: "male" | "female";
  image: string;
  bio: string;
  isVerified: boolean;
  hasPhoto: boolean;
}

export const SAMPLE_PROFILES: PublicProfile[] = [
  { id: '101', name: 'Jessica', age: 24, location: 'Lagos', gender: 'female', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=500&q=80', bio: 'Love traveling and trying new food.', isVerified: true, hasPhoto: true },
  { id: '102', name: 'David', age: 29, location: 'Abuja', gender: 'male', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=500&q=80', bio: 'Tech enthusiast and gym rat.', isVerified: false, hasPhoto: true },
  { id: '103', name: 'Amina', age: 25, location: 'Kano', gender: 'female', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&q=80', bio: 'Fashion designer looking for inspiration.', isVerified: true, hasPhoto: true },
  { id: '104', name: 'James', age: 31, location: 'Port Harcourt', gender: 'male', image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=500&q=80', bio: 'Music producer. Let’s vibe.', isVerified: false, hasPhoto: true },
  { id: '105', name: 'Zainab', age: 22, location: 'Kaduna', gender: 'female', image: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=500&q=80', bio: 'Student and bookworm.', isVerified: false, hasPhoto: true },
  { id: '106', name: 'Emeka', age: 28, location: 'Enugu', gender: 'male', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&q=80', bio: 'Architect building dreams.', isVerified: false, hasPhoto: true },
  { id: '107', name: 'Sarah', age: 26, location: 'Lagos', gender: 'female', image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500&q=80', bio: 'Photographer seeing the world.', isVerified: true, hasPhoto: true },
  { id: '108', name: 'Daniel', age: 30, location: 'Abuja', gender: 'male', image: 'https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=500&q=80', bio: 'Chef who loves to cook for two.', isVerified: false, hasPhoto: true },
  { id: '109', name: 'Ngozi', age: 27, location: 'Owerri', gender: 'female', image: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=500&q=80', bio: 'Model and entrepreneur.', isVerified: false, hasPhoto: true },
  { id: '110', name: 'Tunde', age: 29, location: 'Ibadan', gender: 'male', image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=500&q=80', bio: 'Software engineer. Code and coffee.', isVerified: false, hasPhoto: true },
  { id: '111', name: 'Fatima', age: 24, location: 'Sokoto', gender: 'female', image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&q=80', bio: 'Artist painting my own path.', isVerified: false, hasPhoto: true },
  { id: '112', name: 'Samuel', age: 32, location: 'Lagos', gender: 'male', image: 'https://images.unsplash.com/photo-1480429370139-e0132c086e2a?w=500&q=80', bio: 'Businessman. Ambition is key.', isVerified: false, hasPhoto: true },
  { id: '113', name: 'Grace', age: 23, location: 'Benin City', gender: 'female', image: 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=500&q=80', bio: 'Nurse with a caring heart.', isVerified: false, hasPhoto: true },
  { id: '114', name: 'Alex', age: 28, location: 'Jos', gender: 'male', image: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=500&q=80', bio: 'Adventure seeker. Hike with me.', isVerified: false, hasPhoto: true },
  { id: '115', name: 'Chioma', age: 25, location: 'Asaba', gender: 'female', image: 'https://images.unsplash.com/photo-1517365830460-955ce3ccd263?w=500&q=80', bio: 'Dancer expressing life through movement.', isVerified: false, hasPhoto: true },
  { id: '116', name: 'Michael', age: 27, location: 'Calabar', gender: 'male', image: 'https://images.unsplash.com/photo-1463453091185-61582044d556?w=500&q=80', bio: 'Writer telling stories.', isVerified: false, hasPhoto: true },
];
