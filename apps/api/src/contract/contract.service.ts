import { Injectable, Logger } from '@nestjs/common';
import { FileStorageService } from '../data/services/file-storage.service';
import { Contract } from 'src/common/interfaces/contract.interface';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { Decimal } from 'decimal.js';
import { inspect } from 'node:util';

// 获取沪深300，采用腾讯财经api，解析数据参考开源项目：https://github.com/ArSrNa/tencent-stock-api

/**
 * 买卖盘单条数据接口（买1-买5/卖1-卖5）
 */
export interface Order {
  /**价格 */
  price: number;
  /**量/手 */
  volume: number;
}

/**
 * 价格/成交量/成交额信息接口
 */
interface TradeInfo {
  /**价格 */
  price: number;
  /**成交量（手） */
  volume: number;
  /**成交额 */
  amount: number;
}

interface StockData {
  /** 名字 */
  name: string;
  /** 代码 */
  code: string;
  /** 当前价格 */
  currentPrice: number;
  /** 昨收 */
  preClose: number;
  /** 今开 */
  openPrice: number;
  /** 成交量（手） */
  volume: number;
  /** 外盘 */
  outerVolume: number;
  /** 内盘 */
  innerVolume: number;
  /** 买1-买5 */
  buyOrders: Order[];
  /** 卖1-卖5 */
  sellOrders: Order[];
  /** 最近逐笔成交 */
  lastTrade: number;
  /** 时间 */
  time: string;
  /** 涨跌 */
  priceChange: number;
  /** 32: 涨跌% */
  priceChangePercent: number;
  /** 最高 */
  highest: number;
  /** 最低 */
  lowest: number;
  /** 价格/成交量（手）/成交额 */
  tradeInfo: TradeInfo;
  /** 成交量（手） */
  volume2: number;
  /** 成交额（万） */
  turnover: number;
  /** 换手率 */
  turnoverRate: number;
  /** 市盈率 */
  pe: number;
  /** 最高 */
  highest2: number;
  /** 最低 */
  lowest2: number;
  /** 振幅 */
  amplitude: number;
  /** 流通市值 */
  circulateMarketValue: number;
  /** 总市值 */
  totalMarketValue: number;
  /** 市净率 */
  pb: number;
  /** 涨停价 */
  limitUpPrice: number;
  /** 跌停价 */
  limitDownPrice: number;
}

const APIEP = 'https://qt.gtimg.cn';

interface SinaOptionResponse {
  result?: {
    data?: {
      down?: unknown[];
    };
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSinaOptionResponse(value: unknown): value is SinaOptionResponse {
  if (!isRecord(value) || !isRecord(value.result)) {
    return false;
  }

  const data = value.result.data;
  if (!isRecord(data)) {
    return false;
  }

  return data.down === undefined || Array.isArray(data.down);
}

/**
 * @description 获取股票信息（不转换）
 * @param stocks 股票代码数组
 * @example GetStockInfo(['sh600000','sh600001'])
 * @returns v_s_sh000001="1~上证指数~000001~3905.18~29.39~0.76~424321166~61120011~~634351.39~ZS";
 */
async function GetStockInfo(stocks: string[]) {
  const stocksStr = stocks.join(',');
  const buffer = await fetch(APIEP + `/q=${stocksStr}`).then((res) =>
    res.arrayBuffer(),
  );
  //转换编码
  const decoder = new TextDecoder('gbk');
  const text = decoder.decode(buffer);
  return text;
}

/**
 * @description 获取股票信息
 * @returns
 */
async function GetInfo(stocks: string[]): Promise<StockData[]> {
  const text = await GetStockInfo(stocks);
  // const info = text.split('\n').filter(Boolean);
  const regex = /"([^"]*)"/g;
  const results: string[] = [];
  let temp: RegExpExecArray | null;
  while ((temp = regex.exec(text)) !== null) {
    results.push(temp[1]); // 收集所有捕获的内容
  }
  return results.map(parseStockData);
}

/**
 * 解析股票数据字符串
 * @param dataStr - 以~分隔的股票数据字符串
 * @returns 结构化的股票数据对象
 */
