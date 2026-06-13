import { Injectable } from '@nestjs/common';
import { FileStorageService } from '../data/services/file-storage.service';
import { Contract } from 'src/common/interfaces/contract.interface';
import axios from 'axios';
import * as cheerio from 'cheerio';

@Injectable()
export class ContractService {
  private readonly contractsSelectedListFile = 'contracts-selected-list.json';

  constructor(private readonly storage: FileStorageService) {}

  // 获取某个交易的数据
  private getContractData(pinzhong): Promise<{ strikePriceList: Contract[] }> {
    // pinzhong: io2606
    return axios
      .get<string>(
        `https://stock.finance.sina.com.cn/futures/api/openapi.php/OptionService.getOptionData?callback=jQuery172044112686863083783_1780901114264&type=futures&product=io&exchange=cffex&pinzhong=${pinzhong}`,
        {
          headers: {
            referer: 'https://finance.sina.com.cn/',
          },
        },
      )
      .then((res) => {
        const match = res.data.match(
          /jQuery172044112686863083783_1780901114264\((.*)\)/s,
        );
        if (match) {
          const content = match[1];
          let data: {
            result?: {
              data: {
                down: Array<unknown[]> | undefined;
              };
            };
          } = {};
          let down: unknown[] = [];
          try {
            data = JSON.parse(content);
            down = data.result.data.down || [];
          } catch {
            throw 'sina接口数据获取成功，但解析失败！';
          }
          try {
            return {
              strikePriceList:
                down?.map((item): Contract => {
                  return {
                    pinzhong: pinzhong,
                    bidVolume: Number(item[0]), // 买量
                    bidPrice: Number(item[1]), // 买价 - 最低
                    lastPrice: Number(item[2]), // 最新价
                    askPrice: Number(item[3]), // 卖价 - 最高
                    askVolume: Number(item[4]), // 卖量
                    openInterest: Number(item[5]), // 持仓量
                    priceChange: item[6], // 涨跌
                    strikePrice: Number(item[7].slice(7)), // 行权价
                  };
                }) || [],
            };
          } catch (e) {
            throw 'sina接口数据获取成功，JSON解析成功，但转换为Map失败！';
          }
        } else {
          throw 'sina接口数据获取成功，但没有获取到可以解析数据！';
        }
      })
      .catch((e) => {
        throw e;
      });
  }

  async getStrikePriceList(pinzhong: string) {
    return this.getContractData(pinzhong);
  }

  async getContractDateList() {
    return axios
      .get(
        'https://stock.finance.sina.com.cn/futures/view/optionsCffexDP.php',
        {
          headers: {
            referer: 'https://finance.sina.com.cn/',
          },
        },
      )
      .then((res) => {
        const html = res.data;
        const $ = cheerio.load(html);
        const dateList = [];
        $('#option_suffix ul li[data-value]').each((_, element) => {
          const titleText = $(element).text();
          dateList.push(titleText);
        });
        return {
          dateList,
        };
      })
      .catch((e) => {
        console.error(e);
        throw e;
      });
  }

  async getSelectedList(): Promise<string[]> {
    return (await this.storage.loadData(this.contractsSelectedListFile)) || [];
  }

