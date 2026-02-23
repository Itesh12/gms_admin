export interface GroundPolicy {
    id: string;
    groundId: string;
    type: string;
    title: string;
    description: string;
    rulesList?: string[];
    cancellationRules?: {
        minHoursBefore: number;
        refundType: string;
        refundPercentage?: number;
        charges?: number;
    }[];
    effectiveFrom?: string;
    effectiveTo?: string;
    isActive?: boolean;
}