function parseStockData(dataStr: string): StockData {
  const arr = dataStr.split('~');
  const [, name, code] = arr;
  /**买卖盘数据（买1-买5） */
  const buyOrders: Order[] = [];
  /**买卖盘数据（卖1-卖5） */
  const sellOrders: Order[] = [];
  // 买1-买5：索引9-18（买1价、买1量、买2价、买2量...买5价、买5量）
  for (let i = 0; i < 5; i++) {
    const priceIndex = 9 + i * 2;
    const volumeIndex = 10 + i * 2;
    buyOrders.push({
      price: Number(arr[priceIndex] || 0),
      volume: Number(arr[volumeIndex] || 0),
    });
  }
  // 卖1-卖5：索引19-28（卖1价、卖1量、卖2价、卖2量...卖5价、卖5量）
  for (let i = 0; i < 5; i++) {
    const priceIndex = 19 + i * 2;
    const volumeIndex = 20 + i * 2;
    sellOrders.push({
      price: Number(arr[priceIndex] || 0),
      volume: Number(arr[volumeIndex] || 0),
    });
  }

  /** 解析价格/成交量/成交额字段 */
  const priceVolumeAmount = (arr[35] || '').split('/');

  // 结构化数据对象
  const stockData: StockData = {
    name,
    code,
    currentPrice: Number(arr[3] || 0),
    preClose: Number(arr[4] || 0),
    openPrice: Number(arr[5] || 0),
    volume: Number(arr[6] || 0),
    outerVolume: Number(arr[7] || 0),
    innerVolume: Number(arr[8] || 0),
    buyOrders: buyOrders, // 9-18: 买1-买5
    sellOrders: sellOrders, // 19-28: 卖1-卖5
    lastTrade: Number(arr[29]), // 29: 最近逐笔成交
    time: arr[30], // 30: 时间
    priceChange: Number(arr[31] || 0), // 31: 涨跌
    priceChangePercent: Number(arr[32] || 0), // 32: 涨跌%
    highest: Number(arr[33] || 0), // 33: 最高
    lowest: Number(arr[34] || 0), // 34: 最低
    tradeInfo: {
      // 35: 价格/成交量（手）/成交额
      price: Number(priceVolumeAmount[0] || 0),
      volume: Number(priceVolumeAmount[1] || 0),
      amount: Number(priceVolumeAmount[2] || 0),
    },
    volume2: Number(arr[36] || 0), // 36: 成交量（手）
    turnover: Number(arr[37] || 0), // 37: 成交额（万）
    turnoverRate: Number(arr[38] || 0), // 38: 换手率
    pe: Number(arr[39] || 0), // 39: 市盈率
    highest2: Number(arr[41] || 0), // 41: 最高
    lowest2: Number(arr[42] || 0), // 42: 最低
    amplitude: Number(arr[43] || 0), // 43: 振幅
    circulateMarketValue: Number(arr[44] || 0), // 44: 流通市值
    totalMarketValue: Number(arr[45] || 0), // 45: 总市值
    pb: Number(arr[46] || 0), // 46: 市净率
    limitUpPrice: Number(arr[47] || 0), // 47: 涨停价
    limitDownPrice: Number(arr[48] || 0), // 48: 跌停价
  };

  return stockData;
}

@Injectable()
export class ContractService {
  private readonly logger = new Logger(ContractService.name);
  private readonly contractsSelectedListFile = 'contracts-selected-list.json';

  constructor(private readonly storage: FileStorageService) {}