  async updateSelectedList(data: string[]) {
    return (await this.storage.loadData(this.contractsSelectedListFile)) || [];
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

  private parseStockData(dataStr) {
    // 提取双引号内的数据
    function extractDataFromQuotes(fullString) {
      // 匹配双引号内的内容
      const match = fullString.match(/="([^"]*)"/);
      if (match) {
        return match[1]; // 返回双引号内的数据
      }
      return null;
    }
    // 按逗号分割字符串
    const parts = extractDataFromQuotes(dataStr).split(',');

    // 创建结果对象，每个字段添加中文注释
    const result = {
      stockName: parts[0], // 股票名字：贵州茅台
      openPrice: parseFloat(parts[1]), // 今日开盘价：1761.000
      yesterdayClose: parseFloat(parts[2]), // 昨日收盘价：1763.000
      currentPrice: parseFloat(parts[3]), // 当前价格：1769.040
      todayHigh: parseFloat(parts[4]), // 今日最高价：1773.880
      todayLow: parseFloat(parts[5]), // 今日最低价：1758.000
      buyPrice: parseFloat(parts[6]), // 竞买价，即买一报价：1769.040
      sellPrice: parseFloat(parts[7]), // 竞卖价，即卖一报价：1769.200
      volume: parseInt(parts[8], 10), // 成交的股票数：1451976
      amount: parseFloat(parts[9]), // 成交金额：2562905659.000
      buy1Volume: parseInt(parts[10], 10), // 买一申请多少股：174
      buy1Price: parseFloat(parts[11]), // 买一报价：1769.040
      buy2Volume: parseInt(parts[12], 10), // 买二申请多少股：200
      buy2Price: parseFloat(parts[13]), // 买二报价：1769.000
      buy3Volume: parseInt(parts[14], 10), // 买三申请多少股：300
      buy3Price: parseFloat(parts[15]), // 买三报价：1768.700
      buy4Volume: parseInt(parts[16], 10), // 买四申请多少股：100
      buy4Price: parseFloat(parts[17]), // 买四报价：1768.600
      buy5Volume: parseInt(parts[18], 10), // 买五申请多少股：100
      buy5Price: parseFloat(parts[19]), // 买五报价：1766.550
      sell1Volume: parseInt(parts[20], 10), // 卖一申报股数：100
      sell1Price: parseFloat(parts[21]), // 卖一报价：1769.200
      sell2Volume: parseInt(parts[22], 10), // 卖二申报股数：100
      sell2Price: parseFloat(parts[23]), // 卖二报价：1769.270
      sell3Volume: parseInt(parts[24], 10), // 卖三申报股数：100
      sell3Price: parseFloat(parts[25]), // 卖三报价：1769.400
      sell4Volume: parseInt(parts[26], 10), // 卖四申报股数：400
      sell4Price: parseFloat(parts[27]), // 卖四报价：1769.540
      sell5Volume: parseInt(parts[28], 10), // 卖五申报股数：300
      sell5Price: parseFloat(parts[29]), // 卖五报价：1769.550
      date: parts[30], // 日期：2023-11-28
      time: parts[31], // 时间：15:00:00
      unknown: parts[32], // 未知字段：00
    };

    return result;
  }

  async getIoData() {
    return axios
      .get('https://hq.sinajs.cn/list=sh000300', {
        headers: { referer: 'https://finance.sina.com.cn/' },
      })
      .then((res) => {
        return this.parseStockData(res.data);
      })
      .then((res) => {
        const diff = res.currentPrice - res.yesterdayClose;
        const diffPercent = Math.floor(diff / res.yesterdayClose) / 100;
        return {
          currentPrice: Math.floor(res.currentPrice * 100) / 100,
          diffPercent,
        };
      });
  }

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
            throw '数据获取失败';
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
            matchItem.todayDiff =
              Math.floor(
                (matchItem.lastPrice -
                  matchItem.lastPrice / (matchItem.priceChange / 100 + 1)) *
                  100,
              ) / 100;
            // 下个月的行权价数据
            const nextMatchItem = pinzhongMap[
              `io${this.getNextMonth(Number(pinzhong.slice(2)))}`
            ].find(
              (pinzhongItem) =>
                String(pinzhongItem.strikePrice) === item.slice(7),
            );
            if (nextMatchItem) {
              matchItem.monthDiff =
                Math.floor(
                  (nextMatchItem.bidPrice - matchItem.askPrice) * 100,
                ) / 100;
            } else {
              matchItem.monthDiff = undefined;
            }
            return matchItem;
          } else {
            return {};
          }
        });
      });
    return Promise.allSettled([pinzhongPromise, this.getIoData()]).then(
      (res) => {
        if (res[0].status === 'fulfilled' && res[1].status === 'fulfilled') {
          return { selectedList: res[0].value, ioData: res[1].value };
        } else {
          throw '数据获取失败';
        }
      },
    );
  }
}
