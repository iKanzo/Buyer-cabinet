interface BaseItem { id: number; clientName: string; quantity: number; unit: string }
export interface MatchedItem extends BaseItem { status: 'matched'; supplierName: string; supplierSku: string; unitPriceKopecks: number; lineTotalKopecks: number; shippingEta: string }
export interface PendingItem extends BaseItem { status: 'pending' }
export type Item = MatchedItem | PendingItem;
export interface Order {
  number: string; totalKopecks: number; paymentStatus: PaymentStatus; items: Item[];
  payer: { name: string; inn: string; kpp: string; address: string; email: string };
  invoice: { number: string; url: string };
}
export type PaymentStatus = 'unpaid' | 'paid';
export type ProcessStatus = 'received' | 'matching' | 'partial_offer' | 'offer_ready' | 'awaiting_customer' | 'confirmed';