  // 获取某个交易的数据
  private getContractData(
    pinzhong: string,
  ): Promise<{ strikePriceList: Contract[] }> {
    // pinzhong: io2606
    return axios
      .get<string>(
        `https://stock.finance.sina.com.cn/futures/api/openapi.php/OptionService.getOptionData?callback=jQuery172044112686863083783_1780901114264&type=futures&product=io&exchange=cffex&pinzhong=${pinzhong}`,
        {
          headers: {
            referer: 'https://finance.sina.com.cn/',
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
        },
      )
      .then((res) => {
        const match = res.data.match(
          /jQuery172044112686863083783_1780901114264\((.*)\)/s,
        );
        if (match) {
          const content = match[1];
          let data: unknown;
          try {
            data = JSON.parse(content) as unknown;
          } catch {
            throw new Error('sina接口数据获取成功，但解析失败！');
          }

          if (!isSinaOptionResponse(data)) {
            throw new Error('sina接口数据格式不符合预期！');
          }

          return {
            strikePriceList: this.parseContractRows(
              data.result?.data?.down ?? [],
              pinzhong,
            ),
          };
        }

        throw new Error('sina接口数据获取成功，但没有获取到可以解析数据！');
      });
  }

  async getStrikePriceList(pinzhong: string) {
    return this.getContractData(pinzhong);
  }

  async getContractDateList() {
    return axios
      .get<string>(
        'https://stock.finance.sina.com.cn/futures/view/optionsCffexDP.php',
        {
          headers: {
            referer: 'https://finance.sina.com.cn/',
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
        },
      )
      .then((res) => {
        const html = res.data;
        const $ = cheerio.load(html);
        const dateList: string[] = [];
        $('#option_suffix ul li[data-value]').each((_, element) => {
          const titleText = $(element).text();
          dateList.push(titleText);
        });
        return {
          dateList,
        };
      })
      .catch((error: unknown) => {
        const normalizedError = this.normalizeError(error);
        this.logger.error(
          'Failed to fetch contract date list',
          normalizedError.stack,
        );
        throw normalizedError;
      });
  }

  async getSelectedList(): Promise<string[]> {
    return (
      (await this.storage.loadData<string[]>(this.contractsSelectedListFile)) ||
      []
    );
  }

  async addSelectedItem(item: string) {
    const oldList =
      (await this.storage.loadData<string[]>(this.contractsSelectedListFile)) ||
      [];
    return this.storage.saveData(this.contractsSelectedListFile, [
      ...oldList,
      item,
    ]);
  }

  async removeSelectedItem(item: string) {
    const oldList =
      (await this.storage.loadData<string[]>(this.contractsSelectedListFile)) ||
      [];
    return this.storage.saveData(
      this.contractsSelectedListFile,
      oldList.filter((oItem) => oItem !== item),
    );
  }

  async updateSelectedListSort(contractList: string[]) {
    return this.storage.saveData(this.contractsSelectedListFile, contractList);
  }

  // private parseStockData(dataStr) {
  //   // 提取双引号内的数据
  //   function extractDataFromQuotes(fullString) {
  //     // 匹配双引号内的内容
  //     const match = fullString.match(/="([^"]*)"/);
  //     if (match) {
  //       return match[1]; // 返回双引号内的数据
  //     }
  //     return null;
  //   }
  //   // 按逗号分割字符串
  //   const parts = extractDataFromQuotes(dataStr).split(',');

  //   // 创建结果对象，每个字段添加中文注释
  //   const result = {
  //     stockName: parts[0], // 股票名字：贵州茅台
  //     openPrice: parseFloat(parts[1]), // 今日开盘价：1761.000
  //     yesterdayClose: parseFloat(parts[2]), // 昨日收盘价：1763.000
  //     currentPrice: parseFloat(parts[3]), // 当前价格：1769.040
  //     todayHigh: parseFloat(parts[4]), // 今日最高价：1773.880
  //     todayLow: parseFloat(parts[5]), // 今日最低价：1758.000
  //     buyPrice: parseFloat(parts[6]), // 竞买价，即买一报价：1769.040
  //     sellPrice: parseFloat(parts[7]), // 竞卖价，即卖一报价：1769.200
  //     volume: parseInt(parts[8], 10), // 成交的股票数：1451976
  //     amount: parseFloat(parts[9]), // 成交金额：2562905659.000
  //     buy1Volume: parseInt(parts[10], 10), // 买一申请多少股：174
  //     buy1Price: parseFloat(parts[11]), // 买一报价：1769.040
  //     buy2Volume: parseInt(parts[12], 10), // 买二申请多少股：200
  //     buy2Price: parseFloat(parts[13]), // 买二报价：1769.000
  //     buy3Volume: parseInt(parts[14], 10), // 买三申请多少股：300
  //     buy3Price: parseFloat(parts[15]), // 买三报价：1768.700
  //     buy4Volume: parseInt(parts[16], 10), // 买四申请多少股：100
  //     buy4Price: parseFloat(parts[17]), // 买四报价：1768.600
  //     buy5Volume: parseInt(parts[18], 10), // 买五申请多少股：100
  //     buy5Price: parseFloat(parts[19]), // 买五报价：1766.550
  //     sell1Volume: parseInt(parts[20], 10), // 卖一申报股数：100
  //     sell1Price: parseFloat(parts[21]), // 卖一报价：1769.200
  //     sell2Volume: parseInt(parts[22], 10), // 卖二申报股数：100
  //     sell2Price: parseFloat(parts[23]), // 卖二报价：1769.270
  //     sell3Volume: parseInt(parts[24], 10), // 卖三申报股数：100
  //     sell3Price: parseFloat(parts[25]), // 卖三报价：1769.400
  //     sell4Volume: parseInt(parts[26], 10), // 卖四申报股数：400
  //     sell4Price: parseFloat(parts[27]), // 卖四报价：1769.540
  //     sell5Volume: parseInt(parts[28], 10), // 卖五申报股数：300
  //     sell5Price: parseFloat(parts[29]), // 卖五报价：1769.550
  //     date: parts[30], // 日期：2023-11-28
  //     time: parts[31], // 时间：15:00:00
  //     unknown: parts[32], // 未知字段：00
  //   };

  //   return result;
  // }

  // 新浪财经api在阿里云上访问不了
  // async getIoData() {
  //   return axios
  //     .get('https://hq.sinajs.cn/list=sh000300', {
  //       headers: {
  //         referer: 'https://finance.sina.com.cn/',
  //         'User-Agent':
  //           'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  //       },
  //     })
  //     .then((res) => {
  //       return this.parseStockData(res.data);
  //     })
  //     .then((res) => {
  //       const diff = res.currentPrice - res.yesterdayClose;
  //       const diffPercent = new Decimal(diff).div(res.yesterdayClose).dividedBy(100).toDecimalPlaces(2, Decimal.ROUND_DOWN).toNumber();
  //       return {
  //         currentPrice: new Decimal(res.currentPrice).toDecimalPlaces(2, Decimal.ROUND_DOWN).toNumber(),
  //         diffPercent,
  //       };
  //     });
  // }

  private getNextMonth(yearMonth: number) {
    // 参数验证：确保输入为4位整数
    if (
      typeof yearMonth !== 'number' ||
      !Number.isInteger(yearMonth) ||
      yearMonth < 101 ||
      yearMonth > 9912
    ) {
      throw new Error(
        '输入无效，请输入4位数字（前两位年份，后两位月份），如2606表示2026年6月',
      );
    }

    // 分离年份和月份
    let year = Math.floor(yearMonth / 100); // 前两位年份（如26）
    let month = yearMonth % 100; // 后两位月份（如06）

    // 验证月份在1-12之间
    if (month < 1 || month > 12) {
      throw new Error('月份必须在01-12之间');
    }

    // 计算下个月的年份和月份
    if (month === 12) {
      year += 1;
      month = 1;
    } else {
      month += 1;
    }

    // 格式化为4位字符串（年份2位，月份2位，不足补0）
    const yearStr = year.toString().padStart(2, '0');
    const monthStr = month.toString().padStart(2, '0');

    return yearStr + monthStr;
  }

  async getWidgetRequest() {
    const selectedList = await this.getSelectedList();
    let pinzhongList: string[] = [];
    selectedList.forEach((item) => {
      // io2606
      pinzhongList.push(item.slice(0, 6));
    });
    pinzhongList = [...new Set(pinzhongList)];
    // 获取下个月的数据，用于计算移仓的差额
    [...pinzhongList].forEach((item) => {
      const nextMonthPinzhong = `io${this.getNextMonth(Number(item.slice(2)))}`;
      if (!pinzhongList.includes(nextMonthPinzhong)) {
        pinzhongList.push(nextMonthPinzhong);
      }
    });
    const pinzhongPromise = Promise.allSettled([
      ...pinzhongList.map((pinzhong) => {
        return this.getContractData(pinzhong);
      }),
    ])
      .then((res) => {
        return res.map((item) => {
          if (item.status === 'fulfilled') {
            return item.value.strikePriceList;
          } else {
            const error = this.normalizeError(item.reason);
            this.logger.error('Failed to fetch option data', error.stack);
            throw new Error('数据获取失败1', { cause: error });
          }
        });
      })
      .then((res) => {
        const pinzhongMap: Record<
          string,
          (Contract & {
            todayDiff?: number;
            monthDiff?: number;
          })[]
        > = {};
        res.forEach((item, index) => {
          pinzhongMap[pinzhongList[index]] = item;
        });
        return selectedList.map((item) => {
          const pinzhong = item.slice(0, 6);
          // 接口获取到的行权价数据
          const matchItem = pinzhongMap[pinzhong].find(
            (pinzhongItem) =>
              String(pinzhongItem.strikePrice) === item.slice(7),
          );
          if (matchItem) {
            // 计算日差值
            const lastPrice = new Decimal(matchItem.lastPrice);
            const priceChange = new Decimal(matchItem.priceChange);
            // 涨幅系数
            const ratio = priceChange.div(100).plus(1);
            // 原价
            const originalPrice = lastPrice.div(ratio);
            // 涨跌差额
            const diff = lastPrice.minus(originalPrice);
            matchItem.todayDiff = diff.mul(100).floor().div(100).toNumber();
            // 下个月的行权价数据
            const nextMatchItem = pinzhongMap[
              `io${this.getNextMonth(Number(pinzhong.slice(2)))}`
            ].find(
              (pinzhongItem) =>
                String(pinzhongItem.strikePrice) === item.slice(7),
            );
            if (nextMatchItem) {
              matchItem.monthDiff = new Decimal(
                nextMatchItem.bidPrice - matchItem.askPrice,
              )
                .toDecimalPlaces(2, Decimal.ROUND_DOWN)
                .toNumber();
            } else {
              matchItem.monthDiff = undefined;
            }
            return matchItem;
          } else {
            return {};
          }
        });
      });
    return Promise.allSettled([
      pinzhongPromise,
      GetInfo(['sh000300']).then((res) => {
        return {
          currentPrice: res[0].currentPrice,
          diffPercent: res[0].priceChangePercent,
        };
      }),
    ]).then((res) => {
      if (res[0].status === 'fulfilled' && res[1].status === 'fulfilled') {
        return { selectedList: res[0].value, ioData: res[1].value };
      } else {
        const errors = [res[0], res[1]]
          .filter((item) => item.status === 'rejected')
          .map((item) => this.normalizeError(item.reason).message)
          .join('; ');
        this.logger.error(`Failed to build widget response: ${errors}`);
        throw new Error('数据获取失败2');
      }
    });
  }

  private parseContractRows(rows: unknown[], pinzhong: string): Contract[] {
    return rows.map((row) => {
      if (!Array.isArray(row) || typeof row[7] !== 'string') {
        throw new Error('sina接口数据获取成功，但合约数据格式不符合预期！');
      }

      return {
        pinzhong,
        bidVolume: Number(row[0] ?? 0), // 买量
        bidPrice: Number(row[1] ?? 0), // 买价 - 最低
        lastPrice: Number(row[2] ?? 0), // 最新价
        askPrice: Number(row[3] ?? 0), // 卖价 - 最高
        askVolume: Number(row[4] ?? 0), // 卖量
        openInterest: Number(row[5] ?? 0), // 持仓量
        priceChange: Number(row[6] ?? 0), // 涨跌
        strikePrice: Number(row[7].slice(7)), // 行权价
      };
    });
  }

  private normalizeError(error: unknown): Error {
    return error instanceof Error ? error : new Error(inspect(error));
  }
}
