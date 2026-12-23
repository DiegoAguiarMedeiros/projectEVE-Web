export type EnvelopeAllocationType = 'percentage' | 'fixed';

export interface Envelopes {
    id: string;
    name: string;
    color: string;
    percentage: number;
    allocationType?: EnvelopeAllocationType;
    fixedAmount?: number | null;
    amount?: number;
    minAmount?: number;
    used?: number;
    order?: number;
    userId?: string;
}

export interface EnvelopesPost extends Omit<Envelopes, "id"> { }