// Fallback flat rate, used only for the amount-matches-votes sanity check
// in voting/api/index.ts — real tiers (which may not be flat) are fetched
// live from GET /public/pricing; see useVoteTiers.
export const VOTE_PRICE_NAIRA = 100;
