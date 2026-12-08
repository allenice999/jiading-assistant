export interface Contract {
  pinzhong: string; // io2606
  strikePrice: number; // 4600
  bidVolume: number; // 买量
  bidPrice: number; // 买价 - 最低
  lastPrice: number; // 最新价
  askPrice: number; // 卖价 - 最高
  askVolume: number; // 卖量
  openInterest: number; // 持仓量
  priceChange: number; // 涨跌
}
