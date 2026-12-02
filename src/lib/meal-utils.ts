export interface MealItem {
  id: string;
  name: string;
  cal: number;
  pro: number;
  baseAmt: number;
  unit: string;
  _day?: string;
  _meal?: string;
  _type?: string;
}

export const scaleItem = (item: Pick<MealItem, 'cal' | 'pro' | 'baseAmt'>, qty: number) => ({
  cal: Math.round(item.cal * (qty / item.baseAmt)),
  pro: Math.round(item.pro * (qty / item.baseAmt))
});
