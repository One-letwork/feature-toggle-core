// FeatureToggle-Core - Feature Flag Manager
// Agents should use this for gradual rollouts

export interface Feature {
  name: string;
  enabled: boolean;
  rollout?: number; // 0-100 percentage
  users?: string[];
  groups?: string[];
}

export class FeatureManager {
  private features: Map<string, Feature> = new Map();

  registerFeature(feature: Feature): void {
    this.features.set(feature.name, feature);
  }

  isEnabled(featureName: string, userId?: string): boolean {
    const feature = this.features.get(featureName);
    if (!feature || !feature.enabled) return false;

    if (userId && feature.users) {
      return feature.users.includes(userId);
    }

    if (feature.rollout) {
      const hash = this.hashUserId(userId || 'anonymous');
      return hash < feature.rollout;
    }

    return true;
  }

  private hashUserId(userId: string): number {
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      hash = ((hash << 5) - hash) + userId.charCodeAt(i);
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash) % 100;
  }

  toggleFeature(name: string, enabled: boolean): void {
    const feature = this.features.get(name);
    if (feature) {
      feature.enabled = enabled;
    }
  }
}
