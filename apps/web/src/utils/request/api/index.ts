import type { Contract } from "@/utils/types/contract.interface";
import { get, post } from "..";

export function login(data: unknown) {
  return post<{ token: string }>("/login", data);
}

export function getLoginStatus() {
  return post<{ isValid: boolean }>("/login/status");
}

// 已选列表
export function getSelectedContractListRequest() {
  return get<string[]>("/contract/selected-list");
}

// widget
export function getWidgetRequest() {
  return get<{
    selectedList: Array<
      Contract & {
        todayDiff: number | string;
        monthDiff: number | string;
      }
    >;
    ioData: {
      currentPrice: number;
      diffPercent: number;
    };
  }>("/contract/widget");
}

// 修改排序
export function updateSelectedContractListSortRequest(data: string[]) {
  return post("/contract/sort", {
    selectedList: data,
  });
}

// 删除
export function removeSelectedItemRequest(data: string) {
  return post("/contract/delete", {
    removeItem: data,
  });
}

// 新增
export function addSelectedItemRequest(data: string) {
  return post("/contract/add", {
    addItem: data,
  });
}

// 行权价列表
export function getStrikePriceListRequest(pinzhong: string) {
  return get<{ strikePriceList: Contract[] }>("/contract/strike-price-list", {
    params: {
      pinzhong,
    },
  });
}

// 合约日期列表
export function getContractDateListRequest() {
  return get<{ dateList: string[] }>("/contract/date-list");
}
