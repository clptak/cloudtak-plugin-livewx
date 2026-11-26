<template>
    <!-- Narrow screens: the host renders the route bare, so the menu supplies its own sheet -->
    <TablerModal
        v-if='isMobile'
        v-model:height='sheetHeight'
        size='xl'
        swipeable
        :min-height='0.5'
        @close='router.push("/")'
    >
        <div class='livewx-sheet w-100 d-flex flex-column overflow-hidden'>
            <div
                class='modal-header d-flex align-items-center py-2 px-2 flex-shrink-0'
                data-modal-swipe
            >
                <div class='modal-title flex-grow-1 px-1'>
                    {{ name }}
                </div>
                <div class='d-flex align-items-center gap-2'>
                    <slot name='buttons' />
                    <button
                        class='btn btn-sm btn-outline-secondary livewx-legends-btn'
                        type='button'
                        @click='toggleLegendsVisible()'
                    >
                        {{ state.legendsVisible ? 'Hide Legends' : 'Show Legends' }}
                    </button>
                    <TablerIconButton
                        title='Close Menu'
                        @click='router.push("/")'
                    >
                        <IconCircleX
                            :size='28'
                            stroke='1'
                        />
                    </TablerIconButton>
                </div>
            </div>
            <div
                class='flex-grow-1 overflow-auto px-3 pt-2'
                style='min-height: 0'
            >
                <TablerLoading
                    v-if='loading'
                    desc='Loading'
                />
                <TablerNone
                    v-else-if='none'
                    :label='name'
                />
                <slot v-else />
                <div class='livewx-sheet-spacer' />
            </div>
        </div>
    </TablerModal>
    <div
        v-else
        class='position-absolute start-0 top-0 bottom-0 end-0'
        :style='`z-index: ${zindex}`'
    >
        <div
            class='card h-100 livewx-shell'
            :class='{ "border-0": !border }'
        >
            <div
                v-if='name'
                class='card-header d-flex align-items-center py-2'
            >
                <h3 class='card-title mb-0'>
                    {{ name }}
                </h3>
                <div class='ms-auto d-flex align-items-center gap-2'>
                    <slot name='buttons' />
                    <button
                        class='btn btn-sm btn-outline-secondary livewx-legends-btn'
                        type='button'
                        @click='toggleLegendsVisible()'
                    >
                        {{ state.legendsVisible ? 'Hide Legends' : 'Show Legends' }}
                    </button>
                    <TablerIconButton
                        v-if='backType === "close"'
                        title='Close'
                        @click='router.push("/")'
                    >
                        <IconCircleX
                            :size='20'
                            stroke='1'
                        />
                    </TablerIconButton>
                    <TablerIconButton
                        v-else-if='backType === "back"'
                        title='Back'
                        @click='routerBack'
                    >
                        <IconCircleArrowLeft
                            :size='20'
                            stroke='1'
                        />
                    </TablerIconButton>
                </div>
            </div>
            <div class='card-body overflow-auto'>
                <TablerLoading
                    v-if='loading'
                    desc='Loading'
                />
                <TablerNone
                    v-else-if='none'
                    :label='name'
                />
                <slot v-else />
            </div>
        </div>
    </div>
</template>

<script setup lang='ts'>
import {
    TablerNone,
    TablerLoading,
    TablerIconButton,
    TablerModal,
} from '@tak-ps/vue-tabler';

import {
    IconCircleX,
    IconCircleArrowLeft,
} from '@tabler/icons-vue';

import { useRouter } from 'vue-router';
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { state, toggleLegendsVisible } from '../core/state.ts';

const router = useRouter();
const sheetHeight = ref(1);

// The same breakpoint CloudTAK's map uses
function narrow(): boolean {
    return window.innerWidth <= 576 || window.innerHeight <= 576;
}

const isMobile = ref(narrow());

function onResize(): void {
    isMobile.value = narrow();
}

onMounted(() => window.addEventListener('resize', onResize));
onUnmounted(() => window.removeEventListener('resize', onResize));

const props = defineProps({
    name: {
        type: String,
        required: true,
    },
    zindex: {
        type: Number,
        default: 1020,
    },
    border: {
        type: Boolean,
        default: true,
    },
    back: {
        type: Boolean,
        default: true,
    },
    loading: {
        type: Boolean,
        default: false,
    },
    none: {
        type: Boolean,
        default: false,
    },
});

function routerBack() {
    if (!router.options.history.state.back || String(router.options.history.state.back).startsWith('/login')) {
        router.push('/');
    } else {
        router.back();
    }
}

const backType = computed(() => {
    if (!props.back) return 'none';
    if (
        !router.options.history.state.back
        || router.options.history.state.back === '/'
    ) {
        return 'close';
    }
    return 'back';
});
</script>

<style scoped>
.livewx-sheet {
    height: calc((100dvh - 2rem - 2 * var(--status-bar-height, 0px)) * var(--tblr-modal-sheet, 1));
}
.livewx-sheet-spacer {
    height: calc(env(safe-area-inset-bottom, 0px) + 32px);
}
/* No surface of its own: host MenuTemplate / panel tokens cover light and dark. */
.livewx-shell {
    color: var(--cloudtak-surface-color, var(--tblr-body-color, inherit));
    background: var(--cloudtak-panel-bg, var(--cloudtak-surface-bg, transparent)) !important;
    border-color: var(--cloudtak-surface-border, transparent);
    box-shadow: none;
}
.livewx-shell :deep(.card-header) {
    color: inherit;
    background: transparent !important;
    border-color: var(--cloudtak-surface-border, var(--tblr-border-color, transparent));
}
.livewx-shell :deep(.card-body) {
    background: transparent;
    padding-top: 0.75rem;
}
.livewx-shell :deep(.card-title),
.livewx-shell :deep(.form-label),
.livewx-shell :deep(.form-check-label) {
    color: inherit;
}
.livewx-shell :deep(.form-range) {
    accent-color: var(--tblr-primary);
}
.livewx-shell :deep(.text-secondary),
.livewx-shell :deep(.form-hint) {
    color: var(--tblr-secondary-color, var(--tblr-secondary, inherit)) !important;
}
.livewx-legends-btn {
    white-space: nowrap;
    font-size: 0.75rem;
    padding: 0.15rem 0.5rem;
}
</style>
