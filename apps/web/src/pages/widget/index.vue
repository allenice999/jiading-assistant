<script setup lang="ts">
import { getWidgetRequest } from '@/utils/request/api';
import { useTitle } from '@vueuse/core'
import { ref } from 'vue';
import { Decimal } from 'decimal.js'
import isInIframe from '@utils/is-in-iframe'
import { message } from 'ant-design-vue';
import dayjs from 'dayjs'

interface Contract {
    pinzhong: string
    strikePrice: number
    askPrice: number | string
    bidPrice: number | string
    lastPrice: number | string
    todayDiff: number | string
    monthDiff: number | string
}

const indexName = ref('空气指数')
const indexPrice = ref('--')
const indexDiff = ref('--')
const contractList = ref<Contract[]>([])

function formatValue(input: number) {
    // 仅当输入严格等于 undefined 时返回 '--'
    if (input === undefined || input === null) {
        return '--';
    }
    // 其他情况（包括 null、非数值、数值等）直接返回原值
    return input;
}

const isLoading = ref(false)
const time = ref(dayjs().format('HH:mm:ss'))
function getLatestData() {
    isLoading.value = true
    return getWidgetRequest().then((res) => {
        time.value = dayjs().format('HH:mm:ss')
        indexPrice.value = new Decimal(res.ioData.currentPrice).toDecimalPlaces(2, Decimal.ROUND_DOWN)
            .toNumber().toString()
        indexDiff.value = new Decimal(res.ioData.diffPercent).toDecimalPlaces(2, Decimal.ROUND_DOWN)
            .toNumber().toString()
        contractList.value = res.selectedList.map(item => {
            return {
                pinzhong: item.pinzhong,
                strikePrice: item.strikePrice,
                askPrice: formatValue(item.askPrice),
                bidPrice: formatValue(item.bidPrice),
                lastPrice: formatValue(item.lastPrice),
                todayDiff: item.todayDiff,
                monthDiff: item.monthDiff
            }
        })
    }).catch(() => {
        if (!isInIframe) {
            message.error('数据获取失败！');
        }
    }).finally(() => {
        isLoading.value = false
    })
}

useTitle('Widget | Jiading')
getLatestData()
</script>

<template>
    <div class="p-1.5 max-h-50 overflow-auto scrollbar-none text-[#999] bg-auto" @click="getLatestData()">
        <a-spin tip="Loading..." :spinning="!isInIframe && isLoading">
            <div class="flex justify-between items-center">
                <span>{{ indexName }}</span><span>{{ time }}</span>
                <div class="index-price flex">
                    <div class="index-price-value mr-1.5">{{ indexPrice }}</div>
                    <div class="index-price-diff" :class="{
                        'text-[#4483be]': ((Math.abs(Number(indexDiff))) || 0) >= 1
                    }">{{ indexDiff }}</div>
                </div>
            </div>
            <div class="mt-3">
                <div class="flex justify-between items-center mt-1 text-[14px] border-b border-solid last:border-0 border-[#eee]"
                    v-for="item in contractList" :key="item.pinzhong + item.strikePrice">
                    <div class="flex flex-col">
                        <span>{{ item.pinzhong }}</span>
                        <div class="flex items-center leading-4 mt-0.5 text-[12px]"><span
                                class="leading-4 mr-1">PM2.5</span>{{
                                    item.strikePrice
                                }}</div>
                    </div>
                    <div class="flex flex-col text-[12px] w-[196px]">
                        <div class="row1 flex gap-2">
                            <div class="w-[60px] whitespace-nowrap latest-price"><span class="mr-0.5">目前</span>{{
                                item.lastPrice }}
                            </div>
                            <div class="w-[60px] whitespace-nowrap change-diff"><span class="mr-0.5">日差</span>{{
                                item.todayDiff }}
                            </div>
                            <div class="w-[60px] whitespace-nowrap next-month-diff" :class="{
                                'text-[#4483be]': (Number(item.monthDiff) || 0) >= 50
                            }"><span class="mr-0.5">月差</span>{{
                                item.monthDiff }}</div>
                        </div>
                        <div class="row2 flex mt-0.5 gap-2">
                            <div class="w-[60px] whitespace-nowrap ask-price"><span class="mr-0.5">最低</span>{{
                                item.bidPrice
                                }}</div>
                            <div class="w-[60px] whitespace-nowrap bid-price"><span class="mr-0.5">最高</span>{{
                                item.askPrice
                                }}</div>
                        </div>
                    </div>
                </div>
            </div>
        </a-spin>
    </div>
</template>