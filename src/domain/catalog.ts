// The "known services" list. Picking one pre-fills the form so people do not have
// to look up prices or cancellation steps. Prices are samples, as in the prototype.
import type { Cycle } from './types';

export interface Service {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  cycle: Cycle;
  /** Days from today used for the sample renewal date. */
  renewsIn: number;
  cancelSteps: string;
  guideUrl: string;
}

export const SERVICES: Service[] = [
  { id: 'netflix', name: 'Netflix', category: 'Entertainment', priceCents: 1549, cycle: 'monthly', renewsIn: 1, cancelSteps: 'Manage your membership in Netflix, choose Cancel, and finish the confirmation.', guideUrl: 'https://help.netflix.com/en/node/407' },
  { id: 'icloud', name: 'iCloud+', category: 'Storage', priceCents: 299, cycle: 'monthly', renewsIn: 3, cancelSteps: 'Downgrade or cancel iCloud+ in your Apple device settings. Check your storage before reducing the plan.', guideUrl: 'https://support.apple.com/en-us/108318' },
  { id: 'notion', name: 'Notion', category: 'Productivity', priceCents: 1000, cycle: 'monthly', renewsIn: 5, cancelSteps: 'Use the workspace plan settings to downgrade. The official guide explains permissions and timing.', guideUrl: 'https://www.notion.com/help/upgrade-or-downgrade-your-plan' },
  { id: 'spotify', name: 'Spotify', category: 'Entertainment', priceCents: 1099, cycle: 'monthly', renewsIn: 6, cancelSteps: 'Open Manage your plan in Spotify and choose Cancel subscription.', guideUrl: 'https://support.spotify.com/us/article/cancel-premium/' },
  { id: 'adobe', name: 'Adobe Photography', category: 'Creative', priceCents: 999, cycle: 'monthly', renewsIn: 12, cancelSteps: 'Open your Adobe account to manage your plan. Review the terms and any cancellation charges first.', guideUrl: 'https://helpx.adobe.com/account/individual/subscriptions-and-plans/renewals-and-cancellations/cancel-adobe-subscription.html' },
  { id: 'youtube', name: 'YouTube Premium', category: 'Entertainment', priceCents: 1399, cycle: 'monthly', renewsIn: 16, cancelSteps: 'Follow YouTube’s cancellation or pause steps. If another provider bills you, manage it with that provider.', guideUrl: 'https://support.google.com/youtube/answer/6308278' },
  { id: 'figma', name: 'Figma', category: 'Productivity', priceCents: 1500, cycle: 'monthly', renewsIn: 19, cancelSteps: 'Use your team’s plan settings to downgrade. An admin may need to make this change.', guideUrl: 'https://help.figma.com/hc/en-us/articles/360046216313-Upgrade-or-downgrade-your-plan' },
  { id: 'google', name: 'Google One', category: 'Storage', priceCents: 199, cycle: 'monthly', renewsIn: 22, cancelSteps: 'Cancel in Google One’s membership settings, or with Apple if you subscribed through the App Store.', guideUrl: 'https://support.google.com/googleone/answer/9056360?hl=en' },
  { id: 'canva', name: 'Canva', category: 'Creative', priceCents: 15588, cycle: 'yearly', renewsIn: 24, cancelSteps: 'Open Canva Settings → Billing → Cancel plan, then finish the confirmation.', guideUrl: 'https://www.canva.com/help/cancel-canva-plan/' },
];

export const CATEGORIES = ['Entertainment', 'Productivity', 'Creative', 'Storage', 'Other'];

export const serviceFor = (name: string) => SERVICES.find((s) => s.name.toLowerCase() === name.trim().toLowerCase());
