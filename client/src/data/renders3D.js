/**
 * Dark-studio 3D product renders generated with Nano Banana.
 * Mapped by familyId or product id for seamless obsidian 3D Focus Mode.
 */
const RENDERS_BY_FAMILY = {
  'clay-kulhad': '/assets/3d/clay-kulhad-3d.jpg',
  'bagasse-round-cp': '/assets/3d/round-3cp-thali-3d.jpg',
  '140-mm-fork-wooden-100-': '/assets/3d/wooden-forks-3d.jpg',
};

const RENDERS_BY_ID = {
  '163fc716dfa2040': '/assets/3d/wooden-forks-3d.jpg',
  '163fc716dfa20109': '/assets/3d/round-3cp-thali-3d.jpg',
  '163fc716dfa20107': '/assets/3d/round-3cp-thali-3d.jpg',
};

export function get3DRenderUrl(product) {
  if (!product) return null;
  if (RENDERS_BY_ID[product.id]) return RENDERS_BY_ID[product.id];
  if (product.familyId && RENDERS_BY_FAMILY[product.familyId]) {
    return RENDERS_BY_FAMILY[product.familyId];
  }
  const n = (product.name || '').toLowerCase();
  if (n.includes('fork') && n.includes('wooden')) return '/assets/3d/wooden-forks-3d.jpg';
  if (n.includes('kullad') || n.includes('kulhad')) return '/assets/3d/clay-kulhad-3d.jpg';
  return null;
}
