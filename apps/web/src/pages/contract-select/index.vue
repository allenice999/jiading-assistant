<script setup lang="ts">
import { useTitle } from '@vueuse/core'
import ContractFilter from './components/contract-filter.vue';
import SelectedContracts from './components/selected-contracts.vue';
import { ref, useTemplateRef } from 'vue';
import { addSelectedItemRequest, getSelectedContractListRequest, removeSelectedItemRequest, updateSelectedContractListSortRequest } from '@/utils/request/api/index.ts';
import { message } from 'ant-design-vue';


const [messageApi] = message.useMessage();

useTitle('Contract select | Jiading')

const filterRef = useTemplateRef('filterRef')

const selectedList = ref<string[]>([])

function handleAdd(item: string) {
    return addSelectedItemRequest(item).then(() => {
        return getSelectedContractList().then(() => {
            messageApi.info('更新成功！')
        }).catch(() => {
            messageApi.error('列表更新失败！')
        })
    }).catch(e => {
        messageApi.error('更新失败！')
        throw e
    })
}
function handleRemove(item: string) {
    filterRef.value?.removeItem(item)
    return removeSelectedItemRequest(item).then(() => {
        return getSelectedContractList().then(() => {
            messageApi.info('更新成功！')
        }).catch(() => {
            messageApi.error('列表更新失败！')
        })
    }).catch(e => {
        messageApi.error('更新失败！')
        throw e
    })
}

let getSelectedContractListRequestId = 0
const isGetSelectedContractListLoading = ref(false)
const isError = ref(false)
function getSelectedContractList() {
    isGetSelectedContractListLoading.value = true
    isError.value = false
    getSelectedContractListRequestId++
    const currentId = getSelectedContractListRequestId
    return getSelectedContractListRequest().then(res => {
        if (currentId === getSelectedContractListRequestId) {
            selectedList.value = res || []
        }
        isGetSelectedContractListLoading.value = false
    }).catch(e => {
        isGetSelectedContractListLoading.value = false
        isError.value = true
        throw e
    })
}

getSelectedContractList()

function handleUpdateSort(list: string[]) {
    return updateSelectedContractListSortRequest(list).then(() => {
        messageApi.info('更新成功！')
    }, () => {
        messageApi.error('更新失败！')
        getSelectedContractList()
    })
}
</script>

<template>
    <div class="bg-gray-100 h-screen flex flex-col items-center">
        <div class="p-4 max-w-[750px] w-full bg-white">
            <div class="text-bold text-[26px] text-center">合约选择</div>
            <RouterLink to="/widget">
                <div class="text-end text-[#1677ff]">去往数据展示页面</div>
            </RouterLink>
        </div>
        <div class=" p-4 max-w-187.5 w-full flex-1 bg-white flex">
            <SelectedContracts class="flex-1 min-w-0 border-solid border-r border-[#ccc]" v-model="selectedList"
                :isGetSelectedContractListLoading="isGetSelectedContractListLoading" :isError="isError"
                @remove="handleRemove" @updateSort="handleUpdateSort" />
            <ContractFilter ref="filterRef" class="flex-1 min-w-0" :selectedList="selectedList" @add="handleAdd"
                @remove="handleRemove" />
        </div>
    </div>
</template>
