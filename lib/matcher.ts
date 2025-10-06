import { z } from 'zod';

export const MatcherConfigSchema = z.object({
  distanceWeight: z.number().min(0).max(1).default(0.35),
  languageWeight: z.number().min(0).max(1).default(0.25),
  experienceWeight: z.number().min(0).max(1).default(0.2),
  capacityWeight: z.number().min(0).max(1).default(0.2)
});

export type MatcherConfig = z.infer<typeof MatcherConfigSchema>;

export interface ClientInput {
  id: string;
  zip: string;
  preferredLanguage: string;
  stage: 'prenatal' | 'labor' | 'postpartum';
  specialties: string[];
}

export interface DoulaProfile {
  id: string;
  zip: string;
  languages: string[];
  specialties: string[];
  yearsExperience: number;
  certifications: string[];
  maxRadiusMiles: number;
  currentCaseload: number;
  capacity: number;
}

export interface MatchScore {
  doulaId: string;
  score: number;
  signals: {
    distance: number;
    language: number;
    experience: number;
    capacity: number;
  };
}

const zipToLatLon: Record<string, { lat: number; lon: number }> = {
  '46201': { lat: 39.765, lon: -86.119 },
  '46202': { lat: 39.782, lon: -86.163 },
  '46203': { lat: 39.746, lon: -86.101 },
  '46204': { lat: 39.771, lon: -86.157 },
  '46205': { lat: 39.824, lon: -86.141 },
  '46208': { lat: 39.819, lon: -86.168 },
  '46218': { lat: 39.805, lon: -86.101 },
  '46219': { lat: 39.776, lon: -86.047 },
  '46220': { lat: 39.867, lon: -86.123 },
  '46222': { lat: 39.785, lon: -86.216 },
  '46226': { lat: 39.839, lon: -86.048 },
  '46235': { lat: 39.840, lon: -85.968 }
};

function haversineDistance(zipA: string, zipB: string): number {
  const coordsA = zipToLatLon[zipA];
  const coordsB = zipToLatLon[zipB];
  if (!coordsA || !coordsB) {
    return Number.POSITIVE_INFINITY;
  }
  const R = 3958.8;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(coordsB.lat - coordsA.lat);
  const dLon = toRad(coordsB.lon - coordsA.lon);
  const lat1 = toRad(coordsA.lat);
  const lat2 = toRad(coordsB.lat);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function distanceSignal(distance: number, maxRadius: number) {
  if (!Number.isFinite(distance) || distance > maxRadius) return 0;
  return Math.max(0, 1 - distance / maxRadius);
}

function languageSignal(clientLanguage: string, doulaLanguages: string[]) {
  return doulaLanguages.map((lang) => lang.toLowerCase()).includes(clientLanguage.toLowerCase()) ? 1 : 0;
}

function experienceSignal(clientSpecialties: string[], doula: DoulaProfile) {
  const specialtyOverlap = clientSpecialties.filter((specialty) =>
    doula.specialties.map((s) => s.toLowerCase()).includes(specialty.toLowerCase())
  ).length;
  const specialtyScore = clientSpecialties.length > 0 ? specialtyOverlap / clientSpecialties.length : 0.5;
  const yearsScore = Math.min(1, doula.yearsExperience / 10);
  return (specialtyScore + yearsScore) / 2;
}

function capacitySignal(doula: DoulaProfile) {
  if (doula.capacity <= 0) return 0;
  const remaining = Math.max(0, doula.capacity - doula.currentCaseload);
  return remaining / doula.capacity;
}

export function scoreDoula(
  client: ClientInput,
  doula: DoulaProfile,
  config: MatcherConfig = MatcherConfigSchema.parse({})
): MatchScore {
  const distance = haversineDistance(client.zip, doula.zip);
  const distanceScore = distanceSignal(distance, doula.maxRadiusMiles);
  const languageScore = languageSignal(client.preferredLanguage, doula.languages);
  const experienceScore = experienceSignal(client.specialties, doula);
  const capacityScore = capacitySignal(doula);

  const weights = MatcherConfigSchema.merge(z.object({})).parse(config);
  const totalScore =
    distanceScore * weights.distanceWeight +
    languageScore * weights.languageWeight +
    experienceScore * weights.experienceWeight +
    capacityScore * weights.capacityWeight;

  return {
    doulaId: doula.id,
    score: Number(totalScore.toFixed(4)),
    signals: {
      distance: Number(distanceScore.toFixed(4)),
      language: Number(languageScore.toFixed(4)),
      experience: Number(experienceScore.toFixed(4)),
      capacity: Number(capacityScore.toFixed(4))
    }
  };
}

export function rankDoulas(
  client: ClientInput,
  doulas: DoulaProfile[],
  config?: MatcherConfig
): MatchScore[] {
  const parsedConfig = config ? MatcherConfigSchema.parse(config) : MatcherConfigSchema.parse({});
  const scores = doulas
    .map((doula) => scoreDoula(client, doula, parsedConfig))
    .filter((match) => match.signals.distance > 0 && match.signals.capacity > 0)
    .sort((a, b) => {
      if (b.score === a.score) {
        return a.doulaId.localeCompare(b.doulaId);
      }
      return b.score - a.score;
    });
  return scores;
}

export const defaultMatcherConfig: MatcherConfig = MatcherConfigSchema.parse({});
