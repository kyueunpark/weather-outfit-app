const PLACEHOLDER_URI = 'https://placehold.co/300x500/E8F4FD/4A90E2/png?text=Outfit';

export function getIllustration(_key: string): { uri: string } {
  return { uri: PLACEHOLDER_URI };
}
