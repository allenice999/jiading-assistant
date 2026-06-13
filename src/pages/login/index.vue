<script setup lang="ts">
import { useTitle } from '@vueuse/core'
import { ref } from 'vue';
import { login } from '@utils/request/api';
import { useRoute, useRouter } from 'vue-router';

useTitle('Login | Jiading')

const route = useRoute()
const router = useRouter()

const isFailed = ref(false)

const formState = ref({
    username: '',
    password: '',
})

const e = ref('')

function onFinish() {
    login({ ...formState.value }).then(({ token }) => {
        localStorage.setItem('token', token)
        router.replace(route.query.redirect as string || '/contract-select')
    }).catch((ex) => {
        e.value = ex

        isFailed.value = true
    })
}

</script>

<template>
    <div class="h-screen flex justify-center items-center">
        <div
            class="relative top-[-100px] p-4 bg-white w-[400px] h-[280px] border border-solid border-[#eee] rounded-[16px] shadow-xl login-box">
            <h1 class="text-center text-[32px]">登录</h1>
            <div class="p-4 mt-6">
                <a-form :model="formState" layout="horizontal" name="login" :label-col="{ span: 4 }"
                    :wrapper-col="{ span: 20 }" autocomplete="off" @finish="onFinish">
                    <a-form-item label="用户名" name="username" :rules="[{ required: true, message: '用户名不能为空' }]">
                        <a-input v-model:value="formState.username" />
                    </a-form-item>

                    <a-form-item class="mt-4!" label="密码" name="password"
                        :rules="[{ required: true, message: '密码不能为空' }]">
                        <a-input-password v-model:value="formState.password" />
                    </a-form-item>
                    <a-form-item class="mt-6! login-submit" :wrapper-col="{ offset: 4, span: 20 }">
                        <a-button class="w-full" :danger="isFailed" type="primary" html-type="submit">确认</a-button>
                        <div v-if="isFailed" class="text-[#ff4d4f] mt-1">
                            <!-- 用户名或密码错误 -->
                            {{ e }}
                        </div>
                    </a-form-item>
                </a-form>
            </div>
        </div>
    </div>
</template>
