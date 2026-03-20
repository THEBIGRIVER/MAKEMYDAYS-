import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { PlayerProfile, WeaponType } from '../shared/gameTypes';

const FALLBACK_KEY = 'bocs-profile';

const buildDefaultProfile = (uid: string, displayName?: string | null): PlayerProfile => ({
  uid,
  username: displayName || `Commander-${uid.slice(0, 5)}`,
  level: 1,
  coins: 500,
  equippedWeapon: 'gun',
  skin: 'neon-blue',
});

export const loadProfile = async (uid: string, displayName?: string | null): Promise<PlayerProfile> => {
  try {
    const ref = doc(db, 'bocsProfiles', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as PlayerProfile;
    }
    const profile = buildDefaultProfile(uid, displayName);
    await setDoc(ref, profile);
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(profile));
    return profile;
  } catch {
    const cached = localStorage.getItem(FALLBACK_KEY);
    if (cached) return JSON.parse(cached) as PlayerProfile;
    const profile = buildDefaultProfile(uid, displayName);
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(profile));
    return profile;
  }
};

export const persistProfile = async (profile: PlayerProfile) => {
  localStorage.setItem(FALLBACK_KEY, JSON.stringify(profile));
  try {
    await setDoc(doc(db, 'bocsProfiles', profile.uid), profile, { merge: true });
  } catch {
    // offline fallback intentionally ignored
  }
};

export const equipWeapon = (profile: PlayerProfile, weapon: WeaponType): PlayerProfile => ({
  ...profile,
  equippedWeapon: weapon,
});
