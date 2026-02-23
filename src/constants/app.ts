export const POLICY_TYPE = {
    CANCELLATION: 'cancellation',
    REFUND: 'refund',
    RULES_AND_REGULATIONS: 'rules_and_regulations',
    OTHER: 'other',
} as const;

export const REFUND_TYPE = {
    FULL: 'full',
    PARTIAL: 'partial',
    NONE: 'none',
} as const;
