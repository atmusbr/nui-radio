<script setup>
import { theme } from "@stores/theme";
import vTooltip from "@directives/tooltip";

defineProps({
  type: {},
  icon: {},
  tooltip: {},
  disabled: { type: Boolean, default: false },
});
</script>

<template>
  <button
    v-tooltip="tooltip"
    :class="[
      'size-7 min-w-7 rounded-md flex items-center justify-center transition-colors disabled:bg-white/10 disabled:text-white/30 disabled:hover:bg-white/15 disabled:cursor-not-allowed',
      type === 'destroy'
        ? 'bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white'
        : theme.grayscale
          ? 'bg-white/20 text-white hover:bg-white hover:text-from'
          : 'bg-main/20 text-main hover:bg-main hover:text-mainText',
    ]"
    :disabled="disabled"
  >
    <component :is="icon" class="size-4" />
  </button>
</template>
