/**
 * Calm-season campaign: stamps collected in May and October count twice for the Nomad badge.
 * It moves visits out of the July–August peak, when parks are most crowded.
 */
/** May and October (0 = January). The month names shown to people are in the locale files: campaign.months */
export const DOUBLE_STAMP_MONTHS = [4, 9];

export const isDoubleStampTime = (d = new Date()) => DOUBLE_STAMP_MONTHS.includes(d.getMonth());
