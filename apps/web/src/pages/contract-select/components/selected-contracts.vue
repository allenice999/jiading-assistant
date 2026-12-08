<script setup lang="ts">
import { h, nextTick } from 'vue';
import { VueDraggable } from 'vue-draggable-plus'
import { DeleteOutlined, LoadingOutlined } from '@ant-design/icons-vue'

const indicator = h(LoadingOutlined, {
    style: {
        fontSize: '24px',
    },
    spin: true,
});

const emit = defineEmits<{
    updateSort: [item: string[]]
    remove: [item: string]
}>()

const { isGetSelectedContractListLoading, isError } = defineProps<{
    isGetSelectedContractListLoading: boolean;
    isError: boolean
}>()

const selectedList = defineModel<string[]>('modelValue', { default: () => [] })

function handleDelete(event: MouseEvent, item: string) {
    event.preventDefault()
    emit('remove', item)
}

async function handleUpdateSort() {
    await nextTick()
    emit('updateSort', selectedList.value)
}
</script>

<template>
    <div class="p-3 border-b border-solid border-[#eee]">
        <div>已选合约</div>
        <div class="mt-6">
            <a-empty v-if="isError" description="网络错误" />
            <a-spin class="w-full" :indicator="indicator"
                v-else-if="!selectedList.length && isGetSelectedContractListLoading">
                <div class="w-full h-75"></div>
            </a-spin>
            <VueDraggable v-else-if="selectedList.length" class="gap-2 flex flex-col" ref="el" v-model="selectedList"
                :animation="300" direction="vertical" :forceFallback="true" @end="handleUpdateSort">
                <div class="flex items-center select-none border rounded-sm cursor-move p-3 border-solid border-[#eee] h-14 hover:bg-[#eee]"
                    v-for="(item, index) in selectedList" :key="item">
                    <div
                        class="selected-item-order w-8 h-8 text-center leading-7 text-[#999] rounded-sm border border-solid border-[#ddd] mr-3">
                        {{
                            index + 1
                        }}</div>
                    <div class="mr-auto selected-item-text">{{ item
                        }}</div>
                    <DeleteOutlined class="text-[red]! hover:opacity-100 opacity-50 cursor-pointer text-[20px]"
                        @click="handleDelete($event, item)" />
                </div>
            </VueDraggable>
            <a-empty v-else description="无数据" />
        </div>
    </div>
</template>

<style scoped>
.sortable-chosen {
    background: #ccc;
}

.sortable-ghost {
    opacity: 0 !important;
    /* 完全透明 */
    background: transparent !important;
    /* 背景透明 */
    box-shadow: none !important;
    /* 去除阴影 */
    border: none !important;
}
</style>