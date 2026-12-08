<script setup lang="ts">
import { ref, h, watch, computed } from 'vue';
import { LoadingOutlined } from '@ant-design/icons-vue';
import { getContractDateListRequest, getStrikePriceListRequest } from '@/utils/request/api';
import type { Contract } from '@/utils/types/contract.interface';
import { xor } from 'lodash-es'

const indicator = h(LoadingOutlined, {
    style: {
        fontSize: '24px',
    },
    spin: true,
});

const emit = defineEmits<{
    add: [item: string]
    remove: [item: string]
}>()

const { selectedList } = defineProps<{
    selectedList: string[]
}>()

const isError = ref(false)
const isFilterLoading = ref(false)
const formModal = ref({
    exchange: 'cffex',
    product: 'io',
    pinzhong: ''
})
const strikePriceList = ref<Contract[]>([])
const contractDateList = ref<string[]>([])

const checkboxOptions = computed(() => {
    return strikePriceList.value.map(item => {
        return `${item.pinzhong}P${item.strikePrice}`
    })
})

const checkboxSelectedList = ref<string[]>([])

watch(checkboxSelectedList, (newList, oldList) => {
    const xorList = xor(newList, oldList)
    if (xorList.length) {
        const changeItem = xorList[0]
        if (newList.includes(changeItem)) {
            emit('add', changeItem)
        } else {
            emit('remove', changeItem)
        }
    }
})

let strikePriceRequestId = 0
function getStrikePriceList(pinzhong: string) {
    isFilterLoading.value = true
    strikePriceRequestId++
    const cureentReqId = strikePriceRequestId
    getStrikePriceListRequest(pinzhong).then(res => {
        if (cureentReqId === strikePriceRequestId) {
            strikePriceList.value = res.strikePriceList
        }
    }).finally(() => {
        isFilterLoading.value = false
    })
}

function getContractDateList() {
    checkboxSelectedList.value = []
    return getContractDateListRequest().then(res => {
        contractDateList.value = res.dateList
        selectedList.forEach(item => {
            if (item.startsWith(formModal.value.pinzhong)) {
                checkboxSelectedList.value.push(item)
            }
        })

    }).catch(e => {
        isError.value = true
        throw e
    })
}
getContractDateList()

watch(() => formModal.value.pinzhong, () => {
    getStrikePriceList(formModal.value.pinzhong)
})

function removeItem(item: string) {
    if (checkboxSelectedList.value.includes(item)) {
        checkboxSelectedList.value = checkboxSelectedList.value.filter(cItem => cItem !== item)
    }
}

defineExpose({
    removeItem
})
</script>

<template>
    <div class="p-3 flex flex-col">
        <div class="mb-6">合约筛选</div>
        <a-form name="strike-price-filter" autocomplete="off" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }"
            :model="formModal">
            <a-form-item label="交易所" name="exchange">
                <a-select v-model:value="formModal.exchange" disabled size="small">
                    <a-select-option value="cffex">中金所</a-select-option>
                </a-select>
            </a-form-item>
            <a-form-item label="标的资产" name="product">
                <a-select v-model:value="formModal.product" disabled class="" size="small">
                    <a-select-option value="io">沪深300指数</a-select-option>
                </a-select>
            </a-form-item>
            <a-form-item label="合约日期" name="pinzhong">
                <a-select v-model:value="formModal.pinzhong" size="small">
                    <a-select-option :value="date" v-for="date in contractDateList"></a-select-option>
                </a-select>
            </a-form-item>
        </a-form>
        <div class="strike-price-filter-list mt-6 flex-1 overflow-auto">
            <a-empty v-if="isError" description="网络错误" />
            <a-spin class="w-full" :indicator="indicator" v-else-if="!strikePriceList.length && isFilterLoading">
                <div class="w-full h-75"></div>
            </a-spin>
            <a-checkbox-group class="flex flex-wrap justify-between gap-4 px-4!" v-else-if="strikePriceList.length"
                v-model:value="checkboxSelectedList" :options="checkboxOptions" />
            <a-empty v-else description="无数据" />
        </div>
    </div>
</template>
