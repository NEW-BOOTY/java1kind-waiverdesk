// Copyright © 2026 Devin B. Royal. All Rights Reserved.
// State data types + the publish gate, shared by page generation.
// A state may get a public page ONLY when it is verified in the research
// data AND carries no "Do not publish" flag. Phase 2 ships no verified
// states yet (publication is a separate, reviewed step), so the site
// builds with a states directory and zero state pages — by design.
export interface StateRecord {
  name: string;
  slug: string;
  officialFormUrl: string;
  keyRequirementsVerified: string;
  notes: string;
  verifyFlags: string;
  reviewStatus: 'pending_verification' | 'verified';
}

export function isPublishable(s: StateRecord): boolean {
  return (
    s.reviewStatus === 'verified' &&
    s.officialFormUrl.length > 0 &&
    s.keyRequirementsVerified.length > 0 &&
    !s.verifyFlags.includes('Do not publish')
  );
}

export const DISCLAIMER =
  'WaiverDesk is not a law firm and this is not legal advice. Lien laws change and vary by project type. Check the official state source linked on this page and consult a licensed attorney for your situation.';
// Copyright © 2026 Devin B. Royal. All Rights Reserved.
