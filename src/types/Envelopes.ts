export interface Envelopes {
    id: string;
    name: string;
    color: string;
    percentage: number;
    amount?: number;
    minAmount?: number;
    used?: number;
    order?: number;
    userId?: string;
}

export interface EnvelopesPost extends Omit<Envelopes, "id"> { }